// =====================================================================================================
// PANDUAN RINGKAS (BM) - baca ni dulu
// Fail ni "orang tengah" antara app Amber (telefon pelanggan) dan Odoo (sistem kedai).
// App tak boleh cakap terus dengan Odoo sebab kunci API Odoo tak boleh diletak dalam app (sesiapa boleh curi).
// Jadi app hantar ke worker ni, worker pegang kunci (dalam Cloudflare sebagai Secret) dan cakap dengan Odoo.
//
// Susunan fail ni, dari atas ke bawah:
//   BAHAGIAN 1  Sambungan ke Odoo        - fungsi asas untuk hantar arahan ke Odoo
//   BAHAGIAN 2  Menu                     - tarik nama air, harga dan "habis stok" dari Odoo
//   BAHAGIAN 3  Padankan nama air        - nama dalam app vs nama dalam Odoo (contoh Cappuccino = Cappucino)
//   BAHAGIAN 4  Order masa POS tutup     - order disimpan sebagai quotation, dipindah ke POS bila register buka
//   BAHAGIAN 5  Semak order dari app     - pastikan data order betul (nombor telefon, bilangan air)
//   BAHAGIAN 6  Notifikasi Discuss       - mesej + bunyi dalam Odoo bila order baru masuk
//   BAHAGIAN 7  POS                      - cari POS cawangan yang betul dan masukkan order ke situ
//   BAHAGIAN 8  Bina order               - tukar troli app jadi baris order Odoo (termasuk air percuma, extra shot)
//   BAHAGIAN 9  Quotation (Sales)        - simpan order sebagai quotation bila POS tutup / order pukal
//   BAHAGIAN 10 Batal & status order     - pelanggan batal, dan app tanya "dah bayar ke belum"
//   BAHAGIAN 11 Permohonan kerja         - borang kerjaya di website masuk ke Odoo Recruitment
//   BAHAGIAN 12 Semak cawangan (/check)   - banding setting POS Shah Alam, Tapah dan Palam
//   BAHAGIAN 13 Jualan untuk Admin       - angka jualan POS untuk Dashboard dan Untung & kos (perlu kod SALES_KEY)
//   BAHAGIAN 14 Kawalan & pintu masuk    - had spam, siapa boleh guna, dan alamat (/menu, /order, ...)
//   BAHAGIAN 15 Log masuk staf           - semak PIN staf/bos dan beri pas masuk ke database Firebase
// Baris yang mula dengan // ialah nota (komen). Komputer tak baca nota, ia untuk manusia je.
// =====================================================================================================
// Amber Coffee <-> Odoo bridge (Cloudflare Worker).
// The app on GitHub Pages is public, so the Odoo API key can never live there.
// This small server holds the key as a Cloudflare secret and only exposes two safe actions:
//   GET  /menu   -> drink names, prices and "sold out" flags from Odoo
//   POST /order  -> one app order. Goes to the branch's POS as an open (unpaid) order, shown on the POS screen,
//                   when that POS has an open session; otherwise (shop closed, bulk/event order) it is saved as a
//                   Sales quotation, so nothing is lost;
//                   "edit": true with the same order id replaces the lines of that quotation (same phone only)
//   POST /status -> { orders: [{id, phone}] } -> per order: received / paid (staff took payment in POS) / done / cancel
//   POST /cancel -> cancels the quotation of an app order (same phone only, not once it is confirmed)
//   POST /apply  -> a job application from the website (multipart form) saved in Odoo Recruitment, CV attached
//   GET  /health -> checks that the Odoo login works (no data returned)
//   GET  /check  -> compares the 3 branches: which POS each one uses, register open or not, Takeaway/Delivery presets,
//                   payment methods, and app drinks with no Odoo product (no customer or sales data)
//   GET  /admin/sales, /admin/sold, /admin/codes -> real POS sales for Amber Admin. Only with "Authorization: Bearer <code>"
//
// Settings (Cloudflare dashboard > Workers > this worker > Settings > Variables):
//   ODOO_URL         e.g. https://amber.odoo.com           (plain variable)
//   ODOO_DB          database name, e.g. amber             (plain variable)
//   ODOO_LOGIN       Odoo user email that owns the key     (plain variable, only needed on Odoo 18 or older)
//   ODOO_API_KEY     the API key                           (SECRET, type "Secret", never a plain variable)
//   ALLOWED_ORIGINS  https://ambercoffee.github.io         (comma separated; who may call this worker)
//   BRANCH_TEAMS     optional JSON, Sales Team id per branch: {"0":5,"1":6,"2":7}
//   BRANCH_TAGS      optional JSON, tag name per branch: {"0":"Shah Alam","1":"Tapah","2":"Puncak Alam"}
//   CONFIRM_ORDERS   "1" to confirm each order at once (Sales Order instead of Quotation)
//   ORDER_TARGET     "pos" (default) or "sale" (always Sales quotations)
//   NOTIFY_CHANNEL   Discuss channel that gets a message for every new order / application (default "Order App Amber";
//                    "off" = none). Staff who join it get Odoo's bell / phone notification.
//   SHOT_PRICE       RM per extra espresso shot (default 2). Shots use the Odoo product named "Extra Shot" when it exists,
//                    otherwise "Extra Double Shot" at this price.
//   DELIVERY_FEE     RM per delivery (default 2, same as the app). Goes on the order as a line of its own.
//   SALES_KEY        the code that opens the /admin/ sales routes, 20+ characters (SECRET, made in Admin > Tetapan).
//                    Empty = those routes are off. Changing it locks out every device that has the old code.
//   FB_SECRET        the Realtime Database secret (SECRET; Firebase > Project settings > Service accounts > Database secrets).
//                    Used to check PINs and to sign the pass each person gets after signing in. Empty = the old sign-in stays.
//   FB_DB            optional, database address (default: Amber's own)
//   POS_CONFIGS      optional JSON, POS id per branch: {"0":1,"1":2,"2":3}. Empty = found by name (Shah Alam / Tapah / Puncak Alam)

const BRANCHES = ["UiTM Shah Alam", "UiTM Tapah", "UiTM Puncak Alam"];
const MENU_TTL = 60; // seconds the menu is cached, so Odoo is not asked on every app open
const MAX_LINES = 40, MAX_QTY = 500, MAX_TOTAL = 2000;

// ===== BAHAGIAN 1: SAMBUNGAN KE ODOO =====
// odoo() = fungsi utama. Semua bahagian lain guna fungsi ni untuk minta Odoo buat sesuatu
// (cari produk, buat order, hantar mesej). Ia letak kunci API dan pilih cara sambungan ikut versi Odoo.
// ---------- Odoo access (works with Odoo 19+ /json/2 and older /jsonrpc) ----------
let uidCache = null, modeCache = null;

// Amber's Odoo has several companies (e.g. "Amber Coffee - Tapah"). An API call only sees the user's current company
// unless allowed_company_ids lists the others, so every call carries all of the API user's companies.
let companyIds = null, companiesP = null;
async function loadCompanies(env) {
  const searchRead = (env, model, domain, fields, limit) => odoo(env, model, "search_read", { kwargs: { domain, fields, limit }, raw: true });
  try {
    // res.users.settings is readable only for one's own user, so it tells us who the API key belongs to
    const [st] = await searchRead(env, "res.users.settings", [], ["user_id"], 1);
    const uid = st && (Array.isArray(st.user_id) ? st.user_id[0] : st.user_id);
    const [u] = uid ? await searchRead(env, "res.users", [["id", "=", uid]], ["company_id", "company_ids"], 1) : [];
    if (u && Array.isArray(u.company_ids) && u.company_ids.length > 1) {
      const main = Array.isArray(u.company_id) ? u.company_id[0] : u.company_id;
      companyIds = [main, ...u.company_ids.filter(id => id !== main)];
    }
  } catch (e) { console.log("companies", String(e.message || e)); }
}

