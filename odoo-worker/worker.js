// Amber Coffee <-> Odoo bridge (Cloudflare Worker).
// The app on GitHub Pages is public, so the Odoo API key can never live there.
// This small server holds the key as a Cloudflare secret and only exposes two safe actions:
//   GET  /menu   -> drink names, prices and "sold out" flags from Odoo
//   POST /order  -> one app order, saved in Odoo as a Sales quotation (with customer, branch, lines);
//                   "edit": true with the same order id replaces the lines of that quotation (same phone only)
//   POST /cancel -> cancels the quotation of an app order (same phone only, not once it is confirmed)
//   GET  /health -> checks that the Odoo login works (no data returned)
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

const BRANCHES = ["UiTM Shah Alam", "UiTM Tapah", "UiTM Puncak Alam"];
const MENU_TTL = 60; // seconds the menu is cached, so Odoo is not asked on every app open
const MAX_LINES = 40, MAX_QTY = 500, MAX_TOTAL = 2000;

// ---------- Odoo access (works with Odoo 19+ /json/2 and older /jsonrpc) ----------
let uidCache = null, modeCache = null;

async function odoo(env, model, method, { ids, args, kwargs } = {}) {
  const url = env.ODOO_URL.replace(/\/+$/, "");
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

// ---------- menu ----------
async function loadProducts(env) {
  const domain = [["sale_ok", "=", true]];
  try {
    return await searchRead(env, "product.product", domain, ["id", "name", "display_name", "list_price", "qty_available", "is_storable", "type"]);
  } catch {
    // older Odoo (no is_storable) or no Inventory app (no qty_available)
    try { return await searchRead(env, "product.product", domain, ["id", "name", "display_name", "list_price", "qty_available", "type"]); }
    catch { return await searchRead(env, "product.product", domain, ["id", "name", "display_name", "list_price", "type"]); }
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
    soldOut: tracked(p) && typeof p.qty_available === "number" && p.qty_available <= 0,
  }));
  const res = new Response(JSON.stringify(items), { headers: { "Cache-Control": `max-age=${MENU_TTL}` } });
  ctx.waitUntil(cache.put(key, res).catch(() => {}));
  menuMem = { at: Date.now(), items };
  return items;
}

// find the Odoo product for "Flavoured Latte" + "Caramel" (tries variants and common spellings)
function matchProduct(items, name, flav) {
  // the app sends e.g. "Caramel / Hazelnut / Vanilla Latte" + "Hazelnut": try "Hazelnut Latte", then a "Flavoured Latte" variant
  const last = name.split(" ").pop();
  const want = flav ? [`${flav} ${last}`, `Flavoured ${last} (${flav})`, `${name} (${flav})`, `${name} ${flav}`, `${flav} ${name.replace(/^flavoured\s+/i, "")}`, name] : [name];
  for (const w of want.map(norm)) {
    const hit = items.find(p => norm(p.name) === w) || items.find(p => norm(p.base) === w && (!flav || norm(p.name).includes(norm(flav))));
    if (hit) return hit;
  }
  return flav ? items.find(p => norm(p.base) === norm(name) || norm(p.base) === norm(`Flavoured ${last}`)) : null;
}

// ---------- order ----------
const str = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);

function cleanOrder(b) {
  if (!b || typeof b !== "object") throw new Error("Order kosong");
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, MAX_LINES).map(it => ({
    name: str(it.name, 80), flavour: str(it.flavour, 40), note: str(it.note, 80), qty: Math.floor(Number(it.qty)),
  })).filter(it => it.name && it.qty >= 1 && it.qty <= MAX_QTY);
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

