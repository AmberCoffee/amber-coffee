/* Branch operations (21 Dec 2026): open/close checklist, daily cash-up, waste log.
   Shared live through the same Firebase Realtime Database as the roster (path /amber/ops), cached on the device
   so the screens still open without signal. Staff fill them in on the staff portal; the boss and supervisors
   read them in Amber Admin.
   Data:  ops/ck/<br>/<yyyy-mm-dd>/<open|close> = { tick: { <itemId>: { by, t } }, done: t, by }
          ops/cash/<br>/<yyyy-mm-dd>             = { n: { "100": count, ... }, coins, float, pos, qr, by, t, note }
          ops/waste/<id>                         = { br, t, by, kind: "drink"|"item", name, code, q, why, cost } */
window.AMBER_OPS = (() => {
  const D = window.AMBER_DATA, CFG = window.AMBER_ADMIN || {};
  const DB = (CFG.FIREBASE_DB || "").replace(/\/+$/, ""), on = !!DB;
  const KEY = "amber-ops-v1";
  let O; try { O = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { O = null; }
  O ||= { ck: {}, cash: {}, waste: {} };
  let saveT; const saveNow = () => { clearTimeout(saveT); saveT = 0; try { localStorage.setItem(KEY, JSON.stringify(O)); } catch {} };
  const save = () => { if (!saveT) saveT = setTimeout(saveNow, 400); }; // the whole log is written, so once per burst, not per tick
  addEventListener("pagehide", () => { if (saveT) saveNow(); });
  const fire = () => document.dispatchEvent(new CustomEvent("amber-ops"));
  const DBF = window.AMBER_LOGIN.db; // fetch with the sign-in pass
  const url = (p) => `${DB}/amber/ops/${p}.json`;
  let status = on ? "connecting" : "off";

  // ---- checklist items (default list for an espresso kiosk; the owner can send their own list) ----
  const CK = {
    open: [
      ["hyg", "Cuci tangan, pakai apron dan tutup rambut", "Wash hands, put on apron and hair cover"],
      ["mach", "Hidupkan mesin espresso dan grinder (panaskan 20 minit)", "Switch on espresso machine and grinder (heat up 20 min)"],
      ["flush", "Flush group head dan steam wand", "Flush group head and steam wand"],
      ["dial", "Tarik 1 shot uji, rasa dan laras grind", "Pull 1 test shot, taste and adjust the grind"],
      ["fridge", "Semak peti sejuk sejuk (bawah 5°C)", "Check the fridge is cold (below 5°C)"],
      ["expiry", "Semak susu, sirap, sos: tarikh luput dan cukup untuk malam ini", "Check milk, syrups, sauces: expiry dates and enough for tonight"],
      ["prep", "Sediakan base matcha dan susu cham ikut SOP", "Make matcha base and susu cham as per SOP"],
      ["stock", "Isi ais, cawan, penutup dan straw di kaunter", "Fill ice, cups, lids and straws at the counter"],
      ["clean", "Lap kaunter, meja dan kawasan pelanggan", "Wipe counter, tables and customer area"],
      ["pos", "Buka POS, pastikan QR DuitNow ada dan duit awal dalam laci", "Open POS, check the DuitNow QR is up and the float is in the drawer"],
      ["orders", "Buka WhatsApp order dan semak pra-order", "Open WhatsApp orders and check pre-orders"]
    ],
    close: [
      ["backflush", "Backflush mesin espresso dengan detergen", "Backflush the espresso machine with detergent"],
      ["parts", "Cuci portafilter, basket, steam wand dan pitcher", "Wash portafilters, baskets, steam wand and pitchers"],
      ["tray", "Kosongkan dan cuci knock box dan drip tray", "Empty and wash knock box and drip tray"],
      ["grinder", "Bersihkan grinder dan hopper", "Clean the grinder and hopper"],
      ["blender", "Cuci blender dan jag", "Wash blender and jugs"],
      ["store", "Simpan susu dan bahan dalam peti, tutup rapat, label tarikh", "Put milk and ingredients in the fridge, sealed and dated"],
      ["sanit", "Lap dan sanitasi kaunter, sinki dan lantai", "Wipe and sanitise counter, sink and floor"],
      ["trash", "Buang sampah dan ganti plastik", "Take out the rubbish and replace bin bags"],
      ["cash", "Kira tunai dan isi Tunai harian", "Count the cash and fill in Daily cash-up"],
      ["off", "Tutup POS, matikan mesin, lampu dan kipas", "Close POS, switch off machines, lights and fans"],
      ["lock", "Kunci kedai", "Lock up"]
    ]
  };
  const NOTES = [100, 50, 20, 10, 5, 1];
  const WHY = { salah: ["Salah buat", "Made wrong"], tumpah: ["Tumpah / jatuh", "Spilled / dropped"], pulang: ["Pelanggan pulangkan", "Customer returned"], basi: ["Rosak / basi", "Spoiled"], luput: ["Tamat tempoh", "Expired"], uji: ["Uji / latihan", "Testing / training"], lain: ["Lain-lain", "Other"] };

  // ---- dates (Malaysia) ----
  const today = () => D.dayKey(D.myNow());
  const addDay = (iso, n) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

  // ---- reads ----
  const ck = (br, date, kind) => ((O.ck[br] || {})[date] || {})[kind] || null;
  const ckProg = (br, date, kind) => { const c = ck(br, date, kind), n = CK[kind].length, t = c ? CK[kind].filter(([id]) => c.tick && c.tick[id]).length : 0; return { n, t, done: !!(c && c.done), by: c && c.by, at: c && c.done, c }; };
  const cash = (br, date) => (O.cash[br] || {})[date] || null;
  const counted = (c) => c ? NOTES.reduce((a, v) => a + v * (+(c.n || {})[v] || 0), 0) + (+c.coins || 0) : 0;
  const cashDiff = (c) => c ? Math.round((counted(c) - (+c.float || 0) - (+c.pos || 0)) * 100) / 100 : 0;
  const lastFloat = (br) => { const e = Object.entries(O.cash[br] || {}).sort((a, b) => b[0].localeCompare(a[0]))[0]; return e ? +e[1].float || 0 : 100; };
  const wastes = () => Object.entries(O.waste || {}).map(([id, w]) => ({ id, ...w })).sort((a, b) => b.t - a.t);
  // cost of one drink from the SOP recipe + pack prices
  const ITEM = Object.fromEntries(D.ITEMS.map(i => [i.code, i]));
  const drinkCost = (n, rcp) => ((rcp || D.RECIPES)[n] || []).reduce((a, [c, q]) => { const it = ITEM[c]; return a + (it && it.size ? q / it.size * it.cost : 0); }, 0);

  // ---- writes (local first, then server) ----
  const put = (p, v) => on ? DBF(url(p), { method: "PUT", body: JSON.stringify(v) }).then(r => r.ok).catch(() => false) : Promise.resolve(true);
  const patch = (p, v) => on ? DBF(url(p), { method: "PATCH", body: JSON.stringify(v) }).then(r => r.ok).catch(() => false) : Promise.resolve(true);
  const tick = (br, date, kind, id, by, onOff) => {
    const c = ((O.ck[br] ||= {})[date] ||= {})[kind] ||= { tick: {} }; c.tick ||= {};
    if (onOff) c.tick[id] = { by, t: Date.now() }; else delete c.tick[id];
    save(); fire();
    return put(`ck/${br}/${date}/${kind}/tick/${id}`, onOff ? c.tick[id] : null);
  };
  const finish = (br, date, kind, by) => {
    const c = ((O.ck[br] ||= {})[date] ||= {})[kind] ||= { tick: {} }; c.done = Date.now(); c.by = by; save(); fire();
    return patch(`ck/${br}/${date}/${kind}`, { done: c.done, by });
  };
  const reopen = (br, date, kind) => { const c = ck(br, date, kind); if (!c) return; delete c.done; save(); fire(); return put(`ck/${br}/${date}/${kind}/done`, null); };
  const saveCash = (br, date, v) => { (O.cash[br] ||= {})[date] = v; save(); fire(); return put(`cash/${br}/${date}`, v); };
  const addWaste = (w) => { const id = "w" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); O.waste[id] = w; save(); fire(); return put(`waste/${id}`, w); };
  const delWaste = (id) => { delete O.waste[id]; save(); fire(); return put(`waste/${id}`, null); };

  // ---- live ----
  const setAt = (path, data) => {
    const parts = path.split("/").filter(Boolean);
    if (!parts.length) { O = Object.assign({ ck: {}, cash: {}, waste: {} }, data || {}); return; }
    let o = O; for (let i = 0; i < parts.length - 1; i++) o = (o[parts[i]] ||= {});
    const k = parts[parts.length - 1]; if (data == null) delete o[k]; else o[k] = data;
  };
  const start = () => {
    if (!on) return;
    try {
      const es = window.AMBER_LIVE.stream("ops");
      const h = (ev) => { try { const { path, data } = JSON.parse(ev.data); if (ev.type === "put") setAt(path, data); else Object.entries(data || {}).forEach(([k, v]) => setAt((path === "/" ? "" : path) + "/" + k, v)); save(); status = "live"; fire(); } catch {} };
      es.addEventListener("put", h); es.addEventListener("patch", h);
      es.addEventListener("open", () => { status = "live"; fire(); });
      es.addEventListener("error", () => { status = "connecting"; fire(); });
    } catch { status = "off"; }
  };
  start();
  // customer feedback from the app (/amber/fb/<order id>), read-only here except "settled"
  let FB = {}; try { FB = JSON.parse(localStorage.getItem(KEY + "-fb") || "{}"); } catch { FB = {}; }
  const saveFb = () => { try { localStorage.setItem(KEY + "-fb", JSON.stringify(FB)); } catch {} };
  if (on) try {
    const fs = window.AMBER_LIVE.stream("fb");
    const h = (ev) => { try { const { path, data } = JSON.parse(ev.data), parts = path.split("/").filter(Boolean);
      if (ev.type === "put" && !parts.length) FB = data || {};
      else if (ev.type === "patch" && !parts.length) Object.assign(FB, data || {});
      else { let o = FB; for (let i = 0; i < parts.length - 1; i++) o = (o[parts[i]] ||= {}); const k = parts[parts.length - 1]; if (ev.type === "patch") o[k] = Object.assign(o[k] || {}, data); else if (data == null) delete o[k]; else o[k] = data; }
      saveFb(); fire(); } catch {} };
    fs.addEventListener("put", h); fs.addEventListener("patch", h);
  } catch {}
  // live menu (/amber/menu): price overrides + sold out per branch for today. The app reads the same path.
  const MKEY = (n) => n.replace(/[.#$\/\[\]]/g, "_");
  let MENU = {}; try { MENU = JSON.parse(localStorage.getItem(KEY + "-menu") || "{}"); } catch { MENU = {}; }
  const saveMenu = () => { try { localStorage.setItem(KEY + "-menu", JSON.stringify(MENU)); } catch {} };
  if (on) try {
    const ms = window.AMBER_LIVE.stream("menu");
    const h = (ev) => { try { const { path, data } = JSON.parse(ev.data), parts = path.split("/").filter(Boolean);
      if (!parts.length) MENU = ev.type === "patch" ? Object.assign(MENU, data) : (data || {});
      else { let o = MENU; for (let i = 0; i < parts.length - 1; i++) o = (o[parts[i]] ||= {}); const k = parts[parts.length - 1]; if (data == null) delete o[k]; else o[k] = ev.type === "patch" ? Object.assign(o[k] || {}, data) : data; }
      saveMenu(); fire(); } catch {} };
    ms.addEventListener("put", h); ms.addEventListener("patch", h);
  } catch {}
  const mPrice = (name) => { const v = (MENU.price || {})[MKEY(name)]; return typeof v === "number" && v > 0 ? v : null; };
  const isOut = (br, name) => ((MENU.out || {})[br] || {})[MKEY(name)] === today();
  const mput = (p, v) => on ? DBF(`${DB}/amber/menu/${p}.json`, { method: "PUT", body: JSON.stringify(v) }).then(r => r.ok).catch(() => false) : Promise.resolve(true);
  const setPrice = (name, v) => { const k = MKEY(name); MENU.price ||= {}; if (v) MENU.price[k] = v; else delete MENU.price[k]; saveMenu(); fire(); return mput(`price/${k}`, v || null); };
  const setOut = (br, name, out) => { const k = MKEY(name); MENU.out ||= {}; MENU.out[br] ||= {}; if (out) MENU.out[br][k] = today(); else delete MENU.out[br][k]; saveMenu(); fire(); return mput(`out/${br}/${k}`, out ? today() : null); };
  const feedback = () => Object.entries(FB || {}).map(([id, f]) => ({ key: id, ...f })).filter(f => f && f.stars).sort((a, b) => b.t - a.t);
  const settle = (key, by) => { FB[key] = Object.assign(FB[key] || {}, { done: Date.now(), doneBy: by }); saveFb(); fire(); return on ? DBF(`${DB}/amber/fb/${key}.json`, { method: "PATCH", body: JSON.stringify({ done: FB[key].done, doneBy: by }) }).then(r => r.ok).catch(() => false) : Promise.resolve(true); };

  // kad cop musang (owner 21 Dec): /amber/loyalty/<key> = { s: stamps ever, r: free drinks redeemed, h: { id: { t, by, br, a, x } } }. Same key as the app.
  // the stamp promo (owner 21 Dec: buy 3 free 1) is edited in Admin > Promo and read live by the app and portal: /amber/promo
  // owner 23 Dec: buy N free 1 counted inside ONE order (every (N+1)th cup free, cheapest); stamp card off. Same default text as the app.
  const PDEF = { on: true, n: 3, title: "Beli 3, percuma 1", text: "Beli 3 air dalam satu order, air ke-4 kami belanja." };
  const OLDTXT = /cop/i; // text written for the old stamp card is replaced by the per-order default
  const fix = (o) => { o = Object.assign({}, PDEF, o || {}); if (OLDTXT.test(o.text || "")) o.text = `Beli ${+o.n || 3} air dalam satu order, air ke-${(+o.n || 3) + 1} kami belanja.`; return o; };
  let PROMO = PDEF; try { PROMO = fix(JSON.parse(localStorage.getItem(KEY + "-promo") || "null")); } catch {}
  // kept under /amber/menu/promo so the app gets it on the one line it already has open
  const promo = () => (MENU && MENU.promo) ? fix(MENU.promo) : PROMO;
  const setPromo = (o) => { PROMO = Object.assign({}, promo(), o); MENU.promo = PROMO; saveMenu(); try { localStorage.setItem(KEY + "-promo", JSON.stringify(PROMO)); } catch {} fire(); return on ? DBF(`${DB}/amber/menu/promo.json`, { method: "PUT", body: JSON.stringify(PROMO) }).then(r => r.ok).catch(() => false) : Promise.resolve(true); };
  const loyN = () => Math.max(1, Math.min(20, +promo().n || 3));
  const phoneDigits = (p) => { let d = String(p || "").replace(/\D/g, ""); if (d.startsWith("60")) d = d.slice(1); return /^0\d{8,10}$/.test(d) ? d : ""; };
  const loyKey = async (p) => { const d = phoneDigits(p); if (!d || !window.crypto?.subtle) return ""; const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("amber-loy|" + d)); return [...new Uint8Array(h)].slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join(""); };
  const LOYL = {}; // local fallback when Firebase is off
  const loyRead = async (k) => { if (!on) return { v: LOYL[k] || {}, etag: null }; const r = await DBF(`${DB}/amber/loyalty/${k}.json`, { headers: { "X-Firebase-ETag": "true" }, cache: "no-store" }); return { v: (await r.json()) || {}, etag: r.headers.get("ETag") }; };
  const loyGet = async (k) => { const { v } = await loyRead(k); return { s: +v.s || 0, r: +v.r || 0, h: v.h || {} }; };
  // add stamps (a) or redeem one free drink (x): read with ETag, write with if-match, retry if someone else wrote first
  const loyChange = async (k, a, x, by, br) => {
    for (let i = 0; i < 5; i++) {
      const { v, etag } = await loyRead(k), s0 = +v.s || 0, r0 = +v.r || 0;
      if (x && Math.floor((s0 - loyN() * r0) / loyN()) < 1) return { ok: false, why: "nofree", s: s0, r: r0 };
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5), h = Object.assign({}, v.h || {}, { [id]: { t: Date.now(), by, br, a: a || 0, x: x ? 1 : 0 } });
      const keep = Object.keys(h).sort().slice(-40), nv = { s: s0 + (a || 0), r: r0 + (x ? 1 : 0), h: Object.fromEntries(keep.map(q => [q, h[q]])) };
      if (!on) { LOYL[k] = nv; return { ok: true, ...nv }; }
      const w = await DBF(`${DB}/amber/loyalty/${k}.json`, { method: "PUT", headers: etag ? { "if-match": etag } : {}, body: JSON.stringify(nv) });
      if (w.ok) return { ok: true, ...nv };
      if (w.status !== 412) return { ok: false, why: "net" };
    }
    return { ok: false, why: "busy" };
  };
  const loyAll = async () => { if (!on) return LOYL; try { const r = await DBF(`${DB}/amber/loyalty.json`, { cache: "no-store" }); return (await r.json()) || {}; } catch { return {}; } };
  return { get LOY_N() { return loyN(); }, promo, setPromo, phoneDigits, loyKey, loyGet, loyChange, loyAll, mPrice, isOut, setPrice, setOut, feedback, settle, CK, NOTES, WHY, today, addDay, ck, ckProg, cash, counted, cashDiff, lastFloat, wastes, drinkCost, tick, finish, reopen, saveCash, addWaste, delWaste, get status() { return status; }, get O() { return O; } };
})();