async function odoo(env, model, method, { ids, args, kwargs, raw } = {}) {
  const url = env.ODOO_URL.replace(/\/+$/, "");
  if (!raw) await (companiesP ||= loadCompanies(env));
  if (companyIds) kwargs = { ...(kwargs || {}), context: { ...((kwargs && kwargs.context) || {}), allowed_company_ids: companyIds } };
  if (modeCache !== "rpc") {
    const body = { ...(kwargs || {}) };
    if (ids) body.ids = ids;
    if (args) Object.assign(body, args); // named params for /json/2
    const r = await fetch(`${url}/json/2/${model}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8", Authorization: `bearer ${env.ODOO_API_KEY}`, "User-Agent": "amber-app-bridge", ...(env.ODOO_DB ? { "X-Odoo-Database": env.ODOO_DB } : {}) },
      body: JSON.stringify(body),
    });
    if (r.status !== 404) {
      modeCache = "json2";
      const out = await r.json().catch(() => null);
      if (!r.ok) throw new Error(`Odoo ${r.status}: ${out && out.message || "error"}`);
      return out;
    }
    modeCache = "rpc"; // /json/2 does not exist: Odoo 18 or older
  }
  if (!uidCache) {
    uidCache = await rpc(url, "common", "authenticate", [env.ODOO_DB, env.ODOO_LOGIN, env.ODOO_API_KEY, {}]);
    if (!uidCache) throw new Error("Odoo login failed: check ODOO_DB, ODOO_LOGIN and ODOO_API_KEY");
  }
  // positional form for execute_kw
  const pos = [];
  if (ids) pos.push(ids);
  if (args) pos.push(...Object.values(args));
  return rpc(url, "object", "execute_kw", [env.ODOO_DB, uidCache, env.ODOO_API_KEY, model, method, pos, kwargs || {}]);
}

async function rpc(url, service, method, args) {
  const r = await fetch(`${url}/jsonrpc`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", method: "call", id: Date.now(), params: { service, method, args } }),
  });
  const out = await r.json();
  if (out.error) throw new Error(`Odoo: ${out.error.data && out.error.data.message || out.error.message}`);
  return out.result;
}

const searchRead = (env, model, domain, fields, limit) => odoo(env, model, "search_read", { kwargs: { domain, fields, ...(limit ? { limit } : {}) } });
const create = async (env, model, vals) => {
  const res = await odoo(env, model, "create", { args: { vals_list: [vals] } });
  return Array.isArray(res) ? res[0] : res;
};

// ===== BAHAGIAN 2: MENU =====
// Tarik senarai produk dari Odoo (nama, harga, stok). Disimpan 60 saat supaya Odoo tak ditanya setiap kali app dibuka.
// ---------- menu ----------
async function loadProducts(env) {
  const domain = [["sale_ok", "=", true]];
  try {
    return await searchRead(env, "product.product", domain, ["id", "name", "display_name", "list_price", "taxes_id", "qty_available", "is_storable", "type", "company_id"]);
  } catch {
    // older Odoo (no is_storable) or no Inventory app (no qty_available)
    try { return await searchRead(env, "product.product", domain, ["id", "name", "display_name", "list_price", "taxes_id", "qty_available", "type"]); }
    catch { return await searchRead(env, "product.product", domain, ["id", "name", "display_name", "list_price", "taxes_id", "type"]); }
  }
}

const tracked = (p) => p.is_storable === true || p.type === "product";
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

let menuMem = null; // { at, items } kept while this worker copy is alive (Cache API is off on *.workers.dev)
async function menu(env, ctx) {
  if (menuMem && Date.now() - menuMem.at < MENU_TTL * 1000) return menuMem.items;
  const cache = caches.default, key = new Request(`${new URL(env.ODOO_URL).origin}/__amber_menu`);
  const hit = await cache.match(key).catch(() => null);
  if (hit) { const items = await hit.json(); menuMem = { at: Date.now(), items }; return items; }
  const prods = await loadProducts(env);
  const items = prods.map(p => ({
    id: p.id,
    name: p.display_name || p.name,
    base: p.name,
    price: p.list_price,
    taxes: Array.isArray(p.taxes_id) ? p.taxes_id : [],
    soldOut: tracked(p) && typeof p.qty_available === "number" && p.qty_available <= 0,
    company: Array.isArray(p.company_id) ? p.company_id[0] : p.company_id || false,
  }));
  const res = new Response(JSON.stringify(items), { headers: { "Cache-Control": `max-age=${MENU_TTL}` } });
  ctx.waitUntil(cache.put(key, res).catch(() => {}));
  menuMem = { at: Date.now(), items };
  return items;
}

// ===== BAHAGIAN 3: PADANKAN NAMA AIR =====
// ALIAS = senarai nama app -> nama Odoo bila ejaan lain. Nak tambah? Tambah satu baris "Nama app": "Nama Odoo".
// matchProduct() cari produk Odoo untuk satu air dalam troli (pilih versi (Iced) dulu).
// find the Odoo product for "Flavoured Latte" + "Caramel" (tries variants and common spellings)
// app name -> name in Amber's Odoo, where they differ (checked against the live product list, 21 Dec 2026).
// More can be added without code: Cloudflare variable ALIASES = {"App name":"Odoo name"}.
const ALIAS = {
  "Honey Matcha Latte": "Matcha Honey Latte", "Strawberry Matcha Latte": "Matcha Strawberry Latte",
  "Blackforest Chocolate": "Black Forest Chocolate", "Cappuccino": "Cappucino",
  "Double Chocolate Frappe": "Double Choc Frappe", "Sparkling Strawberry Lychee": "Sparkling Lychee Strawberry",
  "Sparkling Kiwi": "Sparkling Apple Kiwi", "Hazelnut Choc Frappe": "Hazelnut Chocolate Frappe",
};
let aliasEnv = null;
const aliasOf = (env, name) => {
  if (!aliasEnv) { try { aliasEnv = { ...ALIAS, ...JSON.parse(env.ALIASES || "{}") }; } catch { aliasEnv = { ...ALIAS }; } }
  return aliasEnv[name] || name;
};

// Odoo has "(Hot)" and "(Iced)" versions of most drinks; app drinks are cold, so "(Iced)" wins when both exist
function matchProduct(items, name, flav, env) {
  // the app sends e.g. "Caramel / Hazelnut / Vanilla Latte" + "Hazelnut": try "Hazelnut Latte", then a "Flavoured Latte" variant
  const last = name.split(" ").pop();
  const plain = flav && name.includes("/") ? `${flav} ${last}` : name;
  const odooName = env ? aliasOf(env, plain) : plain;
  const want = [...new Set(flav ? [odooName, `${flav} ${last}`, `Flavoured ${last} (${flav})`, `${name} (${flav})`, `${name} ${flav}`, `${flav} ${name.replace(/^flavoured\s+/i, "")}`, name] : [odooName, name])];
  for (const w of want.map(norm)) {
    const iced = items.find(p => norm(p.name) === norm(`${w} (Iced)`) || (norm(p.base) === w && /\(iced\)/i.test(p.name)));
    const hit = iced || items.find(p => norm(p.name) === w) || items.find(p => norm(p.base) === w && (!flav || norm(p.name).includes(norm(flav))));
    if (hit) return hit;
  }
  return flav ? items.find(p => norm(p.base) === norm(name) || norm(p.base) === norm(`Flavoured ${last}`)) : null;
}

// ===== BAHAGIAN 4: ORDER MASA POS TUTUP =====
// flushPending() jalan setiap minit (cron). Ia cari quotation dari app, dan kalau register cawangan tu dah buka,
// pindahkan order ke POS dan batalkan quotation tu.
// ---------- orders sent while the POS was closed ----------
// They wait as Sales quotations. As soon as that branch opens its POS register they are moved into the POS
// (same order number) and the quotation is cancelled. Runs at most once a minute, on app traffic and on the
// Cloudflare cron trigger (Settings > Triggers > Cron, every minute) if one is set.
let lastFlush = 0;
async function flushPending(env, ctx, force) {
  if (env.ORDER_TARGET === "sale" || (!force && Date.now() - lastFlush < 60000)) return { moved: 0 };
  lastFlush = Date.now();
  await fixOldNotes(env).catch(() => {});
  const quotes = await searchRead(env, "sale.order", [["origin", "=", "App Amber"], ["state", "in", ["draft", "sent"]], ["client_order_ref", "=like", "AMB-%"],
    // an order nobody could take for 2 days stays a quotation: it must not pop up in the POS as if it were new
    ["create_date", ">=", new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 19).replace("T", " ")]],
    ["id", "name", "client_order_ref", "partner_id", "note"], 50).catch(() => []);
  if (!quotes.length) return { moved: 0 };
  const products = await menu(env, ctx), byId = new Map(products.map(p => [p.id, p]));
  let moved = 0;
  for (const q of quotes) {
    try {
      const note = String(q.note || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
      const branch = BRANCHES.findIndex(b => note.includes(`Cawangan: ${b}`));
      if (branch < 0) continue;
      const lines = await searchRead(env, "sale.order.line", [["order_id", "=", q.id]], ["product_id", "product_uom_qty", "price_unit", "discount", "name", "display_type"]);
      const pos = [], missing = [];
      for (const l of lines) {
        if (l.display_type) { missing.push(l.name); continue; }
        const p = byId.get(Array.isArray(l.product_id) ? l.product_id[0] : l.product_id);
        if (!p) { missing.push(`${l.product_uom_qty}x ${l.name}`); continue; }
        pos.push({ p, qty: l.product_uom_qty, price: l.price_unit, name: String(l.name || p.name).split("\n")[0].slice(0, 120), discount: l.discount >= 100 ? 100 : 0 });
      }
      if (!pos.length) continue;
      const o = { ref: q.client_order_ref, branch, delivery: /Hantar ke:/.test(note), name: (q.partner_id && q.partner_id[1]) || "Pelanggan app", digits: "", edit: false,
        partnerId: Array.isArray(q.partner_id) ? q.partner_id[0] : q.partner_id };
      const r = await toPos(env, o, { pos, missing: missing.map(m => String(m).replace(/^Tiada dalam Odoo \(semak nama produk\): /, "")), note: `${note}\nDari quotation ${q.name} (dihantar masa POS tutup)` });
      if (!r) continue; // that branch's POS is still closed
      await odoo(env, "sale.order", "action_cancel", { ids: [q.id] }).catch(() => {});
      await odoo(env, "sale.order", "message_post", { ids: [q.id], kwargs: { body: `Dipindah ke POS: ${r.ref}` } }).catch(() => {});
      moved++;
      ctx.waitUntil(notify(env, `<p><b>🛎️ Order app masuk POS bila register dibuka: ${esc(o.ref)}</b> (${esc(r.ref)})</p><p>${esc(BRANCHES[branch])} · ${esc(o.name)}</p>`, branch));
    } catch (e) { console.log("flush", q.name, String(e.message || e)); }
  }
  return { moved };
}

// ===== BAHAGIAN 5: SEMAK ORDER DARI APP =====
// cleanOrder() bersihkan data dari app (potong teks panjang, tolak nombor telefon tak sah, had bilangan air).
// findOrCreatePartner() cari pelanggan ikut nombor telefon dalam Odoo, atau buat baru.
// ---------- order ----------
const str = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);

function cleanOrder(b) {
  if (!b || typeof b !== "object") throw new Error("Order kosong");
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, MAX_LINES).map(it => ({
    name: str(it.name, 80), flavour: str(it.flavour, 40), note: str(it.note, 80), shots: Math.max(0, Math.min(9, Math.floor(Number(it.shots) || 0))), qty: Math.floor(Number(it.qty)), free: Math.max(0, Math.floor(Number(it.free) || 0)),
  })).filter(it => it.name && it.qty >= 1 && it.qty <= MAX_QTY).map(it => ({ ...it, free: Math.min(it.free, it.qty) }));
  const total = items.reduce((a, it) => a + it.qty, 0);
  if (!items.length) throw new Error("Tiada air dalam order");
  if (total > MAX_TOTAL) throw new Error("Order terlalu besar, sila hubungi kami terus");
  const branch = Number.isInteger(b.branch) && BRANCHES[b.branch] ? b.branch : 0;
  const phone = str(b.phone, 30), digits = phone.replace(/\D/g, "");
  if (digits.length < 9) throw new Error("Nombor telefon tak sah");
  return {
    ref: str(b.id, 30) || `AMB-${Date.now() % 100000}`,
    branch, items, total, phone, digits,
    name: str(b.name, 60) || "Pelanggan app",
    delivery: !!b.mode,
    where: str(b.where, 200),
    time: str(b.time, 40),
    pay: ["QR", "Tunai", "Online"].includes(b.pay) ? b.pay : "Disahkan dalam WhatsApp",
    edit: !!b.edit, pre: !!b.pre, bulk: !!b.bulk,
    event: str(b.event, 60), extra: str(b.note, 300),
    promos: (Array.isArray(b.promos) ? b.promos : []).slice(0, 5).map(p => str(p, 120)).filter(Boolean),
  };
}

async function findOrCreatePartner(env, o) {
  const last9 = o.digits.slice(-9);
  const found = await searchRead(env, "res.partner", ["|", ["phone", "ilike", last9], ["mobile", "ilike", last9]], ["id"], 1).catch(() =>
    searchRead(env, "res.partner", [["phone", "ilike", last9]], ["id"], 1)); // Odoo 18+ has no "mobile"
  if (found.length) return found[0].id;
  return create(env, "res.partner", { name: o.name, phone: o.phone, comment: "Dicipta dari app Amber" });
}

async function tagFor(env, o) {
  let tags = {};
  try { tags = JSON.parse(env.BRANCH_TAGS || "{}"); } catch {}
  const name = tags[o.branch]; if (!name) return null;
  const hit = await searchRead(env, "crm.tag", [["name", "=", name]], ["id"], 1).catch(() => []);
  return hit.length ? hit[0].id : create(env, "crm.tag", { name }).catch(() => null);
}

const samePhone = async (env, partner, digits) => {
  const partnerId = Array.isArray(partner) ? partner[0] : partner; // search_read gives [id, name]
  const [p] = await searchRead(env, "res.partner", [["id", "=", partnerId]], ["phone"], 1);
  return !!p && String(p.phone || "").replace(/\D/g, "").endsWith(digits.slice(-9));
};

// ===== BAHAGIAN 6: NOTIFIKASI DISCUSS =====
// Hantar mesej ke channel "Order App Amber - <cawangan>" sebagai OdooBot dan tag semua ahli, supaya Odoo berbunyi.
// ---------- notification in Odoo Discuss ----------
const channelIds = {}; let botId;
// Post as OdooBot and tag every member of the channel: Odoo only rings (sound + phone push from the Odoo app)
// for messages written by someone else, and a channel only notifies on mentions unless set to "All Messages".
async function pingAs(env, model, channel) {
  if (model !== "discuss.channel") return {};
  if (botId === undefined) {
    const [d] = await searchRead(env, "ir.model.data", [["module", "=", "base"], ["name", "=", "partner_root"]], ["res_id"], 1).catch(() => []);
    botId = d ? d.res_id : null;
  }
  const members = await searchRead(env, "discuss.channel.member", [["channel_id", "=", channel]], ["partner_id"], 50).catch(() => []);
  const partners = [...new Set(members.map(m => Array.isArray(m.partner_id) ? m.partner_id[0] : m.partner_id).filter(id => id && id !== botId))];
  return { ...(botId ? { author_id: botId } : {}), ...(partners.length ? { partner_ids: partners } : {}) };
}
// branch given -> that branch's own channel ("Order App Amber - Tapah"), so each shop only hears its own orders
async function notify(env, html, branch) {
  const base = env.NOTIFY_CHANNEL || "Order App Amber";
  if (base === "off") return;
  const name = branch == null ? base : `${base} - ${BRANCHES[branch].replace("UiTM ", "")}`;
  let channelId = channelIds[name];
  for (const model of ["discuss.channel", "mail.channel"]) { // Odoo 17+ / Odoo 16
    try {
      if (!channelId) {
        const [c] = await searchRead(env, model, [["name", "=", name]], ["id"], 1);
        channelId = channelIds[name] = c ? c.id : await create(env, model, { name, description: "Order baru dari app Amber (dicipta automatik)" });
      }
      const kw = { body: html, message_type: "comment", subtype_xmlid: "mail.mt_comment", ...(await pingAs(env, model, channelId)) };
      // body_is_html (Odoo 17.2+) keeps the bold text and line breaks; older versions don't know it
      await odoo(env, model, "message_post", { ids: [channelId], kwargs: { ...kw, body_is_html: true } })
        .catch(e => /body_is_html/.test(String(e.message)) ? odoo(env, model, "message_post", { ids: [channelId], kwargs: kw }) : Promise.reject(e));
      return;
    } catch (e) { channelId = channelIds[name] = null; console.log("notify", model, String(e.message || e)); }
  }
}
const orderHtml = (o, r) => `<p><b>🛎️ Order baru dari app: ${esc(o.ref)}</b>${r && r.ref ? ` (${esc(r.ref)}${r.pos ? ", dalam POS" : ", Sales quotation"})` : ""}</p>` +
  `<p>${esc(BRANCHES[o.branch])} · ${o.delivery ? `Hantar ke ${esc(o.where)}` : "Ambil sendiri"} · ${esc(o.time || "Secepat mungkin")}${o.pre ? " · <b>PRA-ORDER</b>" : ""}${o.bulk ? ` · <b>ORDER PUKAL</b> ${esc(o.event)}` : ""}${o.edit ? " · <b>DITUKAR</b>" : ""}</p>` +
  `<p>${o.items.map(it => `${it.qty}x ${esc(it.flavour && it.name.includes("/") ? `${it.flavour} ${it.name.split(" ").pop()}` : it.name)}${[it.name.includes("/") ? "" : it.flavour, it.note].filter(Boolean).length ? ` (${esc([it.name.includes("/") ? "" : it.flavour, it.note].filter(Boolean).join(", "))})` : ""}${it.shots ? ` <b>+${it.shots} extra shot</b>` : ""}${it.free ? ` <b>(${it.free} percuma)</b>` : ""}`).join("<br>")}</p>` +
  `<p>${esc(o.name)} · ${esc(o.phone)} · ${esc(o.pay)}</p>`;

// ===== BAHAGIAN 7: POS =====
// posConfigFor() pilih POS cawangan (ikut company dulu: SA / Tapah / Palam, kemudian nama POS).
// toPos() masukkan order ke POS yang register dia tengah buka. Kalau tutup, pulangkan null (jadi quotation).
// ---------- POS ----------
// one fixed uuid per app order, so a resend or a change updates the same POS order
async function uuidFor(ref) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(`amber-app:${ref}`))).slice(0, 16);
  h[6] = (h[6] & 0x0f) | 0x50; h[8] = (h[8] & 0x3f) | 0x80;
  const x = [...h].map(b => b.toString(16).padStart(2, "0")).join("");
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`;
}

let posConfigs = null, posConfigsAt = 0, presets = null;
// Odoo 19 POS "presets" (Dine In / Takeaway / Delivery): app orders are never dine-in
// Each POS only knows the presets ticked in its own settings, so one that is off for this branch is never sent.
const cfgPresets = (cfg) => !cfg || !("use_presets" in cfg) ? null : cfg.use_presets ? [...(cfg.available_preset_ids || []), ...(Array.isArray(cfg.default_preset_id) ? [cfg.default_preset_id[0]] : [])] : [];
async function presetFor(env, delivery, cfg) {
  try {
    if (!presets) presets = await searchRead(env, "pos.preset", [], ["id", "name"]);
    const want = delivery ? /deliver|hantar/i : /take\s*(away|out)|bungkus|pick\s*up|ambil/i, ok = cfgPresets(cfg);
    const hit = presets.find(p => want.test(p.name) && (!ok || ok.includes(p.id)));
    return hit ? hit.id : null;
  } catch { return null; } // older Odoo: no presets
}
// A shared product carries the taxes of every company. Only the taxes of the POS's own company (or its parent) may go on its orders.
let taxInfo = null;
async function taxesFor(env, p, co) {
  const all = p.taxes || [];
  if (!co || !all.length) return all;
  try {
    const id1 = (v) => Array.isArray(v) ? v[0] : v;
    if (!taxInfo) {
      const [taxes, cos] = await Promise.all([searchRead(env, "account.tax", [], ["id", "company_id"]), searchRead(env, "res.company", [], ["id", "parent_id"])]);
      taxInfo = { co: new Map(taxes.map(t => [t.id, id1(t.company_id)])), up: new Map(cos.map(c => [c.id, id1(c.parent_id)])) };
    }
    const own = new Set(); for (let c = co; c && !own.has(c); c = taxInfo.up.get(c)) own.add(c);
    return all.filter(id => !taxInfo.co.has(id) || own.has(taxInfo.co.get(id)));
  } catch { taxInfo = null; return all; }
}
async function posConfigFor(env, branch) {
  let map = {};
  try { map = JSON.parse(env.POS_CONFIGS || "{}"); } catch {}
  if (map[branch]) return Number(map[branch]);
  if (!posConfigs || Date.now() - posConfigsAt > 300000) { // re-read every 5 min so a newly made POS is picked up
    posConfigs = await searchRead(env, "pos.config", [["active", "=", true]], ["id", "name", "company_id", "use_presets", "available_preset_ids", "default_preset_id"])
      .catch(() => searchRead(env, "pos.config", [["active", "=", true]], ["id", "name", "company_id"])); // Odoo 18 or older: no presets
    posConfigsAt = Date.now();
  }
  // Each branch may be its own company ("Amber Coffee - Tapah", "Amber Coffee - SA"): a POS in the branch's company wins,
  // then a POS named after the branch. The Event POS never takes app orders.
  const key = [/shah\s*alam|delima|\bSA\b/i, /tapah/i, /puncak|palam|\bPA\b/i][branch];
  const coName = (c) => Array.isArray(c.company_id) ? String(c.company_id[1] || "") : "";
  const score = (c) => /event/i.test(c.name) ? 0 : (key.test(coName(c)) ? 2 : 0) + (key.test(c.name) ? 1 : 0);
  const ranked = posConfigs.map(c => [score(c), c]).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]);
  const tops = ranked.filter(([n]) => n === ranked[0][0]).map(([, c]) => c.id);
  if (tops.length > 1) { // two equally good POS for this branch: use the one whose register is open
    const [s] = await searchRead(env, "pos.session", [["config_id", "in", tops], ["state", "=", "opened"]], ["config_id"], 1).catch(() => []);
    if (s) return Array.isArray(s.config_id) ? s.config_id[0] : s.config_id;
  }
  if (tops.length) return tops[0];
  // A lone POS with another name counts as Shah Alam's only. Tapah / Puncak Alam orders never go to another branch's POS:
  // without their own POS they wait as a Sales quotation and move in once a POS with their name is opened.
  const named = posConfigs.filter(c => /shah\s*alam|delima|tapah|puncak/i.test(c.name));
  return branch === 0 && !named.length && posConfigs.length === 1 ? posConfigs[0].id : null;
}