async function placeOrder(env, ctx, body) {
  const o = cleanOrder(body);
  const dup = await searchRead(env, "sale.order", [["client_order_ref", "=", o.ref]], ["id", "name", "state", "partner_id"], 1);
  // same app order sent twice (bad signal, double tap): return the first one
  if (dup.length && !o.edit) return { ok: true, ref: dup[0].name, again: true };
  if (dup.length && (!["draft", "sent"].includes(dup[0].state) || !(await samePhone(env, dup[0].partner_id, o.digits))))
    throw new Error("Order ini tak boleh ditukar lagi, sila WhatsApp staf");

  const products = await menu(env, ctx);
  const lines = [], missing = [];
  for (const it of o.items) {
    const p = matchProduct(products, it.name, it.flavour);
    const merged = it.flavour && it.name.includes("/"); // "Caramel / Hazelnut / Vanilla Latte" + Hazelnut = "Hazelnut Latte"
    const base = merged ? `${it.flavour} ${it.name.split(" ").pop()}` : it.name;
    const opts = [merged ? "" : it.flavour, it.note].filter(Boolean).join(", "); // e.g. "Kurang manis, Tanpa ais"
    const label = opts ? `${base} (${opts})` : base;
    const rename = it.note || (it.flavour && !norm(p ? p.name : "").includes(norm(it.flavour))) || (p && merged && norm(p.name) !== norm(base));
    if (p) lines.push([0, 0, { product_id: p.id, product_uom_qty: it.qty, ...(rename ? { name: label } : {}) }]);
    else missing.push(`${it.qty}x ${label}`);
  }
  // drinks not found in Odoo are kept as note lines, so nothing in the order is lost
  if (missing.length) lines.push([0, 0, { display_type: "line_note", name: `Tiada dalam Odoo (semak nama produk): ${missing.join(", ")}` }]);

  const note = [
    ...(o.pre ? ["PRA-ORDER: dihantar masa kedai tutup, proses bila kedai buka"] : []),
    ...(o.bulk ? [`ORDER PUKAL / EVENT: ${o.event}. Sahkan harga dan masa dengan pelanggan.`] : []),
    ...(o.edit && dup.length ? ["DITUKAR oleh pelanggan dalam app"] : []),
    `Order dari app Amber: ${o.ref}`,
    `Cawangan: ${BRANCHES[o.branch]}`,
    o.delivery ? `Hantar ke: ${o.where}` : "Ambil sendiri di kaunter",
    ...(o.delivery ? ["Caj hantar: RM1 atau RM2 ikut jarak kolej"] : []),
    `Masa: ${o.time || "Secepat mungkin"}`,
    `Bayaran: ${o.pay}`,
    `Jumlah: ${o.total} cawan`,
    ...o.promos,
    ...(o.extra ? [`Nota pelanggan: ${o.extra}`] : []),
  ].join("\n");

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

async function cancelOrder(env, body) {
  const ref = str(body && body.id, 30), digits = str(body && body.phone, 30).replace(/\D/g, "");
  if (!ref || digits.length < 9) throw new Error("Order tak dijumpai");
  const [so] = await searchRead(env, "sale.order", [["client_order_ref", "=", ref]], ["id", "name", "state", "partner_id"], 1);
  if (!so || !(await samePhone(env, so.partner_id, digits))) throw new Error("Order tak dijumpai");
  if (so.state === "cancel") return { ok: true, ref: so.name };
  if (!["draft", "sent"].includes(so.state)) throw new Error("Order ini tak boleh dibatalkan lagi, sila WhatsApp staf");
  await odoo(env, "sale.order", "action_cancel", { ids: [so.id] });
  return { ok: true, ref: so.name, cancelled: true };
}

// ---------- tiny abuse guard: max 10 orders a minute from one address ----------
const hits = new Map();
function tooMany(ip) {
  const now = Date.now(), list = (hits.get(ip) || []).filter(t => now - t < 60000);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 10;
}

// ---------- HTTP ----------
function cors(env, req) {
  const allowed = (env.ALLOWED_ORIGINS || "https://ambercoffee.github.io").split(",").map(s => s.trim());
  const origin = req.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0],
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}

export default {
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
      if (req.method === "GET" && path === "/menu") {
        const items = await menu(env, ctx);
        return json(items.map(({ name, base, price, soldOut }) => ({ name, base, price, soldOut })));
      }
      if (req.method === "POST" && (path === "/order" || path === "/cancel")) {
        const origin = req.headers.get("Origin") || "";
        if (origin && h["Access-Control-Allow-Origin"] !== origin) return json({ ok: false, error: "Not allowed" }, 403);
        if (tooMany(req.headers.get("CF-Connecting-IP") || "x")) return json({ ok: false, error: "Terlalu banyak order, cuba sebentar lagi" }, 429);
        const body = await req.json().catch(() => null);
        return json(path === "/order" ? await placeOrder(env, ctx, body) : await cancelOrder(env, body));
      }
      return json({ ok: false, error: "Not found" }, 404);
    } catch (e) {
      const msg = String(e && e.message || e);
      const userErr = /^(Order|Tiada|Nombor)/.test(msg) && !/^Odoo/.test(msg);
      console.log("error", msg);
      return json({ ok: false, error: userErr ? msg : "Sistem order sibuk, cuba lagi" }, userErr ? 400 : 502);
    }
  },
};