// tags shown on the POS order: "Order App", the branch (so a shared POS still shows where it belongs), and a warning if a drink wasn't matched
const appTags = (missing, branch) => JSON.stringify([{ text: "Order App", colorIndex: 0 }, ...(branch != null ? [{ text: BRANCHES[branch].replace("UiTM ", ""), colorIndex: 2 + branch }] : []),
  ...(missing ? [{ text: "Semak produk", colorIndex: 1 }] : [])]);

// Orders sent before this fix kept plain text in internal_note, which blanks the POS screen. Move it once.
let notesFixed = false;
async function fixOldNotes(env) {
  if (notesFixed) return;
  notesFixed = true;
  const rows = await searchRead(env, "pos.order", [["floating_order_name", "=like", "APP %"], ["state", "=", "draft"], ["internal_note", "!=", false]],
    ["id", "internal_note", "general_customer_note"], 200).catch(() => []);
  for (const r of rows) {
    const n = String(r.internal_note || "").trim();
    if (!n || n.startsWith("[")) continue;
    await odoo(env, "pos.order", "write", { ids: [r.id], args: { vals: { internal_note: appTags(false), general_customer_note: r.general_customer_note ? `${r.general_customer_note}\n${n}` : n } } })
      .catch(e => console.log("fixnote", r.id, String(e.message || e)));
  }
}

const posRef = (x) => x.tracking_number ? `POS #${x.tracking_number}` : x.pos_reference || x.name;
const posOrderOf = async (env, ref) => {
  const uuid = await uuidFor(ref);
  const [x] = await searchRead(env, "pos.order", [["uuid", "=", uuid]], ["id", "name", "state", "partner_id", "pos_reference", "tracking_number"], 1).catch(() => []);
  return { uuid, x };
};

// returns null when this branch has no open POS session (then the order becomes a quotation)
async function toPos(env, o, built) {
  const configId = await posConfigFor(env, o.branch).catch(() => null);
  if (!configId) return null;
  const { uuid, x: ex } = await posOrderOf(env, o.ref);
  if (ex && !o.edit) {
    if (!o.digits || await samePhone(env, ex.partner_id, o.digits)) return { ok: true, ref: posRef(ex), again: true, pos: true };
    o.ref = `${o.ref}-${o.digits.slice(-4)}`; // two customers got the same order number: keep both orders
    return toPos(env, o, built);
  }
  if (ex && (ex.state !== "draft" || !(await samePhone(env, ex.partner_id, o.digits))))
    throw new Error("Order ini tak boleh ditukar lagi, sila WhatsApp staf");
  const [sess] = await searchRead(env, "pos.session", [["config_id", "=", configId], ["state", "=", "opened"]], ["id"], 1);
  if (!sess) return null;
  if (ex) await odoo(env, "pos.order", "write", { ids: [ex.id], args: { vals: { lines: [[5, 0, 0]] } } }); // change: drop the old lines

  // a product owned by another company can't go on this shop's order: use the same drink from this shop's company
  const cfg = (posConfigs || []).find(c => c.id === configId), co = cfg && (Array.isArray(cfg.company_id) ? cfg.company_id[0] : cfg.company_id);
  if (co) {
    const all = await menu(env, { waitUntil() {} });
    for (const l of built.pos) if (l.p.company && l.p.company !== co) {
      const alt = all.find(p => p.name === l.p.name && (!p.company || p.company === co));
      if (alt) l.p = alt;
    }
  }
  const priceOf = (l) => typeof l.price === "number" ? l.price : l.p.price;
  const lines = [];
  for (const l of built.pos) lines.push([0, 0, {
    product_id: l.p.id, qty: l.qty, price_unit: priceOf(l), discount: l.discount || 0,
    price_subtotal: l.discount ? 0 : priceOf(l) * l.qty, price_subtotal_incl: l.discount ? 0 : priceOf(l) * l.qty,
    tax_ids: [[6, 0, await taxesFor(env, l.p, co)]], full_product_name: l.name, customer_note: l.note || "",
  }]);
  const total = built.pos.reduce((a, l) => a + (l.discount ? 0 : priceOf(l) * l.qty), 0);
  const order = {
    uuid, session_id: sess.id, state: "draft", partner_id: o.partnerId || await findOrCreatePartner(env, o),
    amount_total: total, amount_tax: 0, amount_paid: 0, amount_return: 0,
    floating_order_name: `APP ${o.ref} ${BRANCHES[o.branch].replace("UiTM ", "")} ${o.name}`.slice(0, 60), lines,
  };
  const preset = await presetFor(env, o.delivery, cfg);
  if (preset) order.preset_id = preset;
  const note = built.missing.length ? `${built.note}\nTiada dalam Odoo (semak nama produk): ${built.missing.join(", ")}` : built.note;
  // Odoo 19: internal_note must be a JSON list of tags (the POS screen JSON.parses it and goes blank on plain text);
  // the full text goes in general_customer_note, which the POS shows line by line.
  try { await odoo(env, "pos.order", "sync_from_ui", { args: { orders: [{ ...order, general_customer_note: note, internal_note: appTags(built.missing.length, o.branch) }] } }); } // Odoo 19
  catch (e) {
    if (!/internal_note|general_customer_note|Invalid field/i.test(String(e.message))) throw e;
    await odoo(env, "pos.order", "sync_from_ui", { args: { orders: [{ ...order, general_note: note }] } }); // Odoo 18
  }
  // tell the open POS screens of this shop to fetch the new order now (no reload needed)
  await odoo(env, "pos.config", "notify_synchronisation", { ids: [configId], args: { session_id: sess.id, device_identifier: "amber-app", records: {} } })
    .catch(e => console.log("possync", String(e.message || e)));
  const { x } = await posOrderOf(env, o.ref);
  return { ok: true, ref: x ? posRef(x) : "POS", pos: true, edited: !!ex, missing: built.missing.length };
}

// ===== BAHAGIAN 8: BINA ORDER =====
// placeOrder() = apa yang jadi bila pelanggan hantar order: semak -> bina baris -> POS atau quotation -> notifikasi.
// buildOrder() tukar troli jadi baris: air berbayar, air PERCUMA (diskaun 100%), extra shot, dan nota untuk staf.
async function placeOrder(env, ctx, body) {
  const o = cleanOrder(body);
  const built = await buildOrder(env, ctx, o);
  const r = (env.ORDER_TARGET !== "sale" && !o.bulk && await toPos(env, o, built)) || await toSale(env, o, built);
  if (!r.again) ctx.waitUntil(notify(env, orderHtml(o, r), o.branch)); // ping staff in Odoo; a repeat of the same order stays quiet
  return r;
}

async function buildOrder(env, ctx, o) {
  const products = await menu(env, ctx);
  const lines = [], missing = [], pos = [];
  for (const it of o.items) {
    const p = matchProduct(products, it.name, it.flavour, env);
    const merged = it.flavour && it.name.includes("/"); // "Caramel / Hazelnut / Vanilla Latte" + Hazelnut = "Hazelnut Latte"
    const base = merged ? `${it.flavour} ${it.name.split(" ").pop()}` : it.name;
    const opts = [merged ? "" : it.flavour, it.note].filter(Boolean).join(", "); // e.g. "Kurang manis, Tanpa ais"
    const label = opts ? `${base} (${opts})` : base;
    const rename = it.note || (it.flavour && !norm(p ? p.name : "").includes(norm(it.flavour))) || (p && merged && norm(p.name) !== norm(base));
    if (p) {
      // buy 3 free 1: the free cups get a line of their own at 100% discount, so the Odoo total matches the app
      const paid = it.qty - it.free, posName = merged || (it.flavour && !norm(p.name).includes(norm(it.flavour))) ? (merged ? base : `${it.name} (${it.flavour})`) : p.name;
      if (paid) {
        lines.push([0, 0, { product_id: p.id, product_uom_qty: paid, ...(rename ? { name: label } : {}) }]);
        pos.push({ p, qty: paid, name: posName, note: it.note });
      }
      if (it.free) {
        lines.push([0, 0, { product_id: p.id, product_uom_qty: it.free, discount: 100, name: `${label} - PERCUMA (beli 3 percuma 1)` }]);
        pos.push({ p, qty: it.free, name: `${posName} (PERCUMA)`, note: [it.note, "Percuma: beli 3 percuma 1"].filter(Boolean).join(", "), discount: 100 });
      }
    } else missing.push(`${it.qty}x ${label}`);
    if (it.shots) { // extra espresso shots: an add-on line of their own, so the price is right
      const single = products.find(x => /^extra( espresso)? shots?$/.test(norm(x.base)));
      const sp = single || products.find(x => norm(x.base) === "extra double shot"); // no single-shot product: same add-on, at the single-shot price
      const qty = it.shots * it.qty, shotName = `Extra shot untuk ${base}`;
      const price = single ? single.price : Number(env.SHOT_PRICE || 2);
      if (sp) {
        lines.push([0, 0, { product_id: sp.id, product_uom_qty: qty, price_unit: price, name: shotName }]);
        pos.push({ p: sp, qty, price, name: shotName });
      } else {
        missing.push(`${qty}x extra shot (${base}) @ RM${price.toFixed(2)}`);
      }
    }
  }
  const fee = Number(env.DELIVERY_FEE || 2);
  if (o.delivery && !o.bulk && fee > 0) { // the app adds this fee to the customer's total, so the POS total must have it too
    const fp = products.find(x => /^(delivery fee|delivery|delivery charges?|caj hantar)( self order)?$/.test(norm(x.base)));
    if (fp) {
      lines.push([0, 0, { product_id: fp.id, product_uom_qty: 1, price_unit: fee, name: "Caj hantar" }]);
      pos.push({ p: fp, qty: 1, price: fee, name: "Caj hantar" });
    } else missing.push(`caj hantar RM${fee.toFixed(2)}`);
  }
  // drinks not found in Odoo are kept as note lines, so nothing in the order is lost
  if (missing.length) lines.push([0, 0, { display_type: "line_note", name: `Tiada dalam Odoo (semak nama produk): ${missing.join(", ")}` }]);
  const note = [
    ...(o.pre ? ["PRA-ORDER: dihantar masa kedai tutup, proses bila kedai buka"] : []),
    ...(o.bulk ? [`ORDER PUKAL / EVENT: ${o.event}. Sahkan harga dan masa dengan pelanggan.`] : []),
    ...(o.edit ? ["DITUKAR oleh pelanggan dalam app"] : []),
    `Order dari app Amber: ${o.ref}`,
    `Cawangan: ${BRANCHES[o.branch]}`,
    o.delivery ? `Hantar ke: ${o.where}` : "Ambil sendiri di kaunter",
    ...(o.delivery ? [o.bulk ? "Caj hantar: sahkan dengan pelanggan" : `Caj hantar: RM${fee.toFixed(2)}`] : []),
    `Masa: ${o.time || "Secepat mungkin"}`,
    `Bayaran: ${o.pay}`,
    `Jumlah: ${o.total} cawan`,
    ...o.promos,
    ...(o.extra ? [`Nota pelanggan: ${o.extra}`] : []),
  ].join("\n");
  return { lines, missing, pos, note };
}

// ===== BAHAGIAN 9: QUOTATION (SALES) =====
// Simpan order sebagai Sales quotation. Kalau order sama dihantar dua kali, yang pertama je disimpan.
async function toSale(env, o, { lines, missing, note }) {
  const dup = await searchRead(env, "sale.order", [["client_order_ref", "=", o.ref]], ["id", "name", "state", "partner_id"], 1);
  // same app order sent twice (bad signal, double tap): return the first one
  if (dup.length && !o.edit) {
    if (await samePhone(env, dup[0].partner_id, o.digits)) return { ok: true, ref: dup[0].name, again: true };
    o.ref = `${o.ref}-${o.digits.slice(-4)}`; // two customers got the same order number: keep both orders
    return toSale(env, o, { lines, missing, note });
  }
  if (dup.length && (!["draft", "sent"].includes(dup[0].state) || !(await samePhone(env, dup[0].partner_id, o.digits))))
    throw new Error("Order ini tak boleh ditukar lagi, sila WhatsApp staf");

  let teams = {};
  try { teams = JSON.parse(env.BRANCH_TEAMS || "{}"); } catch {}
  const tag = await tagFor(env, o);
  const vals = {
    partner_id: await findOrCreatePartner(env, o),
    client_order_ref: o.ref,
    origin: "App Amber",
    note,
    order_line: lines,
    ...(teams[o.branch] ? { team_id: Number(teams[o.branch]) } : {}),
    ...(tag ? { tag_ids: [[4, tag]] } : {}),
  };
  if (dup.length) { // edit: replace every line, keep the same quotation number
    await odoo(env, "sale.order", "write", { ids: [dup[0].id], args: { vals: { note, order_line: [[5, 0, 0], ...lines] } } });
    return { ok: true, ref: dup[0].name, edited: true, missing: missing.length };
  }
  const id = await create(env, "sale.order", vals);
  if (env.CONFIRM_ORDERS === "1") await odoo(env, "sale.order", "action_confirm", { ids: [id] }).catch(() => {});
  const [so] = await searchRead(env, "sale.order", [["id", "=", id]], ["name", "amount_total"], 1);
  return { ok: true, ref: so.name, total: so.amount_total, missing: missing.length };
}

// ===== BAHAGIAN 10: BATAL & STATUS ORDER =====
// cancelOrder(): pelanggan tekan Batal dalam app (nombor telefon mesti sama, dan belum bayar).
// orderStatus(): app tanya status order (dah bayar / selesai / batal) ikut keadaan dalam POS.
async function cancelOrder(env, body) {
  const ref = str(body && body.id, 30), digits = str(body && body.phone, 30).replace(/\D/g, "");
  if (!ref || digits.length < 9) throw new Error("Order tak dijumpai");
  const { x: po } = await posOrderOf(env, ref);
  if (po) {
    if (!(await samePhone(env, po.partner_id, digits))) throw new Error("Order tak dijumpai");
    if (po.state === "cancel") return { ok: true, ref: posRef(po) };
    if (po.state !== "draft") throw new Error("Order ini tak boleh dibatalkan lagi, sila WhatsApp staf");
    await odoo(env, "pos.order", "action_pos_order_cancel", { ids: [po.id] });
    return { ok: true, ref: posRef(po), cancelled: true };
  }
  const [so] = await searchRead(env, "sale.order", [["client_order_ref", "=", ref]], ["id", "name", "state", "partner_id"], 1);
  if (!so || !(await samePhone(env, so.partner_id, digits))) throw new Error("Order tak dijumpai");
  if (so.state === "cancel") return { ok: true, ref: so.name };
  if (!["draft", "sent"].includes(so.state)) throw new Error("Order ini tak boleh dibatalkan lagi, sila WhatsApp staf");
  await odoo(env, "sale.order", "action_cancel", { ids: [so.id] });
  return { ok: true, ref: so.name, cancelled: true };
}

// ---------- order status for the app (POST /status) ----------
// The app asks about its own open orders (id + the phone used to order). Staff taking payment in the POS marks the
// order paid in the app; once the POS session is closed (order posted) it counts as done.
async function orderStatus(env, body) {
  const list = (Array.isArray(body && body.orders) ? body.orders : []).slice(0, 10)
    .map(it => ({ ref: str(it && it.id, 30), digits: str(it && it.phone, 30).replace(/\D/g, "") })).filter(it => it.ref && it.digits.length >= 9);
  const out = {};
  if (!list.length) return { ok: true, orders: out };
  // all orders in a few calls (it used to be up to 3 calls per order, one after another)
  for (const it of list) it.uuid = await uuidFor(it.ref);
  const [pos, sales] = await Promise.all([
    searchRead(env, "pos.order", [["uuid", "in", list.map(it => it.uuid)]], ["uuid", "state", "partner_id"]).catch(() => []),
    searchRead(env, "sale.order", [["client_order_ref", "in", list.map(it => it.ref)]], ["client_order_ref", "state", "partner_id"]).catch(() => []),
  ]);
  const pid = (x) => Array.isArray(x.partner_id) ? x.partner_id[0] : x.partner_id;
  const ids = [...new Set([...pos, ...sales].map(pid).filter(Boolean))];
  const phones = new Map((ids.length ? await searchRead(env, "res.partner", [["id", "in", ids]], ["phone"]) : []).map(p => [p.id, String(p.phone || "").replace(/\D/g, "")]));
  const mine = (x, it) => (phones.get(pid(x)) || "").endsWith(it.digits.slice(-9));
  for (const it of list) {
    const po = pos.find(x => x.uuid === it.uuid);
    if (po) {
      if (mine(po, it)) out[it.ref] = po.state === "cancel" ? { cancel: true } : po.state === "draft" ? { received: true }
        : { received: true, paid: true, done: ["done", "invoiced"].includes(po.state) };
      continue;
    }
    const so = sales.find(x => x.client_order_ref === it.ref && mine(x, it));
    if (so) out[it.ref] = so.state === "cancel" ? { cancel: true } : { received: true };
  }
  return { ok: true, orders: out };
}

// ===== BAHAGIAN 11: PERMOHONAN KERJA =====
// Borang "Mohon sekarang" di website. Buat rekod pemohon dalam Odoo Recruitment dan lampirkan resume.
// ---------- job applications (website #kerjaya) ----------
const CV_TYPES = /^(application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document|image\/(png|jpe?g|webp|heic))$/i;
const MAX_CV = 5 * 1024 * 1024;
const esc = (t) => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function b64(buf) {
  const a = new Uint8Array(buf); let out = "";
  for (let i = 0; i < a.length; i += 0x8000) out += String.fromCharCode(...a.subarray(i, i + 0x8000));
  return btoa(out);
}

async function apply(env, req, ctx) {
  const f = await req.formData().catch(() => null);
  if (!f) throw new Error("Borang tak lengkap");
  const g = (k, max) => str(f.get(k), max);
  const name = g("name", 80), email = g("email", 120), phone = g("phone", 30), jobId = Math.floor(Number(f.get("job_id")));
  if (!name) throw new Error("Borang: isi nama");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Borang: emel tak sah");
  if (phone.replace(/\D/g, "").length < 9) throw new Error("Borang: nombor telefon tak sah");
  const [job] = Number.isInteger(jobId) && jobId > 0 ? await searchRead(env, "hr.job", [["id", "=", jobId]], ["id", "name"], 1) : [];
  if (!job) throw new Error("Borang: jawatan tak dijumpai");
  const linkedin = g("linkedin", 200), intro = String(f.get("intro") || "").slice(0, 3000).trim();
  const cv = f.get("resume");
  const hasCv = cv && typeof cv === "object" && cv.size > 0;
  if (hasCv && (cv.size > MAX_CV || !CV_TYPES.test(cv.type || ""))) throw new Error("Borang: resume mesti PDF, Word atau gambar, maksimum 5 MB");

  const notes = `<p>Permohonan dari laman web Amber Coffee</p>${intro ? `<p>${esc(intro).replace(/\r?\n/g, "<br>")}</p>` : ""}`;
  const person = { partner_name: name, email_from: email, partner_phone: phone, ...(linkedin ? { linkedin_profile: linkedin } : {}) };
  let id;
  try { id = await create(env, "hr.applicant", { ...person, job_id: job.id, applicant_notes: notes }); } // Odoo 19 and later
  catch (e) {
    if (!/candidate/i.test(String(e.message))) throw e; // Odoo 18: the person is a separate hr.candidate
    const cand = await create(env, "hr.candidate", person);
    id = await create(env, "hr.applicant", { candidate_id: cand, job_id: job.id, applicant_notes: notes });
  }
  if (hasCv) await create(env, "ir.attachment", { name: str(cv.name, 120) || "resume", datas: b64(await cv.arrayBuffer()), res_model: "hr.applicant", res_id: id, mimetype: cv.type });
  ctx.waitUntil(notify(env, `<p><b>📝 Permohonan kerja baru: ${esc(job.name)}</b></p><p>${esc(name)} · ${esc(phone)} · ${esc(email)}</p><p>Buka Recruitment untuk tengok${hasCv ? " resume dan" : ""} butiran.</p>`));
  return { ok: true, id };
}

// ===== BAHAGIAN 12: SEMAK CAWANGAN =====
// branchCheck(): buka /check dalam browser untuk banding 3 cawangan. "ok": true = cawangan tu sedia terima order app.
const APP_DRINKS = ["Signature Amber Latte", "Caramel Latte", "Hazelnut Latte", "Vanilla Latte", "Mocha", "Mocha Frappe", "Honey Matcha Latte", "Matcha Frappe",
  "Signature Chocolate", "Hazelnut Chocolate", "Caramel Chocolate", "Vanilla Chocolate", "Blackforest Chocolate", "Hazelnut Choc Frappe", "Cappuccino", "Spanish Latte",
  "Cafe Latte", "Salted Caramel Macchiato", "Americano", "Matcha Latte", "Strawberry Matcha Latte", "Australian Chocolate", "Strawberry Chocolate", "Strawberry Chocolate Frappe",
  "Double Chocolate Frappe", "Strawberry Matcha Frappe", "Sparkling Honey Yuzu", "Sparkling Mango", "Sparkling Peach", "Sparkling Strawberry Lychee", "Sparkling Kiwi"];
let checkMem = null;
async function branchCheck(env, ctx) {
  if (checkMem && Date.now() - checkMem.at < 30000) return checkMem.out; // at most one round of questions to Odoo every 30 s
  const items = await menu(env, ctx), out = [];
  for (let b = 0; b < BRANCHES.length; b++) {
    const r = { branch: BRANCHES[b], ok: false, problems: [] };
    out.push(r);
    const id = await posConfigFor(env, b), cfg = (posConfigs || []).find(c => c.id === id);
    if (!id) { r.problems.push("Tiada POS untuk cawangan ni (order disimpan sebagai quotation)"); continue; }
    const [full] = await searchRead(env, "pos.config", [["id", "=", id]], ["name", "company_id", "payment_method_ids"], 1);
    const co = Array.isArray(full.company_id) ? full.company_id[0] : full.company_id;
    r.pos = full.name; r.company = Array.isArray(full.company_id) ? full.company_id[1] : "";
    const [sess] = await searchRead(env, "pos.session", [["config_id", "=", id], ["state", "=", "opened"]], ["id"], 1);
    r.registerOpen = !!sess;
    r.presets = { takeaway: !!(await presetFor(env, false, cfg)), delivery: !!(await presetFor(env, true, cfg)) };
    if (!r.presets.takeaway) r.problems.push("Preset Takeaway belum dihidupkan dalam POS ni");
    if (!r.presets.delivery) r.problems.push("Preset Delivery belum dihidupkan dalam POS ni");
    r.payments = (full.payment_method_ids || []).length ? (await searchRead(env, "pos.payment.method", [["id", "in", full.payment_method_ids]], ["name"])).map(m => m.name) : [];
    if (!r.payments.length) r.problems.push("Tiada cara bayaran dalam POS ni");
    const usable = items.filter(p => !p.company || p.company === co), found = APP_DRINKS.map(n => [n, matchProduct(usable, n, "", env)]);
    r.drinks = found.filter(([, p]) => p).length + "/" + APP_DRINKS.length;
    r.missingDrinks = found.filter(([, p]) => !p).map(([n]) => n);
    r.prices = Object.fromEntries(found.filter(([, p]) => p).map(([n, p]) => [n, p.price]));
    if (r.missingDrinks.length) r.problems.push(`${r.missingDrinks.length} air app tak jumpa dalam company ni`);
    r.ok = !r.problems.length;
  }
  const base = out[0].prices || {}; // Shah Alam is the reference
  for (const r of out) { r.priceDiff = Object.entries(r.prices || {}).filter(([n, v]) => base[n] !== undefined && base[n] !== v).map(([n, v]) => `${n}: RM${v} (Shah Alam RM${base[n]})`); if (r.priceDiff.length) { r.problems.push("Harga tak sama dengan Shah Alam"); r.ok = false; } delete r.prices; }
  checkMem = { at: Date.now(), out: { ok: out.every(r => r.ok), branches: out } };
  return checkMem.out;
}

// ===== BAHAGIAN 13: JUALAN UNTUK ADMIN =====
// Angka jualan sebenar dari POS Odoo untuk Amber Admin. Tiada kod yang betul = tiada angka, walaupun orang tahu alamat worker.
// Kod bos (SALES_KEY) nampak semua cawangan. Kod cawangan dibuat dari kod bos dan nampak cawangan itu sahaja.
// Baca sahaja: bahagian ni tak ubah apa-apa dalam Odoo.
const SALES_BR = ["sa", "tp", "pa"];
const enc = (t) => new TextEncoder().encode(t);
const hex = (buf) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
async function branchCode(env, br) {
  const k = await crypto.subtle.importKey("raw", enc(env.SALES_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return `${br}-${hex(await crypto.subtle.sign("HMAC", k, enc(`amber-sales:${br}`))).slice(0, 24)}`;
}
// compares hashes, so the time taken says nothing about how much of a guess was right
async function sameCode(a, b) {
  const [x, y] = (await Promise.all([a, b].map(t => crypto.subtle.digest("SHA-256", enc(t))))).map(d => new Uint8Array(d));
  let diff = 0; for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
// "all" for the boss code, a branch id for a branch code, null for anything else
async function salesScope(env, req) {
  const code = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!code || code.length > 200) return null;
  if (await sameCode(code, env.SALES_KEY)) return "all";
  for (const br of SALES_BR) if (await sameCode(code, await branchCode(env, br))) return br;
  return null;
}

// A shop night runs past midnight on weekends, so a sales day goes from 4 am to 4 am Malaysia time (UTC+8).
// That is midnight to midnight at UTC+4, which is why Odoo is asked to group days in the Asia/Dubai time zone.
const DAY_TZ = "Asia/Dubai", DAY_SHIFT = 4 * 3600e3, DAY = 864e5;
const dayStart = (ms) => Math.floor((ms + DAY_SHIFT) / DAY) * DAY - DAY_SHIFT;
const dayName = (ms) => new Date(ms + DAY_SHIFT).toISOString().slice(0, 10);
const odooTime = (ms) => new Date(ms).toISOString().slice(0, 19).replace("T", " ");
const SOLD = ["state", "in", ["paid", "done"]]; // paid at the counter, or posted after the register closed
const span = (field, from, to) => [[field, ">=", odooTime(from)], [field, "<", odooTime(to)]];
const groupBy = (env, model, domain, groupby, aggregates) => odoo(env, model, "formatted_read_group", { kwargs: { domain, groupby, aggregates, context: { tz: DAY_TZ } } });
const idOf = (v) => Array.isArray(v) ? v[0] : v;

// POS id -> branch. The POS name decides first, then its company. The Event POS and anything unknown belong to no branch.
let posBranch = null, posBranchAt = 0;
async function posBranches(env) {
  if (posBranch && Date.now() - posBranchAt < 300000) return posBranch;
  // closed-down POS included: their old sales still count
  const list = await odoo(env, "pos.config", "search_read", { kwargs: { domain: [], fields: ["id", "name", "company_id"], context: { active_test: false } } });
  const which = (t) => /tapah/i.test(t) ? "tp" : /puncak|palam/i.test(t) ? "pa" : /shah\s*alam|delima|\bSA\b/i.test(t) ? "sa" : "";
  posBranch = new Map(list.map(c => [c.id, /event/i.test(c.name) ? "" : which(c.name) || which(Array.isArray(c.company_id) ? String(c.company_id[1]) : "")]));
  posBranchAt = Date.now();
  return posBranch;
}

// Odoo product name -> the drink name used in Admin ("Cappucino (Hot)" -> "Cappuccino"). cup = counts as a cup sold.
const plainName = (t) => String(t || "").replace(/^\[[^\]]*\]\s*/, "").replace(/\s*\((hot|iced)\)\s*$/i, "").trim();
function drinkOf(env, product) {
  const name = plainName(product);
  aliasOf(env, "");
  const app = APP_DRINKS.find(n => norm(n) === norm(name) || norm(aliasEnv[n] || "") === norm(name));
  if (app) return { name: app, cup: true };
  // drinks on the POS that the app does not sell (Gula Aren Latte, Matcha Tarik, ...); never ingredients such as "Matcha Powder (500G)"
  const cup = /latte|matcha|choc|frappe|mocha|americano|cappuc|macchiato|sparkling/i.test(name) && !/powder|syrup|beans|\d\s*(g|kg|ml|l)\)/i.test(name);
  return { name, cup };
}

const money = (n) => Math.round((Number(n) || 0) * 100) / 100;
// what was sold per branch in one period: { sa: { drinks: { name: [cups, rm] }, other: rm, disc: rm }, ... }
async function soldIn(env, from, to) {
  const [map, rows] = await Promise.all([posBranches(env), groupBy(env, "report.pos.order", [SOLD, ...span("date", from, to)], ["config_id", "product_id"], ["product_qty:sum", "price_total:sum"])]);
  const out = Object.fromEntries(SALES_BR.map(b => [b, { drinks: {}, other: 0, disc: 0 }]));
  for (const r of rows) {
    const o = out[map.get(idOf(r.config_id))]; if (!o) continue;
    const name = Array.isArray(r.product_id) ? r.product_id[1] : "", d = drinkOf(env, name), rm = Number(r["price_total:sum"]) || 0;
    if (d.cup) { const x = (o.drinks[d.name] ||= [0, 0]); x[0] += Number(r["product_qty:sum"]) || 0; x[1] = money(x[1] + rm); }
    else if (/^discount/i.test(plainName(name))) o.disc = money(o.disc + rm);
    else o.other = money(o.other + rm);
  }
  return out;
}

const DAYS_BACK = 61; // today + 60 days, so "30 days" can be compared with the 30 before
let salesMem = null, salesP = null;
async function salesData(env) {
  if (salesMem && Date.now() - salesMem.at < 60000) return salesMem;
  // several screens opening together share one round of questions to Odoo
  return (salesP ||= loadSales(env).then(d => (salesMem = d)).finally(() => { salesP = null; }));
}
async function loadSales(env) {
  const now = Date.now(), today = dayStart(now), first = today - (DAYS_BACK - 1) * DAY, end = now + 60000;
  const APP = ["floating_order_name", "=like", "APP %"];
  const orders = (from, to, by, ...more) => groupBy(env, "pos.order", [SOLD, ...span("date_order", from, to), ...more], by, ["amount_total:sum", "__count"]);
  const [map, prods] = await Promise.all([posBranches(env), groupBy(env, "report.pos.order", [SOLD, ...span("date", first, end)], ["product_id"], ["__count"])]);
  const cupIds = prods.filter(r => Array.isArray(r.product_id) && drinkOf(env, r.product_id[1]).cup).map(r => r.product_id[0]);
  const cups = (from, to, by) => cupIds.length ? groupBy(env, "report.pos.order", [SOLD, ...span("date", from, to), ["product_id", "in", cupIds]], by, ["product_qty:sum"]) : [];
  const yest = [today - DAY, now - DAY];
  const [oDay, aDay, cDay, oY, aY, cY, s1, s7, s30, recent] = await Promise.all([
    orders(first, end, ["date_order:day", "config_id"]), orders(first, end, ["date_order:day", "config_id"], APP), cups(first, end, ["date:day", "config_id"]),
    orders(...yest, ["config_id"]), orders(...yest, ["config_id"], APP), cups(...yest, ["config_id"]),
    soldIn(env, today, end), soldIn(env, today - 7 * DAY, today), soldIn(env, today - 30 * DAY, today),
    recentAppOrders(env, map),
  ]);
  const zero = () => ({ rm: 0, cups: 0, app: 0, appRm: 0 });
  const days = Array.from({ length: DAYS_BACK }, (_, i) => dayName(first + i * DAY + DAY / 2));
  const at = new Map(days.map((d, i) => [d, i]));
  const sales = {}, yNow = {}, others = days.map(() => 0);
  for (const b of SALES_BR) { sales[b] = days.map(date => ({ date, ...zero() })); yNow[b] = zero(); }
  const fill = (rows, field, put) => { for (const r of rows) {
    const i = at.get(dayName(Date.parse(String(idOf(r[field])).replace(" ", "T") + "Z"))); if (i === undefined) continue;
    const b = map.get(idOf(r.config_id)); put(b ? sales[b][i] : null, r, i);
  } };
  const rmOf = (r) => Number(r["amount_total:sum"]) || 0, qtyOf = (r) => Number(r["product_qty:sum"]) || 0;
  fill(oDay, "date_order:day", (x, r, i) => { if (x) x.rm = money(x.rm + rmOf(r)); else others[i] = money(others[i] + rmOf(r)); });
  fill(aDay, "date_order:day", (x, r) => { if (x) { x.app += r.__count; x.appRm = money(x.appRm + rmOf(r)); } });
  fill(cDay, "date:day", (x, r) => { if (x) x.cups += qtyOf(r); });
  const y = (r) => yNow[map.get(idOf(r.config_id))] || zero();
  oY.forEach(r => { const x = y(r); x.rm = money(x.rm + rmOf(r)); });
  aY.forEach(r => { const x = y(r); x.app += r.__count; x.appRm = money(x.appRm + rmOf(r)); });
  cY.forEach(r => { y(r).cups += qtyOf(r); });
  const topOf = (s) => Object.fromEntries(SALES_BR.map(b => [b, Object.fromEntries(Object.entries(s[b].drinks).map(([n, v]) => [n, v[0]]))]));
  return { at: now, sales, yNow, others, top: { 1: topOf(s1), 7: topOf(s7), 30: topOf(s30) }, orders: recent };
}

// newest app orders on the POS, with the drinks (no phone number, no address)
async function recentAppOrders(env, map) {
  const rows = await odoo(env, "pos.order", "search_read", { kwargs: { domain: [["floating_order_name", "=like", "APP %"], ["state", "!=", "cancel"]], fields: ["id", "floating_order_name", "config_id", "amount_total", "state", "date_order", "partner_id"], limit: 30, order: "date_order desc, id desc" } });
  const list = rows.map(r => ({ r, branch: map.get(idOf(r.config_id)) })).filter(x => x.branch);
  const lines = list.length ? await searchRead(env, "pos.order.line", [["order_id", "in", list.map(x => x.r.id)]], ["order_id", "full_product_name", "qty"]) : [];
  return list.map(({ r, branch }) => ({
    id: (String(r.floating_order_name).match(/AMB-\S+/) || [""])[0], branch,
    name: Array.isArray(r.partner_id) ? String(r.partner_id[1]).slice(0, 40) : "Pelanggan app",
    items: lines.filter(l => idOf(l.order_id) === r.id).slice(0, 8).map(l => [l.qty, String(l.full_product_name || "").slice(0, 60)]),
    total: money(r.amount_total), time: Date.parse(String(r.date_order).replace(" ", "T") + "Z"), status: r.state === "draft" ? "baru" : "siap",
  }));
}

const soldMem = new Map(); // "from-to" -> { at, out }
async function soldRanges(env, q) {
  const list = String(q || "").split(",").slice(0, 8).map(x => x.split("-").map(Number));
  if (!list.length || list.some(r => r.length !== 2 || !r.every(Number.isSafeInteger) || r[1] <= r[0] || r[1] - r[0] > 62 * DAY || r[0] < 1.5e12 || r[1] > Date.now() + DAY)) throw new Error("Tempoh tak sah");
  return Promise.all(list.map(async ([from, to]) => {
    const k = `${from}-${to}`, hit = soldMem.get(k);
    if (hit && Date.now() - hit.at < 600000) return hit.out;
    const out = await soldIn(env, from, to);
    if (soldMem.size > 60) soldMem.clear();
    soldMem.set(k, { at: Date.now(), out });
    return out;
  }));
}

async function adminRoute(env, req, path, json) {
  const send = (d, st) => { const r = json(d, st); r.headers.set("Cache-Control", "no-store"); return r; };
  if (String(env.SALES_KEY || "").length < 20) return send({ ok: false, error: "no_key" }, 503);
  const ip = `adm:${req.headers.get("CF-Connecting-IP") || "x"}`;
  if ((hits.get(ip) || []).filter(t => Date.now() - t < 60000).length >= 10) return send({ ok: false, error: "slow" }, 429);
  const who = await salesScope(env, req);
  if (!who) { tooMany(ip); return send({ ok: false, error: "code" }, 401); } // only wrong codes count towards the limit
  const only = (o) => who === "all" ? o : { [who]: o[who] };
  if (path === "/admin/codes") {
    if (who !== "all") return send({ ok: false, error: "code" }, 403);
    return send({ ok: true, codes: Object.fromEntries(await Promise.all(SALES_BR.map(async b => [b, await branchCode(env, b)]))) });
  }
  if (path === "/admin/sales") {
    const d = await salesData(env);
    return send({ ok: true, scope: who, at: d.at, sales: only(d.sales), yNow: only(d.yNow), top: { 1: only(d.top[1]), 7: only(d.top[7]), 30: only(d.top[30]) },
      orders: d.orders.filter(o => who === "all" || o.branch === who).slice(0, 12), ...(who === "all" ? { others: d.others } : {}) });
  }
  if (path === "/admin/sold") return send({ ok: true, scope: who, list: (await soldRanges(env, new URL(req.url).searchParams.get("r"))).map(only) });
  return send({ ok: false, error: "Not found" }, 404);
}

// ===== BAHAGIAN 15: LOG MASUK STAF =====
// PIN disemak di sini, bukan dalam telefon. Rekod PIN duduk dalam Firebase di /amber_private, yang tiada siapa boleh baca
// kecuali worker ni. Bila PIN betul, worker beri "pas" 12 jam yang tulis siapa dia, jawatan dan cawangan. Rules Firebase
// (firebase/database.rules.json) baca pas tu dan tentukan apa yang boleh dibaca dan ditulis.
//   GET  /staff/state            -> { on, who: [ids with a PIN], locks: { id: until } }
//   POST /staff/login  {id,pin}  -> { token, exp, user }; 5 wrong PINs = account locked for 5 minutes
//   POST /staff/setup  {people}  -> new random PINs, shown once. Needs the boss code (SALES_KEY) as Bearer
//   POST /staff/on     {pin}     -> switches every device to the new sign-in. Boss code + the new boss PIN
//   POST /staff/pin    {id,pin}  -> set (or remove, pin: null) one PIN. Needs a boss or branch-owner pass
//   POST /staff/unlock {id}      -> opens a locked account. Needs a boss or branch-owner pass
const FB_DB = "https://amber-coffee-3b6f7-default-rtdb.asia-southeast1.firebasedatabase.app";
const PASS_HOURS = 12, PIN_TRIES = 5, PIN_LOCK = 5 * 60000;
const STAFF_ID = /^(__admin|__dev|(sa|tp|pa)-[a-z0-9-]{1,30})$/;
const b64u = (b) => btoa(typeof b === "string" ? b : String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (t) => atob(t.replace(/-/g, "+").replace(/_/g, "/"));
async function hmac(key, text) {
  const k = await crypto.subtle.importKey("raw", enc(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return crypto.subtle.sign("HMAC", k, enc(text));
}

// read / write Firebase as the server (rules do not apply to the secret)
async function fb(env, path, { method = "GET", body, etag, wantEtag } = {}) {
  const base = String(env.FB_DB || FB_DB).replace(/\/+$/, "");
  const headers = { ...(etag ? { "if-match": etag } : {}), ...(wantEtag ? { "X-Firebase-ETag": "true" } : {}) };
  const r = await fetch(`${base}/${path}.json?auth=${encodeURIComponent(env.FB_SECRET)}`, { method, headers, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  if (r.status === 412) return { clash: true };
  if (!r.ok) throw new Error(`Firebase ${r.status}`); // never put the address in the message, it carries the secret
  return { v: await r.json(), etag: r.headers.get("ETag") };
}

// the pass: a Firebase custom auth token signed with the database secret. Rules see d as "auth".
async function makePass(env, who) {
  const now = Math.floor(Date.now() / 1000), exp = now + PASS_HOURS * 3600;
  const head = b64u(JSON.stringify({ typ: "JWT", alg: "HS256" })), body = b64u(JSON.stringify({ v: 0, iat: now, exp, d: who }));
  return { token: `${head}.${body}.${b64u(await hmac(env.FB_SECRET, `${head}.${body}`))}`, exp: exp * 1000 };
}
async function readPass(env, req) {
  const [h, b, sig, more] = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim().split(".");
  if (!h || !b || !sig || more !== undefined) return null;
  if (!await sameCode(sig, b64u(await hmac(env.FB_SECRET, `${h}.${b}`)))) return null;
  try { const p = JSON.parse(unb64u(b)); return p.exp * 1000 > Date.now() && p.d && p.d.role ? p.d : null; } catch { return null; }
}

const pinDigest = async (salt, id, pin) => hex(await hmac(salt, `amber-pin|${id}|${pin}`));
const rndHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)).buffer);
// 111111, 123456, 987654 and 121212 are the first ones anybody tries
const weakPin = (p) => /^(\d)\1+$/.test(p) || /^(\d\d)\1+$/.test(p) || /^(\d{3})\1$/.test(p) || "01234567890".includes(p) || "09876543210".includes(p);
function randomPin() {
  for (;;) {
    const n = crypto.getRandomValues(new Uint32Array(1))[0]; if (n >= 4294000000) continue; // keeps every PIN equally likely
    const p = String(n % 1000000).padStart(6, "0"); if (!weakPin(p)) return p;
  }
}
const pinRecord = async (id, pin, br, role) => { const s = rndHex(16); return { s, h: await pinDigest(s, id, pin), br, role, t: Date.now() }; };

// Counts the try BEFORE the PIN is checked, and only one try can win each count, so many guesses at once don't help.
async function takeTry(env, lockId, br) {
  for (let i = 0; i < 8; i++) {
    const { v, etag } = await fb(env, `amber/lock/${lockId}`, { wantEtag: true });
    const now = Date.now(); if (v && v.until > now) return { until: v.until, left: 0 };
    const n = ((v && !v.until && v.n) || 0) + 1, full = n >= PIN_TRIES;
    const nv = { n: full ? 0 : n, at: now, br, ...(full ? { until: now + PIN_LOCK } : {}) };
    if (!(await fb(env, `amber/lock/${lockId}`, { method: "PUT", body: nv, etag })).clash) return { ok: true, until: full ? nv.until : 0, left: full ? 0 : PIN_TRIES - n };
  }
  return { busy: true };
}

async function staffRoute(env, req, path, json, h) {
  const send = (d, st) => { const r = json(d, st); r.headers.set("Cache-Control", "no-store"); return r; };
  const no = (error, st, more) => send({ ok: false, error, ...more }, st);
  if (String(env.FB_SECRET || "").length < 20) return path === "/staff/state" ? send({ ok: true, on: false, ready: false, who: [], locks: {} }) : no("no_secret", 503);
  const origin = req.headers.get("Origin") || "", ip = req.headers.get("CF-Connecting-IP") || "x";
  if (origin && h["Access-Control-Allow-Origin"] !== origin) return no("origin", 403);

  if (req.method === "GET" && path === "/staff/state") {
    if (tooMany(`sts:${ip}`, 240)) return no("slow", 429);
    const [on, who, lock] = await Promise.all([fb(env, "amber_private/on"), fb(env, "amber_private/who"), fb(env, "amber/lock")]);
    const locks = Object.fromEntries(Object.entries(lock.v || {}).filter(([, x]) => x && x.until > Date.now()).map(([id, x]) => [id, x.until]));
    return send({ ok: true, on: on.v === true, ready: true, who: Object.keys(who.v || {}), locks });
  }
  if (req.method !== "POST") return no("Not found", 404);
  if (tooMany(`stf:${ip}`, 60)) return no("slow", 429); // one shop WiFi = one address
  const b = await req.json().catch(() => null) || {}, id = String(b.id || ""), pin = String(b.pin ?? "");

  if (path === "/staff/login") {
    const boss = id === "__boss";
    if (!(boss || (STAFF_ID.test(id) && !id.startsWith("__"))) || !/^\d{6}$/.test(pin)) return no("pin", 400);
    const recs = await Promise.all((boss ? ["__admin", "__dev"] : [id]).map(async x => [x, (await fb(env, `amber_private/pin/${x}`)).v]));
    if (!recs.some(([, r]) => r)) return no("none", 404);
    const t = await takeTry(env, id, boss ? "" : id.slice(0, 2));
    if (t.busy) return no("slow", 429);
    if (!t.ok) return no("lock", 423, { until: t.until, left: 0 });
    let hit = null; for (const [x, r] of recs) if (r && await sameCode(await pinDigest(r.s, x, pin), r.h)) hit = [x, r];
    if (!hit) return no("pin", 401, { until: t.until, left: t.left });
    const [uid, rec] = hit; let role = boss ? "boss" : rec.role === "sv" ? "sv" : "staff";
    if (!boss && (await fb(env, `amber/owners/${rec.br}`)).v === uid) role = "bo";
    await fb(env, `amber/lock/${id}`, { method: "DELETE" });
    const br = boss ? "" : rec.br;
    return send({ ok: true, ...(await makePass(env, { uid, role, br })), user: { id: uid, role: uid === "__dev" ? "dev" : role, br } });
  }

  if (path === "/staff/setup" || path === "/staff/on") {
    if (String(env.SALES_KEY || "").length < 20) return no("no_key", 503);
    if (tooMany(`set:${ip}`, 10)) return no("slow", 429);
    const code = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
    if (!code || !await sameCode(code, env.SALES_KEY)) return no("code", 401);
    if (path === "/staff/on") {
      const r = (await fb(env, "amber_private/pin/__admin")).v;
      if (!r || !await sameCode(await pinDigest(r.s, "__admin", pin), r.h)) return no("pin", 401);
      // proof that Firebase accepts the passes we sign, before anybody depends on them
      const p = await makePass(env, { uid: "__admin", role: "boss", br: "" });
      const base = String(env.FB_DB || FB_DB).replace(/\/+$/, ""), t = await fetch(`${base}/amber/owners.json?auth=${p.token}`);
      if (!t.ok) return no("pass", 502);
      await fb(env, "amber_private/on", { method: "PUT", body: true });
      return send({ ok: true });
    }
    const people = Array.isArray(b.people) ? b.people.slice(0, 200) : [];
    if (!people.length || people.some(x => !x || !STAFF_ID.test(String(x.id)))) return no("people", 400);
    const pins = {}, recs = {}, who = {};
    for (const { id: x, role } of people) { pins[x] = randomPin(); const sys = x.startsWith("__"); recs[x] = await pinRecord(x, pins[x], sys ? "" : x.slice(0, 2), sys ? "boss" : role === "sv" ? "sv" : "staff"); who[x] = true; }
    await fb(env, "amber_private/pin", { method: "PATCH", body: recs });
    await fb(env, "amber_private/who", { method: "PATCH", body: who });
    const owners = (await fb(env, "amber/owners")).v || {}, add = {};
    for (const br of ["sa", "tp", "pa"]) { const o = b.owners && b.owners[br]; if (!owners[br] && o && STAFF_ID.test(o) && o.startsWith(br + "-")) add[br] = o; }
    if (Object.keys(add).length) await fb(env, "amber/owners", { method: "PATCH", body: add });
    return send({ ok: true, pins });
  }

  if (path === "/staff/pin" || path === "/staff/unlock") {
    const me = await readPass(env, req); if (!me) return no("pass", 401);
    const boss = me.role === "boss", mine = me.role === "bo" && !id.startsWith("__") && id.startsWith(me.br + "-");
    if (!(STAFF_ID.test(id) || id === "__boss") || !(boss || mine)) return no("role", 403);
    if (path === "/staff/unlock") { await fb(env, `amber/lock/${id}`, { method: "DELETE" }); return send({ ok: true }); }
    if (id === "__boss") return no("role", 403);
    if (b.pin === null) {
      if (id === "__admin") return no("role", 403); // the boss can't be left without a PIN
      await fb(env, `amber_private/pin/${id}`, { method: "DELETE" }); await fb(env, `amber_private/who/${id}`, { method: "DELETE" });
      return send({ ok: true });
    }
    if (!/^\d{6}$/.test(pin) || weakPin(pin)) return no("weak", 400);
    const sys = id.startsWith("__"), old = (await fb(env, `amber_private/pin/${id}`)).v;
    const role = sys ? "boss" : boss ? (b.role === "sv" ? "sv" : "staff") : (old && old.role) || "staff"; // a branch owner can't promote anyone
    await fb(env, `amber_private/pin/${id}`, { method: "PUT", body: await pinRecord(id, pin, sys ? "" : id.slice(0, 2), role) });
    await fb(env, `amber_private/who/${id}`, { method: "PUT", body: true });
    return send({ ok: true });
  }
  return no("Not found", 404);
}

// ===== BAHAGIAN 14: KAWALAN & PINTU MASUK =====
// tooMany(): had permintaan seminit untuk satu alamat internet (elak spam). Satu WiFi kolej = satu alamat, jadi had dia longgar.
// cors(): hanya website/app Amber (ambercoffee.github.io) boleh hantar order.
// fetch(): "pintu masuk" worker. Ia tengok alamat yang diminta dan panggil bahagian yang betul:
//   /health = test sambungan, /check = banding 3 cawangan, /menu = menu, /order = order baru, /cancel = batal, /status = status order,
//   /staff/... = log masuk staf (BAHAGIAN 15),
//   /admin/... = jualan untuk Admin (perlu kod), /flush = pindah order tertunggak ke POS, /apply = permohonan kerja.
// scheduled(): dijalankan oleh cron Cloudflare setiap minit (untuk BAHAGIAN 4).
// ---------- tiny abuse guard: requests a minute from one address (a whole college WiFi shares one address) ----------
const hits = new Map();
function tooMany(ip, max = 10) {
  const now = Date.now(), list = (hits.get(ip) || []).filter(t => now - t < 60000);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

// ---------- HTTP ----------
function cors(env, req) {
  const allowed = (env.ALLOWED_ORIGINS || "https://ambercoffee.github.io").split(",").map(s => s.trim());
  const origin = req.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0],
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin",
  };
}

export default {
  async scheduled(event, env, ctx) { if (env.ODOO_URL && env.ODOO_API_KEY) await flushPending(env, ctx, true); },
  async fetch(req, env, ctx) {
    const h = cors(env, req), path = new URL(req.url).pathname.replace(/\/+$/, "") || "/";
    const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...h, "Content-Type": "application/json" } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    if (!env.ODOO_URL || !env.ODOO_API_KEY) return json({ ok: false, error: "Worker belum disetkan (ODOO_URL / ODOO_API_KEY)" }, 503);
    try {
      if (req.method === "GET" && path === "/health") {
        await searchRead(env, "res.partner", [["id", "=", 1]], ["id"], 1);
        return json({ ok: true, api: modeCache });
      }
      if (req.method === "GET" && path.startsWith("/admin/")) return await adminRoute(env, req, path, json);
      if (path.startsWith("/staff/")) return await staffRoute(env, req, path, json, h);
      if (req.method === "GET" && path === "/check") return json(await branchCheck(env, ctx));
      if (req.method === "GET" && path === "/flush") return json({ ok: true, ...(await flushPending(env, ctx, true)) });
      if (req.method === "GET" && path === "/menu") {
        ctx.waitUntil(flushPending(env, ctx).catch(() => {}));
        const items = await menu(env, ctx);
        aliasOf(env, ""); // load the alias table
        const back = Object.fromEntries(Object.entries(aliasEnv).map(([app, o]) => [norm(o), app]));
        return json(items.map(({ name, base, price, soldOut }) => ({ name, base, price, soldOut, ...(back[norm(base)] ? { app: back[norm(base)] } : {}) })));
      }
      if (req.method === "POST" && path === "/apply") {
        const origin = req.headers.get("Origin") || "";
        if (origin && h["Access-Control-Allow-Origin"] !== origin) return json({ ok: false, error: "Not allowed" }, 403);
        if (tooMany(`apply:${req.headers.get("CF-Connecting-IP") || "x"}`)) return json({ ok: false, error: "Terlalu banyak cubaan, cuba sebentar lagi" }, 429);
        return json(await apply(env, req, ctx));
      }
      if (req.method === "POST" && path === "/status") {
        const origin = req.headers.get("Origin") || "";
        if (origin && h["Access-Control-Allow-Origin"] !== origin) return json({ ok: false, error: "Not allowed" }, 403);
        if (tooMany(`st:${req.headers.get("CF-Connecting-IP") || "x"}`, 120)) return json({ ok: false, error: "Terlalu kerap" }, 429);
        return json(await orderStatus(env, await req.json().catch(() => null)));
      }
      if (req.method === "POST" && (path === "/order" || path === "/cancel")) {
        const origin = req.headers.get("Origin") || "";
        if (origin && h["Access-Control-Allow-Origin"] !== origin) return json({ ok: false, error: "Not allowed" }, 403);
        if (tooMany(req.headers.get("CF-Connecting-IP") || "x", 40)) return json({ ok: false, error: "Terlalu banyak order, cuba sebentar lagi" }, 429);
        const body = await req.json().catch(() => null);
        if (path === "/order") ctx.waitUntil(flushPending(env, ctx).catch(() => {}));
        return json(path === "/order" ? await placeOrder(env, ctx, body) : await cancelOrder(env, body));
      }
      return json({ ok: false, error: "Not found" }, 404);
    } catch (e) {
      const msg = String(e && e.message || e);
      const userErr = /^(Order|Tiada|Nombor|Borang|Tempoh)/.test(msg) && !/^Odoo/.test(msg);
      console.log("error", msg);
      return json({ ok: false, error: userErr ? msg : "Sistem order sibuk, cuba lagi" }, userErr ? 400 : 502);
    }
  },
};
