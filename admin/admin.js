/* Amber Admin: screens. Plain JS, no build step. */
(() => {
  const D = window.AMBER_DATA, CFG = window.AMBER_ADMIN || {};
  const SL = window.AMBER_SALES; // real POS sales (sales.js)
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const en = () => window.AmberLang && window.AmberLang.lang === "en";
  const L = (bm, e) => en() ? e : bm; // for text built here in both languages
  const tn = (bm, e) => `<span translate="no">${esc(L(bm, e))}</span>`;
  const BR = Object.fromEntries(D.BRANCHES.map(b => [b.id, b]));
  const ITEM = Object.fromEntries(D.ITEMS.map(i => [i.code, i]));

  // ---------- icons ----------
  const P = {
    info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.6v.1",
    out: "M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10", trend: "M3 17l6-6 4 4 8-8M15 7h6v6", shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z", key: "M14.5 9.5a4 4 0 1 1-1.2 2.8L4 21.6V18h3v-3h3l1.6-1.6",
    dash: "M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z",
    box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
    truck: "M2 6h12v10H2zM14 9h4l3 3v4h-7M6.5 19.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM17.5 19.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z",
    cup: "M6 8h12l-1.3 11.2a2 2 0 0 1-2 1.8H9.3a2 2 0 0 1-2-1.8zM4.5 8h15M8 8l1-4h6l1 4",
    users: "M16 20v-1.5A3.5 3.5 0 0 0 12.5 15h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.15a3.5 3.5 0 0 1 0 6.7",
    check: "M5 12.5l4.5 4.5L19 7",
    clip: "M9 3.5h6v3H9zM7 5H5v16h14V5h-2M9 13.5l2 2 4-4",
    cash: "M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.5 9.5v.01M17.5 14.5v.01",
    trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
    msg: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",
    bell: "M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0",
    search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
    plus: "M12 5v14M5 12h14", minus: "M5 12h14", x: "M6 6l12 12M18 6 6 18",
    alert: "M12 3.5 2.5 20h19zM12 10v4M12 17h.01",
    up: "M7 14l5-5 5 5", down: "M7 10l5 5 5-5", right: "M5 12h14M13 6l6 6-6 6", back: "M19 12H5M11 6l-6 6 6 6",
    gear: "M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4",
    clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
    menu: "M4 7h16M4 12h16M4 17h16",
    edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
    count: "M20 11a8 8 0 0 0-14.9-3.5M4 4v4h4M4 13a8 8 0 0 0 14.9 3.5M20 20v-4h-4",
    store: "M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6",
    mail: "M3 5h18v14H3zM4 6.5l8 6.5 8-6.5",
    phone: "M8 2.5h8a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2zM11 18.5h2",
    cal: "M4 6h16v15H4zM4 10h16M8 3v4M16 3v4",
    book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7",
    send: "M21 3 10 14M21 3l-6.5 18-4.5-7-7-4.5z",
    hist: "M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5M3.5 3.5v5h5M12 7.5V12l3 2",
    table: "M3 5h18v14H3zM3 10h18M3 15h18M9 5v14",
    chart: "M4 20V11M10 20V5M16 20v-6M21 20H3",
    tag: "M3 12V4h8l10 10-8 8zM7.5 8.5h.01",
    img: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9.5h.01",
    leaf: "M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19l7-7",
    star: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z",
    swap: "M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7",
    file: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6",
    lock: "M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
    link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
    more: "M5 12h.01M12 12h.01M19 12h.01",
    pin: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
    app: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 12.5l2.5 2.5 4.5-5"
  };
  const ic = (n, c = "") => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || ""}"/></svg>`;

  // ---------- formatting ----------
  const MON = ["Jan", "Feb", "Mac", "Apr", "Mei", "Jun", "Jul", "Ogo", "Sep", "Okt", "Nov", "Dis"];
  const MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAY = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];
  const DAY_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const dShort = (d) => `${d.getUTCDate()} ${(en() ? MON_EN : MON)[d.getUTCMonth()]}`;
  const dLong = (d) => `${(en() ? DAY_EN : DAY)[d.getUTCDay()]}, ${dShort(d)} ${d.getUTCFullYear()}`;
  const dLongBM = (d) => `${DAY[d.getUTCDay()]}, ${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  const hm = (ms) => { const d = new Date(ms + 8 * 3600e3); let h = d.getUTCHours(); const m = String(d.getUTCMinutes()).padStart(2, "0"); const pm = h >= 12; h = h % 12 || 12; return `${h}:${m} ${en() ? (pm ? "pm" : "am") : (pm ? "ptg" : "pg")}`; };
  const ago = (ms) => { const m = Math.round((Date.now() - ms) / 60e3); if (m < 1) return L("baru tadi", "just now"); if (m < 60) return L(`${m} min lalu`, `${m} min ago`); const h = Math.floor(m / 60); if (h < 24) return L(`${h} jam lalu`, `${h} h ago`); return dShort(new Date(ms + 8 * 3600e3)); };
  const rm = (n, dp = 0) => "RM " + Number(n).toLocaleString("en-MY", { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const int = (n) => Math.round(n).toLocaleString("en-MY");
  const pk = (q) => (Math.round(q * 10) / 10).toLocaleString("en-MY", { maximumFractionDigits: 1 });

  // ---------- state ----------
  const KEY = "amber-admin-v1";
  const fresh = () => {
    const now = Date.now(), stock = D.sampleStock();
    return {
      stock, wa: CFG.SUPPLIER_WA || "", who: "", draft: null, hist: [],
      log: [ // SAMPLE history (Tapah entries are not added: Tapah is real)
        { t: now - 50 * 60e3, b: "sa", code: "MILK", kind: "in", q: 4, by: "Amaan", note: "" },
        { t: now - 3.2 * 3600e3, b: "pa", code: "CUP-PL", kind: "in", q: 1, by: "Amirul", note: "" },
        { t: now - 26 * 3600e3, b: "sa", code: "BEAN", kind: "in", q: 4, by: "Akmal", note: "" }
      ]
    };
  };
  let S; try { S = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { S = null; }
  if (!S || !S.stock) S = fresh();
  const STAFF = { sa: ["Amaan", "Aiman", "Nadia"], tp: ["Syazwan", "Hafiz"], pa: ["Amirul", "Izzah", "Farhan"] }; // SAMPLE staff list until the real one comes (21 Dis)
  const seedExtras = () => {
    const now = Date.now();
    S.act ||= [
      { t: now - 50 * 60e3, who: "Amaan", bm: "Terima +24 kotak Susu segar (Shah Alam)", en: "Received +24 cartons Fresh milk (Shah Alam)", k: "stock" },
      { t: now - 3.2 * 3600e3, who: "Amirul", bm: "Terima +6 pek Cawan plastik 16 oz (Puncak Alam)", en: "Received +6 packs 16 oz plastic cups (Puncak Alam)", k: "stock" },
      { t: now - 5 * 3600e3, who: "Syazwan", bm: "Kira stok Sirap caramel: 1 botol (Tapah)", en: "Counted Caramel syrup: 1 bottle (Tapah)", k: "stock" },
      { t: now - 26 * 3600e3, who: "Akmal", bm: "Tukar promo Muka Comel: aktif", en: "Changed promo Cute Face: active", k: "promo" }
    ];
    S.ann ||= [{ id: now - 2, t: now - 20 * 3600e3, title: "Menu baru: Sparkling series", body: "Mulai minggu ni Sparkling Mango, Peach, Kiwi, Strawberry Lychee dan Honey Yuzu dah ada di semua cawangan. Sila semak resepi di kaunter.", br: ["sa", "tp", "pa"], pin: true, reads: { Amaan: now - 19 * 3600e3, Nadia: now - 18 * 3600e3, Syazwan: now - 17 * 3600e3, Amirul: now - 16 * 3600e3, Izzah: now - 10 * 3600e3 } }];
    S.promos ||= [
      { id: 1, name: "Beli 3 Percuma 1", code: "", kind: "free", val: 0, note: "Dalam satu order, air ke-4 percuma (paling murah)", br: ["sa", "tp", "pa"], on: true, uses: 214 },
      { id: 2, name: "Kod game Musang Kejar", code: "MUSANG-XXXX", kind: "pct", val: 10, note: "Satu telefon satu kod, sekali guna", br: ["sa", "tp", "pa"], on: true, uses: 37 }
    ];
    S.promos = S.promos.filter(p => !(p.id === 3 && p.name === "Muka Comel"));
    S.promos.forEach(p => { if (p.id === 1 && p.name === "Kad cop musang") { p.name = "Beli 3 Percuma 1"; p.note = "Dalam satu order, air ke-4 percuma (paling murah)"; } }); // owner 23 Dec: back to per-order
    S.used ||= [{ code: "MUSANG-7KQ2", t: now - 2.5 * 3600e3, b: "sa", by: "Amaan" }, { code: "MUSANG-H4ZP", t: now - 27 * 3600e3, b: "pa", by: "Izzah" }];
  };
  seedExtras();
  // stock v2 (17 Dec): real stock master. Tapah = real numbers, others sample. Old item codes are dropped.
  const seedStock2 = () => {
    const now = Date.now(), cur = D.sampleStock();
    S.stock = cur; S.draft = null; S.cdraft = {}; S.sold = {};
    S.log = (S.log || []).filter(l => ITEM[l.code] && l.b !== "tp");
    if (!S.log.length) S.log = fresh().log;
    S.rcp = JSON.parse(JSON.stringify(D.RECIPES)); S.rok = {};
    const t0 = Date.UTC(2026, 11, 17, 7, 0); // 17 Dec 3:00pm MY: owner's stock master
    S.counts = [{ id: "tp-0", b: "tp", t: Math.min(t0, now - 60e3), by: "Akmal", src: "Stock master", q: Object.fromEntries(D.ITEMS.map(it => [it.code, it.tp])) }];
    // SAMPLE pair of counts for Shah Alam so the tally screen can be seen working
    const tA = now - 7 * 864e5, tB = now - 30 * 60e3, sold = D.sampleSold(BR.sa, tA, tB), used = {};
    Object.entries(sold).forEach(([d, n]) => (S.rcp[d] || []).forEach(([c, q]) => { const it = ITEM[c]; if (it.size) used[c] = (used[c] || 0) + n * q / it.size; }));
    const recv = {}; S.log.filter(l => l.b === "sa" && l.kind === "in" && l.t > tA && l.t <= tB).forEach(l => recv[l.code] = (recv[l.code] || 0) + l.q);
    const off = { MILK: -1.5, "CHOC-B": -1, "FD-STRAW": 1, STRAW: -2, "SY-CARAMEL": 1 };
    const qA = {}, qB = {};
    D.ITEMS.forEach(it => { const c = it.code; qB[c] = cur.sa[c];
      const need = Math.floor((cur.sa[c] + (used[c] || 0) - (recv[c] || 0) - (off[c] || 0)) * 2 + 1) / 2 + (it.am ? 1 : 0);
      qA[c] = Math.max(0, need); });
    S.counts.push({ id: "sa-a", b: "sa", t: tA, by: "Nadia", q: qA }, { id: "sa-b", b: "sa", t: tB, by: "Amaan", q: qB });
    S.stockV = 2;
  };
  if ((S.stockV || 0) < 2) seedStock2();
  // 21 Dec: owner's latest Tapah stock sheet. Set Tapah stock to it and record it as a count (keeps everything else).
  if (S.stockV === 2) { const q = {}; D.ITEMS.forEach(it => { if (it.code === "EVAP") return; q[it.code] = it.tp; S.stock.tp[it.code] = it.tp; });
    S.counts = (S.counts || []).concat([{ id: "tp-1", b: "tp", t: Math.min(Date.UTC(2026, 11, 21, 3, 15), Date.now() - 60e3), by: "Akmal", src: "Stock master 21 Dis", q }]); S.stockV = 3; }
  // 21 Dec: real Shah Alam (17/12) + Puncak Alam stock sheets; new items get 0 in Tapah. Recorded as counts.
  if (S.stockV === 3) { const t = Math.min(Date.UTC(2026, 11, 21, 7, 30), Date.now() - 60e3);
    D.ITEMS.forEach(it => { if (S.stock.tp[it.code] == null) S.stock.tp[it.code] = it.tp; });
    ["sa", "pa"].forEach(b => { const q = {}; D.ITEMS.forEach(it => { q[it.code] = D.REAL[b][it.code] || 0; S.stock[b][it.code] = q[it.code]; }); S.counts = (S.counts || []).concat([{ id: b + "-1", b, t, by: "Akmal", src: "Stock sheet " + (b === "sa" ? "17 Dis" : "21 Dis"), q }]); });
    S.stockV = 4; }
  // 18 Dec: owner's SOP sheets replace the estimated recipes (sop.js). SOP drinks count as confirmed.
  if ((S.rcpV || 0) < 3) { S.rok ||= {}; (D.FROM_SOP || []).filter(n => S.rcpV !== 2 || (D.RECIPES[n] || []).some(([c]) => c === "EVAP")).forEach(n => { S.rcp[n] = JSON.parse(JSON.stringify(D.RECIPES[n])); S.rok[n] = Date.UTC(2026, 11, 18, 4); }); S.rcpV = 3; }
  // 18 Dec: evaporated milk added to the stock master (for susu cham)
  Object.keys(S.stock || {}).forEach(b => { if (S.stock[b].EVAP == null) S.stock[b].EVAP = b === "tp" ? 0 : 4; });
  const act = (bm, en, k = "") => { S.act.unshift({ t: Date.now(), who: (me() && me().role !== "dev" ? me().name : S.who) || "Akmal", bm, en, k }); S.act = S.act.slice(0, 500); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  save();
  // ---------- shared between phones (26 Dec): stock, stock log, counts, announcements ----------
  const LV = window.AMBER_LIVE, newKey = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const live = (routes) => { save(); if (typeof V !== "undefined" && routes.includes(V.route) && me() && !document.querySelector("#sheet.on") && !document.activeElement?.matches?.("input,textarea,select")) { const y = window.scrollY; render(); window.scrollTo(0, y); } };
  if (LV.on) {
    LV.tree("stock", (t) => {
      Object.entries(t.q || {}).forEach(([b, o]) => { if (S.stock[b]) Object.entries(o || {}).forEach(([c, q]) => { if (ITEM[c] && typeof q === "number") S.stock[b][c] = q; }); });
      const add = (list, srv) => { const m = new Map(list.map(x => [x.id || x.t + x.code, x])); Object.values(srv || {}).forEach(x => { if (x && x.id && x.q != null) m.set(x.id, x); }); return [...m.values()]; };
      S.log = add(S.log, t.log).sort((a, b) => b.t - a.t).slice(0, 200); S.counts = add(S.counts, t.counts);
      live(["dashboard", "stok", "order", "tally", "kira"]);
    });
    LV.tree("ann", (t) => {
      const demo = (a) => a.title === "Menu baru: Sparkling series" && a.reads && a.reads.Amaan; // made-up example from the first version
      if (!S.annV) { S.ann.filter(a => !demo(a) && !t[a.id]).forEach(a => { LV.put(`ann/${a.id}`, a); t[a.id] = a; }); S.annV = 1; } // announcements already posted from this device
      S.ann = Object.values(t).filter(a => a && a.id && a.title).map(a => ({ ...a, br: a.br || [], reads: a.reads || {} }));
      live(["umum"]);
    });
  }

  const V = { route: "dashboard", branch: localStorage.getItem("amber-admin-br") || "all", period: 7, filter: "all", q: "", table: false, live: false, err: "" };
  // sign-in + roles (auth.js). Supervisors and staff are locked to their own branch.
  const AU = window.AMBER_AUTH, me = () => AU.user(), LOCK = () => AU.locked();
  const applyUser = () => { const u = me(); if (u && LOCK()) V.branch = u.br; document.body.classList.toggle("locked", LOCK()); };
  applyUser();
  const branches = () => V.branch === "all" ? D.BRANCHES : [BR[V.branch]];

  // ---------- sales from the Odoo POS (sales.js) ----------
  // SALES[branch] = 61 days, oldest first, the last one is today so far. null until the worker has answered.
  // A sales day runs 4 am to 4 am, so a weekend night that ends after midnight stays in one day.
  let SALES = null, ORDERS = [];
  const bizNow = () => new Date(D.myNow().getTime() - 4 * 3600e3);
  const useSales = () => {
    const d = SL.X.data; V.live = !!d && !SL.X.err;
    if (!d) { SALES = null; ORDERS = []; return; }
    const zero = () => ({ rm: 0, cups: 0, app: 0, appRm: 0 }), dates = Object.values(d.sales)[0].map(x => x.date);
    SALES = { _yNow: {} }; // a branch code only brings its own branch: the others stay at zero and are never shown
    D.BRANCHES.forEach(b => { SALES[b.id] = (d.sales[b.id] || dates.map(date => ({ date, ...zero() }))).map(x => ({ ...x, d: new Date(x.date + "T00:00:00Z") })); SALES._yNow[b.id] = d.yNow[b.id] || zero(); });
    ORDERS = d.orders;
  };
  const SALES_PAGES = ["dashboard", "laporan", "ringkasan", "tetapan"];
  const busyUi = () => !!document.querySelector("#sheet.on, .chart.hov") || !!document.activeElement?.matches?.("input,textarea,select");
  const loadSales = async (force) => {
    if (!me() || !SALES_PAGES.some(r => AU.can(r))) return;
    const had = SL.X.data, err = SL.X.err; await SL.load(); useSales();
    if (SALES_PAGES.includes(V.route) && (force || !had || err !== SL.X.err || (V.route === "dashboard" && !busyUi()))) { const y = window.scrollY; render(); window.scrollTo(0, y); }
  };
  const seesAll = () => ["boss", "dev"].includes(me()?.role);
  // shown wherever sales are missing: says what is wrong and how to fix it. No made-up numbers.
  const salesGate = () => {
    const e = SL.X.err || (SL.code() ? "" : "none"), boss = seesAll();
    if (!e) return `<section class="card sg"><div class="sg-h"><span class="ic">${ic("clock")}</span><div><h3>${tn("Mengambil jualan dari Odoo...", "Getting sales from Odoo...")}</h3><p>${tn("Selalunya beberapa saat sahaja.", "Usually just a few seconds.")}</p></div></div></section>`;
    const T = {
      none: [L("Sambung jualan sebenar", "Connect real sales"), boss ? L("Jualan dari POS Odoo dikunci dengan satu kod, supaya orang luar tak boleh tengok. Buat sekali sahaja untuk peranti ini.", "Sales from the Odoo POS are locked with a code, so outsiders can't see them. You do this once on this device.") : L("Minta kod jualan cawangan anda dari bos, kemudian tampal di sini. Sekali sahaja untuk peranti ini.", "Ask the boss for your branch's sales code and paste it here. Once on this device.")],
      code: [L("Kod jualan tak sepadan", "The sales code does not match"), boss ? L("Kod di peranti ini tak sama dengan SALES_KEY dalam Cloudflare. Salin semula kod di bawah ke Cloudflare, atau tampal kod yang betul di sini.", "The code on this device is not the same as SALES_KEY in Cloudflare. Copy the code below to Cloudflare again, or paste the right one here.") : L("Minta kod cawangan yang terbaru dari bos.", "Ask the boss for the latest branch code.")],
      no_key: [L("SALES_KEY belum ada dalam Cloudflare", "SALES_KEY is not in Cloudflare yet"), boss ? L("Kod dah ada di peranti ini. Tinggal simpan dalam Cloudflare ikut langkah di bawah.", "The code is ready on this device. Save it in Cloudflare with the steps below.") : L("Bos belum siap sambung jualan.", "The boss has not finished connecting sales.")],
      net: [L("Tak dapat hubungi worker Odoo", "Can't reach the Odoo worker"), L("Semak internet. Kalau internet okay, worker.js dalam Cloudflare mungkin masih versi lama dan perlu ditampal semula.", "Check the internet. If that's fine, worker.js in Cloudflare may still be the old version and needs to be pasted again.")],
      slow: [L("Terlalu banyak cubaan kod", "Too many code attempts"), L("Tunggu seminit, kemudian cuba lagi.", "Wait a minute, then try again.")],
      odoo: [L("Odoo tak menjawab", "Odoo is not answering"), L("Worker okay tapi Odoo gagal beri angka jualan. Cuba lagi sebentar. Kalau berterusan, semak kunci API Odoo.", "The worker is fine but Odoo did not return sales. Try again shortly. If it goes on, check the Odoo API key.")]
    }[e];
    const steps = boss && SL.code() && ["none", "code", "no_key", "net"].includes(e);
    return `<section class="card sg" translate="no"><div class="sg-h"><span class="ic">${ic(e === "none" ? "lock" : "alert")}</span><div><h3>${esc(T[0])}</h3><p>${esc(T[1])}</p></div></div>
      ${steps ? `<div class="sg-code"><code>${esc(SL.code())}</code><button class="btn sec sm" data-slcopy="${esc(SL.code())}">${ic("file")}${L("Salin kod", "Copy code")}</button></div>
      <ol class="sg-st"><li>${L("Tekan <b>Salin kod</b>.", "Tap <b>Copy code</b>.")}</li>
        <li>${L(`Buka <a href="${CF_LINK}" target="_blank" rel="noopener">worker amber-odoo di Cloudflare</a>, tab <b>Settings</b>, bahagian <b>Variables and Secrets</b>, tekan <b>Add</b>.`, `Open <a href="${CF_LINK}" target="_blank" rel="noopener">the amber-odoo worker in Cloudflare</a>, <b>Settings</b> tab, <b>Variables and Secrets</b>, tap <b>Add</b>.`)}</li>
        <li>${L("Type: <b>Secret</b>. Name: <b>SALES_KEY</b>. Value: tampal kod. Tekan <b>Deploy</b>.", "Type: <b>Secret</b>. Name: <b>SALES_KEY</b>. Value: paste the code. Tap <b>Deploy</b>.")}</li>
        <li>${L("Balik sini dan tekan <b>Semak sambungan</b>.", "Come back here and tap <b>Check connection</b>.")}</li></ol>` : ""}
      ${["none", "code"].includes(e) ? `<div class="sg-in"><input id="slcode" type="password" autocomplete="off" aria-label="${esc(L("Kod jualan", "Sales code"))}" placeholder="${esc(boss ? L("Dah ada kod? Tampal di sini", "Already have a code? Paste it here") : L("Tampal kod cawangan", "Paste the branch code"))}"><button class="btn sec" data-slsave>${L("Sambung", "Connect")}</button></div>` : ""}
      <div class="sg-b">${boss && !SL.code() ? `<button class="btn pri" data-slmake>${ic("key")}${L("Buat kod baru", "Make a new code")}</button>` : ""}${SL.code() ? `<button class="btn pri" data-slcheck>${ic("link")}${L("Semak sambungan", "Check connection")}</button>` : ""}</div></section>`;
  };
  const CF_LINK = "https://dash.cloudflare.com/?to=/:account/workers/services/view/amber-odoo/production/settings";

  const st = (q, it) => q <= 0 ? "crit" : q <= it.alert ? "warn" : "ok";
  const ST = { ok: ["Cukup", "OK", "check"], warn: ["Rendah", "Low", "alert"], crit: ["Habis", "Out", "x"] };
  const chipSt = (s) => `<span class="chip ${s}">${ic(ST[s][2])}${ST[s][0]}</span>`;
  const lowList = (bids = branches().map(b => b.id)) => {
    const out = [];
    bids.forEach(b => D.ITEMS.forEach(it => { const q = S.stock[b][it.code] ?? 0; if (q <= it.alert) out.push({ b, it, q, s: st(q, it) }); }));
    return out.sort((a, b) => (a.q / a.it.alert) - (b.q / b.it.alert));
  };

  // ---------- shell ----------
  const NAV = [
    ["Utama", [["dashboard", "Dashboard", "dash"]]],
    ["Operasi", [["stok", "Stok bahan", "box"], ["kira", "Kira stok", "count"], ["tally", "Semak tally", "check"], ["resepi", "Resepi & kos", "book"], ["order", "Order CoffeeHub", "truck"]]],
    ["Kandungan", [["menu", "Menu & harga", "cup"]]],
    ["Staf", [["syif", "Jadual syif", "cal"], ["mohon", "Permohonan", "file"], ["hadir", "Kehadiran", "clock"], ["gaji", "Jam & gaji", "cash"], ["pasukan", "Senarai staf", "users"], ["umum", "Pengumuman", "bell"]]],
    ["Pelanggan", [["promo", "Promo & kod", "tag"]]],
    ["Cawangan", [["checklist", "Buka & tutup kedai", "clip"], ["tunai", "Tunai harian", "cash"], ["sisa", "Rekod sisa", "trash"], ["maklum", "Maklum balas", "msg"]]],
    ["Laporan", [["ringkasan", "Ringkasan malam", "clock"], ["laporan", "Untung & kos", "trend"]]],
    ["Sistem", [["log", "Log aktiviti", "hist"], ["akses", "Akses & peranan", "shield"], ["tetapan", "Tetapan", "gear"]]]
  ];
  const TITLES = Object.fromEntries(NAV.flatMap(([g, items]) => items.map(([id, t]) => [id, [t, g]])));

  const shell = () => {
    const low = lowList(D.BRANCHES.map(b => b.id)).length;
    $("#nav").innerHTML = `<a class="portal" href="staf.html" target="_blank" rel="noopener">${ic("phone")}<span>Portal staf<small>Untuk telefon staf</small></span>${ic("right")}</a>` + NAV.map(([g, all]) => [g, all.filter(([id]) => AU.can(id))]).filter(([, items]) => items.length).map(([g, items]) => `<div class="ng">${g}</div>` + items.map(([id, t, i, soon]) =>
      `<a class="nl${V.route === id ? " on" : ""}" href="#${id}">${ic(i)}<span>${t}</span>${id === "stok" && low ? `<span class="badge num">${low}</span>` : ""}${id === "umum" && unread() ? `<span class="badge num">${unread()}</span>` : ""}${id === "mohon" && pendingReq() ? `<span class="badge num">${pendingReq()}</span>` : ""}${soon ? `<span class="soon">${soon}</span>` : ""}</a>`).join("")).join("");
    const u = me(); if (u) { const r = AU.ROLE[u.role], b = u.br ? BR[u.br] : null;
      $(".side .me").innerHTML = `<span class="av${u.role === "boss" || u.role === "dev" ? "" : " st"}"${b ? ` style="--c:${b.color}"` : ""} translate="no">${esc(u.name.slice(0, 1).toUpperCase())}</span><div class="mi"><b translate="no">${esc(u.name)}</b><span>${tn(r[0], r[1])} · ${b ? tn(b.name, b.name) : tn("semua cawangan", "all branches")}</span></div><button class="mo" data-logout aria-label="${esc(L("Log keluar", "Sign out"))}" title="${esc(L("Log keluar", "Sign out"))}">${ic("out")}</button>`; }
    const [t, g] = TITLES[V.route] || TITLES.dashboard;
    $("#title").textContent = t; $("#crumb").textContent = g;
    $("#brs").innerHTML = `<button data-br="all" aria-pressed="${V.branch === "all"}">Semua cawangan</button>` + D.BRANCHES.map(b => `<button data-br="${b.id}" aria-pressed="${V.branch === b.id}"><i class="dot" style="--c:${b.color}"></i>${b.name}</button>`).join("");
    $("#brsel").innerHTML = `<option value="all">Semua cawangan</option>` + D.BRANCHES.map(b => `<option value="${b.id}"${V.branch === b.id ? " selected" : ""}>${b.name}</option>`).join("");
    $("#brsel").value = V.branch;
    $("#bellpip").textContent = low; $("#bellpip").hidden = !low;
    $("#tabbar").innerHTML = [["dashboard", "Dashboard", "dash"], ["stok", "Stok", "box"], ["order", "Order", "truck"], ["kira", "Kira", "count"], ["umum", "Berita", "bell"]].filter(([id]) => AU.can(id)).slice(0, 3).map(([id, t, i]) =>
      `<a href="#${id}" class="${V.route === id ? "on" : ""}">${ic(i)}<span>${t}</span>${id === "stok" && low ? `<span class="pip num">${low}</span>` : ""}</a>`).join("") + `<button data-drawer>${ic("menu")}<span>Lagi</span></button>`;
    const rb = $("#ribbon");
    if (!SALES || !["dashboard", "laporan", "ringkasan"].includes(V.route)) { rb.className = "ribbon off"; rb.innerHTML = ""; }
    else { const t = hm(SL.X.data.at); rb.className = V.live ? "ribbon live" : "ribbon"; rb.innerHTML = `<i class="pulse"></i><span>${V.live ? tn(`Jualan sebenar dari POS Odoo, setakat ${t}.`, `Real sales from the Odoo POS, as of ${t}.`) : tn(`Odoo tak dapat dihubungi sekarang. Ini angka terakhir, setakat ${t}.`, `Can't reach Odoo right now. These are the last numbers, as of ${t}.`)}</span>`; }
  };

  // ---------- charts ----------
  const spark = (vals, color = "var(--org)") => {
    const w = 96, h = 36, mx = Math.max(...vals), mn = Math.min(...vals), sp = mx - mn || 1;
    const pts = vals.map((v, i) => [i / (vals.length - 1) * w, h - 4 - (v - mn) / sp * (h - 8)]);
    const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
    const last = pts[pts.length - 1];
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}L${w} ${h}L0 ${h}Z" fill="${color}" opacity=".08"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0]}" cy="${last[1]}" r="3.2" fill="${color}" stroke="#fff" stroke-width="1.5"/></svg>`;
  };
  const niceMax = (v) => { const p = Math.pow(10, Math.floor(Math.log10(v || 1))); for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p; return 10 * p; };

  const lineChart = (el, days) => {
    const bs = branches(), W = el.clientWidth || 800, H = el.querySelector("svg") ? 0 : 0;
    const h = window.innerWidth < 560 ? 220 : 280, pad = { l: 52, r: 96, t: 14, b: 30 };
    if (W < 600) pad.r = 14;
    const n = days, series = bs.map(b => ({ b, v: SALES[b.id].slice(0, -1).slice(-n) }));
    const max = niceMax(Math.max(...series.flatMap(s => s.v.map(x => x.rm))) * 1.05);
    const x = (i) => pad.l + i / (n - 1) * (W - pad.l - pad.r), y = (v) => pad.t + (1 - v / max) * (h - pad.t - pad.b);
    const ticks = [0, .25, .5, .75, 1].map(f => f * max);
    const dates = series[0].v.map(x => x.d);
    const every = n > 14 ? (W < 600 ? 7 : 4) : (W < 600 ? 3 : 2);
    let svg = `<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(L("Jualan harian ikut cawangan", "Daily sales by branch"))}">`;
    svg += ticks.map(t => `<line class="gl" x1="${pad.l}" x2="${W - pad.r}" y1="${y(t)}" y2="${y(t)}"/><text class="ax" x="${pad.l - 10}" y="${y(t) + 4}" text-anchor="end">${t >= 1000 ? (t / 1000).toLocaleString("en-MY", { maximumFractionDigits: 1 }) + "k" : int(t)}</text>`).join("");
    svg += dates.map((d, i) => (n - 1 - i) % every === 0 ? `<text class="ax" x="${x(i)}" y="${h - 8}" text-anchor="middle">${i === n - 1 ? L("Semalam", "Yesterday") : dShort(d)}</text>` : "").join("");
    // lines
    const ends = [];
    series.forEach(({ b, v }) => {
      const d = v.map((p, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p.rm).toFixed(1)).join("");
      if (bs.length === 1) svg += `<path class="ar" d="${d}L${x(n - 1)} ${y(0)}L${x(0)} ${y(0)}Z" fill="${b.color}"/>`;
      svg += `<path class="ln" d="${d}" stroke="${b.color}"/><circle cx="${x(n - 1)}" cy="${y(v[n - 1].rm)}" r="4" fill="${b.color}" stroke="#fff" stroke-width="2"/>`;
      ends.push({ b, y: y(v[n - 1].rm) });
    });
    if (W >= 600) { // direct labels at the line ends, pushed apart so they don't overlap
      ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15;
      ends.forEach(e => { svg += `<text class="end" x="${x(n - 1) + 10}" y="${e.y + 4}" fill="var(--ink2)">${esc(e.b.name)}</text>`; });
    }
    svg += `<line class="xh" x1="0" x2="0" y1="${pad.t}" y2="${h - pad.b}"/>`;
    series.forEach(({ b }) => { svg += `<circle class="mk" r="5" fill="${b.color}" data-b="${b.id}"/>`; });
    svg += `<rect x="${pad.l}" y="0" width="${W - pad.l - pad.r}" height="${h}" fill="transparent" class="hit"/></svg><div class="tip" role="status"></div>`;
    el.innerHTML = svg;
    const s = $("svg", el), tip = $(".tip", el), hit = $(".hit", el), xh = $(".xh", el);
    const show = (cx) => {
      const r = s.getBoundingClientRect(), px = (cx - r.left) * W / r.width;
      const i = Math.max(0, Math.min(n - 1, Math.round((px - pad.l) / (W - pad.l - pad.r) * (n - 1))));
      el.classList.add("hov"); xh.setAttribute("x1", x(i)); xh.setAttribute("x2", x(i));
      let tot = 0;
      tip.innerHTML = `<b>${esc(dLong(dates[i]))}</b>` + series.map(({ b, v }) => { tot += v[i].rm; $(`.mk[data-b="${b.id}"]`, el).setAttribute("cx", x(i)); $(`.mk[data-b="${b.id}"]`, el).setAttribute("cy", y(v[i].rm)); return `<div><span><i class="dot" style="--c:${b.color}"></i>${esc(b.name)}</span><span class="num">${rm(v[i].rm)}</span></div>`; }).join("") + (series.length > 1 ? `<div class="tot"><span>${esc(L("Jumlah", "Total"))}</span><span class="num">${rm(tot)}</span></div>` : "");
      tip.setAttribute("translate", "no");
      const tx = x(i) / W * r.width, tw = tip.offsetWidth;
      tip.style.left = Math.min(Math.max(tx + 14, 0), r.width - tw - 4) + (tx + 14 + tw > r.width ? -(tw + 28) * 0 : 0) + "px";
      if (tx + 14 + tw > r.width) tip.style.left = Math.max(0, tx - tw - 14) + "px";
      tip.style.top = "6px"; tip.classList.add("on");
    };
    hit.addEventListener("pointermove", e => show(e.clientX));
    hit.addEventListener("pointerdown", e => show(e.clientX));
    hit.addEventListener("pointerleave", () => { el.classList.remove("hov"); tip.classList.remove("on"); });
  };

  // ---------- views ----------
  const sum = (arr, k) => arr.reduce((a, x) => a + x[k], 0);
  const periodStats = (p) => {
    const bs = branches(); const cur = { rm: 0, cups: 0, app: 0, appRm: 0 }, prev = { rm: 0, cups: 0, app: 0, appRm: 0 };
    bs.forEach(b => {
      const s = SALES[b.id];
      if (p === 1) { ["rm", "cups", "app", "appRm"].forEach(k => { cur[k] += s.at(-1)[k]; prev[k] += SALES._yNow[b.id][k]; }); }
      else { const c = s.slice(0, -1); c.slice(-p).forEach(x => ["rm", "cups", "app", "appRm"].forEach(k => cur[k] += x[k])); c.slice(-2 * p, -p).forEach(x => ["rm", "cups", "app", "appRm"].forEach(k => prev[k] += x[k])); }
    });
    return { cur, prev };
  };
  const delta = (c, p) => { if (!(p > 0)) return ""; const d = (c - p) / p * 100; const up = d >= 0; return `<span class="delta ${up ? "up" : "dn"}">${ic(up ? "up" : "down")}${Math.abs(d).toFixed(1)}%</span>`; };
  const daily = (k, n = 14) => { const out = Array(n).fill(0); branches().forEach(b => SALES[b.id].slice(0, -1).slice(-n).forEach((x, i) => out[i] += x[k])); return out; };

  const isOpen = (now = D.myNow()) => { const h = now.getUTCHours() + now.getUTCMinutes() / 60, wd = now.getUTCDay(); const close = wd === 0 || wd === 6 ? D.HOURS.closeWeekend : D.HOURS.close; return h >= D.HOURS.open && h < close; };
  const greet = () => { const h = D.myNow().getUTCHours(); return h < 12 ? "Selamat pagi" : h < 14 ? "Selamat tengah hari" : h < 19 ? "Selamat petang" : "Selamat malam"; };

  const drinkImg = (n) => (D.APP_MENU.find(m => m.name === n) || {}).img || (/^(Caramel|Hazelnut|Vanilla) Latte$/.test(n) ? "flavoured-latte" : /^(Caramel|Hazelnut|Vanilla) Chocolate$/.test(n) ? "flavoured-chocolate" : "");
  const vDashboard = () => {
    const now = D.myNow(), open = isOpen(now), p = V.period, on = !!SALES, { cur, prev } = on ? periodStats(p) : {};
    const low = lowList(); const crit = low.filter(x => x.s === "crit").length;
    const prevLbl = p === 1 ? "berbanding semalam, masa yang sama" : `berbanding ${p} hari sebelumnya`;
    const span = (b) => !on ? [] : p === 1 ? [SALES[b.id].at(-1)] : SALES[b.id].slice(0, -1).slice(-p);
    const bs = branches(), tot = Math.max(1, D.BRANCHES.reduce((a, b) => a + sum(span(b), "rm"), 0));
    const orders = ORDERS.filter(o => V.branch === "all" || o.branch === V.branch);
    // top drinks by cups, hot and iced together
    const qs = {}; if (on) bs.forEach(b => Object.entries(SL.X.data.top[p][b.id] || {}).forEach(([n, q]) => { qs[n] = (qs[n] || 0) + q; }));
    const top = Object.entries(qs).map(([name, q]) => ({ name, q, img: drinkImg(name) })).filter(d => d.q > 0).sort((a, b) => b.q - a.q).slice(0, 6);
    // sales of POS that belong to no branch (the Event POS), so the total here can be squared with Odoo
    const ot = on && V.branch === "all" ? SL.X.data.others || [] : [], other = p === 1 ? ot.at(-1) || 0 : ot.slice(0, -1).slice(-p).reduce((a, x) => a + x, 0);
    const topMax = top[0]?.q || 1;
    return `<div class="view">
    <section class="hero">
      <img class="fox" src="../img/logo-mark-w.png" alt="">
      <div style="position:relative">
        <div class="hi">${tn(dLong(now), dLong(now))}</div>
        <h2>${greet()}, <span translate="no">${esc(me()?.role === "dev" ? "Developer" : me()?.name || "Akmal")}</span></h2>
        <p>${open ? "Semua cawangan sedang buka. Ini ringkasan jualan, order app dan stok." : "Kedai belum buka sekarang. Ini ringkasan jualan, order app dan stok anda."}</p>
        <div class="st">${D.BRANCHES.map(b => `<span><i class="${open ? "on" : ""}"></i>${b.name} · ${open ? "Buka" : "Tutup"}</span>`).join("")}<span>${ic("clock")}${tn(open ? (D.myNow().getUTCDay() % 6 === 0 ? "Tutup 12:00 tgh mlm" : "Tutup 11:00 mlm") : "Buka 5:00 ptg", open ? (D.myNow().getUTCDay() % 6 === 0 ? "Closes 12:00 am" : "Closes 11:00 pm") : "Opens 5:00 pm")}</span></div>
      </div>
      <div class="acts">
        <a class="btn t" href="#stok">${ic("plus")}Terima stok</a>
        <a class="btn w" href="#order">${ic("truck")}Order CoffeeHub${low.length ? ` <span class="chip org num">${low.length}</span>` : ""}</a>
      </div>
    </section>

    ${on ? `<div class="toolbar"><h2>Prestasi</h2><div class="grow"></div>
      <div class="seg" role="group" aria-label="Tempoh">${[[1, "Hari ini"], [7, "7 hari"], [30, "30 hari"]].map(([v, t]) => `<button data-period="${v}" aria-pressed="${p === v}">${t}</button>`).join("")}</div>
    </div>
    <div class="kpis">
      <div class="card kpi"><div class="lab"><span class="ic">${ic("chart")}</span>Jualan</div>${spark(daily("rm"))}<div class="val num">${rm(cur.rm)}</div><div class="foot">${delta(cur.rm, prev.rm)}<span>${prevLbl}</span></div></div>
      <div class="card kpi"><div class="lab"><span class="ic">${ic("cup")}</span>Cawan dijual</div>${spark(daily("cups"))}<div class="val num">${int(cur.cups)}</div><div class="foot">${delta(cur.cups, prev.cups)}<span>${prevLbl}</span></div></div>
      <div class="card kpi"><div class="lab"><span class="ic">${ic("phone")}</span>Order app</div>${spark(daily("app"))}<div class="val num">${int(cur.app)}</div><div class="foot">${delta(cur.app, prev.app)}<span class="num">${rm(cur.appRm)}</span></div></div>
      <a href="#stok" class="card kpi${low.length ? " alert" : ""}"><div class="lab"><span class="ic">${ic("alert")}</span>Stok perlu order</div><div class="val num">${low.length}<small style="margin-left:6px">item</small></div><div class="foot">${crit ? `<span class="chip crit">${ic("x")}${crit} habis</span>` : `<span class="chip ok">${ic("check")}Tiada yang habis</span>`}<span class="link">Lihat ${ic("right")}</span></div></a>
    </div>

    ${other ? `<div class="note" style="margin-top:14px">${ic("info")}<span>${tn(`Tidak termasuk ${rm(other)} dari POS Event atau POS lain yang bukan milik tiga cawangan ini.`, `Not included: ${rm(other)} from the Event POS or other POS outside these three branches.`)}</span></div>` : ""}

    <div class="grid2">
      <section class="card">
        <div class="ch"><div><h3>Jualan ikut cawangan</h3><p>${p === 30 ? "30 hari terakhir" : "14 hari terakhir"}, RM sehari, sampai semalam.</p></div><div class="grow"></div>
          <button class="btn ghost sm" data-table>${ic(V.table ? "chart" : "table")}${V.table ? "Carta" : "Jadual"}</button></div>
        <div class="cb" style="padding-bottom:6px">${bs.length > 1 ? `<div class="legend">${bs.map(b => `<span><i style="--c:${b.color}"></i>${b.name}</span>`).join("")}</div>` : ""}</div>
        ${V.table ? salesTable(p === 30 ? 30 : 14) : `<div class="chart" id="chart"></div>`}
      </section>
      <section class="card">
        <div class="ch"><div><h3>Air paling laris</h3><p>${p === 1 ? "Hari ini" : `${p} hari terakhir`}</p></div></div>
        <div class="cb"><div class="drinks">${top.map((d, i) => `<div class="drk"><span class="rp-rk">${i + 1}</span><span class="ph">${d.img ? `<img src="../img/sm/${d.img}.webp" alt="" loading="lazy">` : ic("cup")}</span><div><div class="nm" translate="no">${esc(d.name)}</div><div class="bar"><i style="width:${d.q / topMax * 100}%"></i></div></div><div class="q num">${int(d.q)}<small>cawan</small></div></div>`).join("") || `<div class="empty">${tn("Belum ada jualan dalam tempoh ini", "No sales in this period yet")}</div>`}</div></div>
      </section>
    </div>

    <div class="grid3">${(LOCK() ? branches() : D.BRANCHES).map(b => {
      const sp = span(b), v = { rm: sum(sp, "rm"), cups: sum(sp, "cups"), app: sum(sp, "app") };
      const lw = lowList([b.id]).length, dim = V.branch !== "all" && V.branch !== b.id;
      return `<button class="card branch" style="--c:${b.color};text-align:left;${dim ? "opacity:.5" : ""}" data-br="${b.id}">
        <div class="bh"><div><h4>${b.name}</h4><div class="addr">${esc(b.full)}</div></div><span class="chip ${open ? "ok" : "mute"}">${open ? "Buka" : "Tutup"}</span></div>
        <div class="bv"><b class="num">${rm(v.rm)}</b><span>${p === 1 ? "hari ini" : `${p} hari`}</span></div>
        ${V.branch === "all" ? `<div class="share"><i style="width:${v.rm / tot * 100}%"></i></div>` : `<div class="share"><i style="width:100%"></i></div>`}
        <div class="bf"><span>${ic("cup")}<b class="num">${int(v.cups)}</b> cawan</span><span>${ic("phone")}<b class="num">${int(v.app)}</b> order app</span><span style="color:${lw ? "var(--crit)" : "var(--ok)"}">${ic(lw ? "alert" : "check")}<b class="num">${lw}</b> stok rendah</span></div>
      </button>`; }).join("")}</div>` : salesGate()}

    <div class="grid2">
      ${on ? `<section class="card">
        <div class="ch"><div><h3>Order app terkini</h3><p>Order dari app Amber, terus ke cawangan</p></div></div>
        <div class="cb"><div class="orders">${orders.length ? orders.slice(0, 7).map(o => { const b = BR[o.branch]; const sc = { baru: ["org", "Baru"], buat: ["warn", "Sedang buat"], siap: ["ok", "Siap"] }[o.status] || ["mute", o.status];
          return `<div class="ord"><span class="oa" style="--c:${b.color}">${esc((o.name || "?")[0])}</span><div><div class="on"><span translate="no">${esc(o.name)}</span><em translate="no">${esc(o.id)}</em><span class="chip ${sc[0]}">${sc[1]}</span></div><div class="oi" translate="no">${esc(o.items.map(([q, n]) => `${q}× ${n}`).join(", "))}</div></div><div class="ot"><b class="num">${rm(o.total, 2)}</b><small>${esc(b.name)} · ${tn(ago(o.time), ago(o.time))}</small></div></div>`; }).join("") : `<div class="empty">Tiada order lagi</div>`}</div></div>
      </section>` : ""}
      <section class="card">
        <div class="ch"><div><h3>Stok rendah</h3><p>Sampai paras amaran setiap bahan</p></div><div class="grow"></div><a class="link" href="#order">Buat order ${ic("right")}</a></div>
        <div class="cb"><div class="low">${low.length ? low.slice(0, 6).map(x => `<div class="lw"><div><b>${esc(x.it.name)}</b><small><i class="dot" style="--c:${BR[x.b].color}"></i>${BR[x.b].name} · tinggal <b class="num">${pk(x.q)}</b> ${x.it.unit} · amaran ${pk(x.it.alert)}</small></div>${chipSt(x.s)}</div>`).join("") + (low.length > 6 ? `<a class="link" href="#stok" style="margin-top:4px">+${low.length - 6} lagi ${ic("right")}</a>` : "") : `<div class="empty"><img src="../img/logo-mark-o.png" alt="">Semua stok cukup</div>`}</div></div>
      </section>
    </div></div>`;
  };
  const salesTable = (n) => {
    const bs = branches(), col = (b) => SALES[b.id].slice(0, -1).slice(-n), rows = col(bs[0]).map((x, i) => i).reverse();
    return `<div class="cb" style="max-height:320px;overflow:auto;padding-top:0"><table class="t"><thead><tr><th>Tarikh</th>${bs.map(b => `<th class="r">${b.name}</th>`).join("")}${bs.length > 1 ? `<th class="r">Jumlah</th>` : ""}</tr></thead><tbody>${rows.map(i => { const v = bs.map(b => col(b)[i].rm); const d = col(bs[0])[i].d; return `<tr><td>${tn(dLong(d), dLong(d))}</td>${v.map(x => `<td class="r num">${rm(x)}</td>`).join("")}${bs.length > 1 ? `<td class="r num"><b>${rm(v.reduce((a, c) => a + c, 0))}</b></td>` : ""}</tr>`; }).join("")}</tbody></table></div>`;
  };

  // ----- stock -----
  const vStock = () => {
    if (V.branch === "all") return vStockAll();
    const b = BR[V.branch], stock = S.stock[b.id];
    const counts = { all: D.ITEMS.length, ok: 0, warn: 0, crit: 0 };
    D.ITEMS.forEach(it => counts[st(stock[it.code] ?? 0, it)]++);
    const q = V.q.trim().toLowerCase();
    const list = D.ITEMS.filter(it => (V.filter === "all" || st(stock[it.code] ?? 0, it) === V.filter || (V.filter === "low" && st(stock[it.code] ?? 0, it) !== "ok")) && (!q || (it.name + " " + it.en + " " + it.code).toLowerCase().includes(q)));
    const groups = {}; list.forEach(it => (groups[it.group] ||= []).push(it));
    const logs = S.log.filter(l => l.b === b.id).slice(0, 8);
    return `<div class="view">
      <div class="toolbar" style="margin-top:4px"><div><h2 style="display:flex;align-items:center;gap:10px"><i class="dot" style="--c:${b.color};width:12px;height:12px"></i>Stok ${b.name}</h2><p style="color:var(--mute);font-size:13px;margin-top:4px">${esc(b.full)} · kiraan dalam pek / botol / kotak</p></div><div class="grow"></div>
        <button class="btn sec" data-recv="set">${ic("count")}Kira stok</button><button class="btn pri" data-recv="in">${ic("plus")}Terima stok</button></div>
      <div class="sumrow">
        ${[["all", "Semua bahan", "box", "var(--paper2)", "var(--ink2)"], ["ok", "Cukup", "check", "var(--ok-bg)", "var(--ok)"], ["warn", "Rendah", "alert", "var(--warn-bg)", "var(--warn)"], ["crit", "Habis", "x", "var(--crit-bg)", "var(--crit)"]].map(([k, t, i, bg, c]) =>
          `<button class="card sum" data-filter="${k}" aria-pressed="${V.filter === k}"><span class="si" style="background:${bg};color:${c}">${ic(i)}</span><div style="text-align:left"><b class="num">${counts[k]}</b><span>${t}</span></div></button>`).join("")}
      </div>
      <div class="filters"><label class="search">${ic("search")}<input id="q" type="search" placeholder="Cari bahan..." value="${esc(V.q)}" autocomplete="off"></label></div>
      <section class="card stk">
        <div class="srow hd"><span>Bahan</span><span class="mt">Paras stok</span><span>Ada sekarang</span><span class="stc">Status</span><span></span></div>
        ${list.length ? Object.keys(D.GROUPS).filter(g => groups[g]).map(g => `<div class="grp">${D.GROUPS[g]}</div>` + groups[g].map(it => {
          const qv = stock[it.code] ?? 0, s = st(qv, it), max = Math.max(it.full, qv) * 1.08;
          return `<div class="srow"><div class="it"><span class="ini" data-g="${it.tone}">${esc(it.code.split("-").map(w => w[0]).join("").slice(0, 2))}</span><div><b>${esc(it.name)}</b><small>${esc(it.pack)}</small></div></div>
          <div class="mt"><div class="meter ${s}"><i style="width:${Math.min(100, qv / max * 100)}%"></i><span class="tick" style="left:${it.alert / max * 100}%" data-l="${esc(L("amaran", "alert"))} ${pk(it.alert)}"></span></div><div class="mlab"><span>0</span><span>Penuh ${pk(it.full)}</span></div></div>
          <div class="qty"><b class="num">${pk(qv)}</b><small>${it.unit}</small></div><div class="stc">${chipSt(s)}</div>
          <div class="racts"><button class="btn sec sm" data-recv="set" data-code="${it.code}" title="Kira stok">${ic("count")}<span class="sr">Kira stok</span></button><button class="btn sec sm" data-recv="in" data-code="${it.code}">${ic("plus")}Terima</button></div></div>`; }).join("")).join("") : `<div class="empty">Tiada bahan dijumpai</div>`}
      </section>
      <div class="grid2">
        <section class="card"><div class="ch"><div><h3>Rekod stok terkini</h3><p>Stok masuk dan kiraan oleh staf</p></div></div>
          <div class="cb"><div class="log">${logs.length ? logs.map(logRow).join("") : `<div class="empty">Belum ada rekod</div>`}</div></div></section>
        <section class="card"><div class="ch"><div><h3>Cara ia berfungsi</h3></div></div><div class="cb" style="display:flex;flex-direction:column;gap:10px">
          <div class="note">${ic("plus")}<span><b>Terima stok:</b> bila barang sampai, tekan Terima dan masukkan berapa (contoh +10 botol).</span></div>
          <div class="note">${ic("alert")}<span><b>Amaran:</b> setiap bahan ada paras sendiri. Bila stok sampai paras itu, ia masuk senarai order.</span></div>
          <div class="note">${ic("cup")}<span><b>Tolak automatik:</b> bila Odoo disambung, setiap air yang dijual akan tolak bahan ikut resepi.</span></div>
        </div></section>
      </div></div>`;
  };
  const logRow = (l) => { const it = ITEM[l.code]; if (!it) return ""; const k = l.kind;
    return `<div class="lg"><span class="li ${k}">${ic(k === "in" ? "plus" : k === "set" ? "count" : "minus")}</span><div><b>${k === "in" ? `+${pk(l.q)} ${it.unit}` : k === "set" ? `Kira: ${pk(l.q)} ${it.unit}` : `-${pk(l.q)} ${it.unit}`}</b> · ${esc(it.name)}<small><span translate="no">${esc(l.by || "Staf")}</span> · ${BR[l.b].name}${l.note ? ` · <span translate="no">${esc(l.note)}</span>` : ""}</small></div><small>${tn(ago(l.t), ago(l.t))}</small></div>`; };

  const vStockAll = () => {
    const q = V.q.trim().toLowerCase();
    const list = D.ITEMS.filter(it => !q || (it.name + " " + it.en + " " + it.code).toLowerCase().includes(q)).filter(it => V.filter === "all" || D.BRANCHES.some(b => { const s = st(S.stock[b.id][it.code] ?? 0, it); return V.filter === s; }));
    const counts = { all: D.ITEMS.length * 3, ok: 0, warn: 0, crit: 0 };
    D.BRANCHES.forEach(b => D.ITEMS.forEach(it => counts[st(S.stock[b.id][it.code] ?? 0, it)]++));
    return `<div class="view">
      <div class="toolbar" style="margin-top:4px"><div><h2>Stok semua cawangan</h2><p style="color:var(--mute);font-size:13px;margin-top:4px">Tekan satu cawangan untuk terima atau kira stok.</p></div><div class="grow"></div><button class="btn pri" data-recv="in">${ic("plus")}Terima stok</button></div>
      <div class="sumrow">${[["all", "Semua (3 cawangan)", "box", "var(--paper2)", "var(--ink2)"], ["ok", "Cukup", "check", "var(--ok-bg)", "var(--ok)"], ["warn", "Rendah", "alert", "var(--warn-bg)", "var(--warn)"], ["crit", "Habis", "x", "var(--crit-bg)", "var(--crit)"]].map(([k, t, i, bg, c]) =>
        `<button class="card sum" data-filter="${k}" aria-pressed="${V.filter === k}"><span class="si" style="background:${bg};color:${c}">${ic(i)}</span><div style="text-align:left"><b class="num">${counts[k]}</b><span>${t}</span></div></button>`).join("")}</div>
      <div class="filters"><label class="search">${ic("search")}<input id="q" type="search" placeholder="Cari bahan..." value="${esc(V.q)}" autocomplete="off"></label></div>
      <section class="card" style="overflow:auto"><table class="t mx"><thead><tr><th>Bahan</th>${D.BRANCHES.map(b => `<th><button data-br="${b.id}" style="display:inline-flex;align-items:center;gap:7px;font:inherit;letter-spacing:inherit;text-transform:inherit;color:var(--ink2)"><i class="dot" style="--c:${b.color}"></i>${b.name} ${ic("right")}</button></th>`).join("")}</tr></thead>
      <tbody>${list.map(it => `<tr><td><b style="font-weight:700">${esc(it.name)}</b><div style="font-size:12px;color:var(--mute)">${esc(it.pack)} · amaran ${pk(it.alert)} · penuh ${pk(it.full)}</div></td>${D.BRANCHES.map(b => { const qv = S.stock[b.id][it.code] ?? 0, s = st(qv, it), max = Math.max(it.full, qv);
        return `<td style="min-width:150px"><div style="display:flex;align-items:center;gap:10px"><b class="num" style="font:800 16px var(--hf);min-width:30px">${pk(qv)}</b><div class="meter ${s}" style="flex:1;height:7px"><i style="width:${Math.min(100, qv / max * 100)}%"></i></div>${s === "ok" ? "" : chipSt(s)}</div></td>`; }).join("")}</tr>`).join("")}</tbody></table></section></div>`;
  };

  // ----- supplier order -----
  const suggest = () => { const d = {}; D.BRANCHES.forEach(b => { d[b.id] = {}; D.ITEMS.forEach(it => { const q = S.stock[b.id][it.code] ?? 0; if (q <= it.alert) d[b.id][it.code] = Math.max(1, Math.ceil(it.full - q)); }); }); return d; };
  const draft = () => { if (!S.draft) { S.draft = suggest(); save(); } return S.draft; };
  const supplierName = () => CFG.SUPPLIER_NAME || "CoffeeHub";
  const waNum = (s) => { let d = String(s || "").replace(/\D/g, ""); if (!d) return ""; if (d.startsWith("0")) d = "6" + d; if (!d.startsWith("6")) d = "60" + d; return d; };
  const msgText = () => {
    const dr = draft(), now = D.myNow();
    const parts = branches().filter(b => Object.keys(dr[b.id] || {}).length).map(b => `*${b.name}* (${b.full})\n` + Object.entries(dr[b.id]).map(([c, q]) => `• ${ITEM[c].name} (${ITEM[c].pack}): ${pk(q)}`).join("\n"));
    if (!parts.length) return "";
    const n = branches().reduce((a, b) => a + Object.keys(dr[b.id] || {}).length, 0);
    return `Assalamualaikum ${supplierName()},\nIni order stok Amber Coffee, ${dLongBM(now)}:\n\n${parts.join("\n\n")}\n\nJumlah: ${n} item, ${parts.length} cawangan.\nMohon sahkan harga dan tarikh hantar. Terima kasih!\n\nAkmal, Amber Coffee`;
  };
  const vOrder = () => {
    const dr = draft(), bs = branches(), txt = msgText(), num = waNum(S.wa);
    const n = bs.reduce((a, b) => a + Object.keys(dr[b.id] || {}).length, 0);
    return `<div class="view">
      <div class="toolbar" style="margin-top:4px"><div><h2>Order stok ke ${esc(supplierName())}</h2><p style="color:var(--mute);font-size:13px;margin-top:4px">Senarai dibuat sendiri dari stok yang rendah. Ubah kuantiti, kemudian hantar terus ke WhatsApp pembekal.</p></div><div class="grow"></div>
        <button class="btn sec" data-resuggest>${ic("count")}Kira semula cadangan</button></div>
      <div class="ordgrid">
        <div style="display:flex;flex-direction:column;gap:16px">
        ${bs.map(b => { const lines = Object.entries(dr[b.id] || {}); const notIn = D.ITEMS.filter(it => !(it.code in (dr[b.id] || {})));
          return `<section class="card" style="overflow:hidden"><div class="bhead"><i class="dot" style="--c:${b.color};width:11px;height:11px"></i><h4>${b.name}</h4><span class="chip mute num">${lines.length} item</span><div class="grow"></div>${lines.length ? `<button class="btn ghost sm" data-clear="${b.id}">Kosongkan</button>` : ""}</div>
          ${lines.length ? lines.map(([c, q]) => { const it = ITEM[c], have = S.stock[b.id][c] ?? 0, s = st(have, it);
            return `<div class="oline"><div><b style="font-weight:700">${esc(it.name)}</b><div class="why">${chipSt(s)}<span>${esc(it.pack)} · ada <b class="num">${pk(have)}</b> · penuh ${pk(it.full)}</span></div></div>
            <div class="step"><button data-step="-1" data-b="${b.id}" data-c="${c}" aria-label="Kurang">${ic("minus")}</button><input type="number" min="0" step="1" inputmode="decimal" value="${pk(q)}" data-qty data-b="${b.id}" data-c="${c}" aria-label="Kuantiti ${esc(it.name)}"><button data-step="1" data-b="${b.id}" data-c="${c}" aria-label="Tambah">${ic("plus")}</button></div>
            <button class="xbtn" data-del data-b="${b.id}" data-c="${c}" aria-label="Buang">${ic("x")}</button></div>`; }).join("") : `<div class="empty" style="padding:22px">Tiada bahan rendah di cawangan ini.</div>`}
          <div class="addrow"><select data-add="${b.id}" aria-label="Tambah bahan"><option value="">+ Tambah bahan lain...</option>${notIn.map(it => `<option value="${it.code}">${esc(it.name)} (${esc(it.pack)})</option>`).join("")}</select></div></section>`; }).join("")}
        <section class="card"><div class="ch"><div><h3>Order yang sudah dihantar</h3><p>Disimpan dalam peranti ini</p></div></div><div class="cb"><div class="hist">${S.hist.length ? S.hist.slice(0, 6).map(h => `<div class="hs"><div><b>${h.n} item · ${h.br.map(x => BR[x]?.name).join(", ")}</b><small>${tn(ago(h.t), ago(h.t))} · ${esc(supplierName())}</small></div><button class="btn ghost sm" data-resend="${h.t}">${ic("send")}Hantar semula</button></div>`).join("") : `<div class="empty" style="padding:18px">Belum ada order dihantar</div>`}</div></div></section>
        </div>
        <aside>
          <div class="supp"><span class="av" style="background:linear-gradient(135deg,#6E4B3F,#3C2A23)">CH</span><div class="grow"><b translate="no">${esc(supplierName())}</b><small>${num ? `<span translate="no">+${esc(num)}</span>` : "Nombor WhatsApp belum diisi"}</small></div><button class="btn sec sm" data-setwa>${ic("edit")}${num ? "Tukar" : "Isi nombor"}</button></div>
          <div class="phone"><div class="wa-head"><span class="wav">CH</span><div><b translate="no">${esc(supplierName())}</b><small>Pratonton mesej WhatsApp</small></div></div>
            <div class="wa-body">${txt ? `<div class="bubble" translate="no">${esc(txt).replace(/\*(.+?)\*/g, "<b>$1</b>")}<span class="tm">${hm(Date.now())} ✓✓</span></div>` : `<div class="empty" style="color:#8696A0">Senarai kosong</div>`}</div></div>
          <div class="sendbar"><button class="btn wa lg" data-send ${n ? "" : "disabled"}>${ic("send")}Hantar ke WhatsApp ${esc(supplierName())}</button><p>WhatsApp akan buka dengan mesej ini. Tekan Hantar di WhatsApp untuk sahkan.</p></div>
        </aside>
      </div></div>`;
  };

  // ----- sign-in safety (owner 21 Dec): locked accounts, shop device, boss email link -----
  const GU = window.AMBER_GUARD, LG = window.AMBER_LOGIN; V.locks = V.locks || [];
  const isBO = () => me()?.role === "bo";
  // boss: every account; branch owner: only their branch's staff
  const canAdm = (br) => isBoss() || (isBO() && br === me().br);
  const pullLocks = () => (isBoss() || isBO()) && GU.lockedList().then(l => { l = l.map(x => ({ ...x, name: x.name || (x.id === "__boss" ? "Bos / Developer" : HR.H.staff.find(s => s.id === x.id)?.name) })).filter(x => isBoss() || (x.br === me().br && x.id !== "__boss")); const was = JSON.stringify(V.locks); V.locks = l; if (JSON.stringify(l) !== was && (V.route === "tetapan" || l.length || was !== "[]") && !document.querySelector("#sheet.on") && !document.activeElement?.matches?.("input,textarea,select")) { const y = window.scrollY; render(); window.scrollTo(0, y); } });
  const lockBar = () => (isBoss() || isBO()) && V.locks.length && V.route !== "tetapan" ? `<a class="lockbar" href="#tetapan">${ic("lock")}<span>${tn(`${V.locks.length} akaun disekat sebab PIN salah`, `${V.locks.length} account${V.locks.length > 1 ? "s" : ""} locked after wrong PINs`)}</span><b>${tn("Buka", "Unlock")}</b></a>` : "";
  const mmss = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };
  const secCard = () => { const dv = GU.devBr(), on = GU.mailOn(), hs = ((GU.mcfg || {}).h || []).length;
    return `<section class="card sec-c"><div class="ch"><div><h3>${tn("Keselamatan log masuk", "Sign-in safety")}</h3><p>${tn(`${GU.MAXF} PIN salah = akaun disekat 5 minit. Tiada aktiviti 15 minit = log keluar sendiri.`, `${GU.MAXF} wrong PINs = account locked 5 minutes. 15 minutes with no taps = signed out.`)}</p></div></div><div class="cb">
      <div class="sc-b"><h4>${ic("lock")}${tn("Akaun disekat", "Locked accounts")}</h4>${V.locks.length ? `<div class="lk-l">${V.locks.map(x => { const b = D.BRANCHES.find(z => z.id === x.br); return `<div class="lk-r"><span class="lk-n"><b translate="no">${esc(x.name || x.id)}</b><small>${b ? esc(b.name) + " · " : ""}${tn(`tinggal ${mmss(x.until - Date.now())}`, `${mmss(x.until - Date.now())} left`)}</small></span><button class="btn pri sm" data-unlock="${esc(x.id)}">${ic("check")}${tn("Buka sekarang", "Unlock now")}</button></div>`; }).join("")}</div>` : `<p class="sub">${tn("Tiada akaun disekat sekarang.", "No locked accounts right now.")}</p>`}</div>
      <div class="sc-b"><h4>${ic("phone")}${tn("Peranti ini", "This device")}</h4><p class="sub">${tn("Telefon atau tablet kaunter? Pilih cawangan: log masuk dan portal staf di peranti ini hanya tunjuk cawangan itu.", "A counter phone or tablet? Pick its branch: sign-in and the staff portal on this device show only that branch.")}</p>
        <div class="seg dv-seg"><button class="${dv ? "" : "on"}" data-devbr="">${tn("Semua (peranti bos)", "All (boss device)")}</button>${D.BRANCHES.filter(b => isBoss() || b.id === me().br).map(b => `<button class="${dv === b.id ? "on" : ""}" data-devbr="${b.id}"><i class="dot" style="--c:${b.color}"></i>${esc(b.name)}</button>`).join("")}</div></div>
      ${isBoss() ? newPinBlock() : ""}
      ${isBoss() ? ownersBlock() : ""}
      ${isBoss() ? `<div class="sc-b"><h4>${ic("mail")}${tn("Pautan emel untuk bos", "Email link for the boss")} <span class="chip ${on ? "ok" : "mute"}">${on ? tn("Hidup", "On") : tn("Tutup", "Off")}</span></h4>
        ${on ? `<p class="sub">${tn(`Selepas PIN bos/developer, pautan dihantar ke emel bos (${hs} emel didaftar). Peranti yang dah sah diingat 30 hari.`, `After the boss/developer PIN, a link is sent to the boss email (${hs} registered). A confirmed device is remembered for 30 days.`)}</p>
          <div class="row-b"><button class="btn sec sm" data-mailoff>${tn("Tutup", "Turn off")}</button><button class="btn ghost sm" data-forget>${tn("Lupakan peranti ini", "Forget this device")}</button></div>`
        : `<p class="sub">${tn("Lapisan kedua selepas PIN. Perlu Firebase Authentication (Email link) dihidupkan dulu. Ia hanya hidup bila anda buka pautan ujian, jadi takkan terkunci.", "A second step after the PIN. Needs Firebase Authentication (Email link) switched on first. It turns on only after you open the test link, so you can't get locked out.")}</p>
          <div class="fld"><label for="mKey">${tn("Firebase Web API key", "Firebase Web API key")}</label><input id="mKey" autocomplete="off" spellcheck="false" placeholder="AIza..." value="${esc(V.mKey || (GU.mcfg || {}).key || "")}"></div>
          <div class="fld"><label for="mMail">${tn("Emel bos", "Boss email")}</label><input id="mMail" type="email" autocomplete="email" placeholder="nama@gmail.com" value="${esc(V.mMail || "")}"></div>
          <div class="row-b"><button class="btn pri sm" data-mailtest>${ic("mail")}${tn("Hantar pautan ujian", "Send test link")}</button></div>
          <p class="hint">${tn("Buka pautan dalam browser yang sama dengan halaman ini.", "Open the link in the same browser as this page.")}</p>`}</div>` : ""}
    </div></section>`; };
  // move to the new sign-in (30 Dec): make random 6-digit PINs, hand them out, then switch every device over
  const allPeople = () => [{ id: "__admin", name: "Bos (Akmal)", br: "" }, { id: "__dev", name: "Developer", br: "" }, ...HR.H.staff.map(s => ({ id: s.id, name: s.name, br: s.br, role: s.role }))];
  const pinText = (br) => `PIN baru Amber (${BR[br].name})\n` + allPeople().filter(x => x.br === br && V.np[x.id]).map(x => `${x.name}: ${V.np[x.id]}`).join("\n");
  const newPinBlock = () => { const code = SL.code();
    const head = (chip) => `<h4>${ic("key")}${tn("PIN baru dan kunci database", "New PINs and database lock")} ${chip}</h4>`;
    if (LG.on && !V.np) return `<div class="sc-b">${head(`<span class="chip ok">${tn("Hidup", "On")}</span>`)}<p class="sub">${tn("PIN 6 digit disemak dalam server Amber. Staf baru atau lupa PIN? Tekan Tukar PIN di bawah.", "6-digit PINs are checked on Amber's server. New staff or a forgotten PIN? Tap Change PINs below.")}</p></div>`;
    if (!LG.ready) return `<div class="sc-b">${head(`<span class="chip mute">${tn("Belum sedia", "Not ready")}</span>`)}<p class="sub">${tn("Tampal worker.js yang baru dan tambah Secret FB_SECRET dalam Cloudflare dulu, kemudian buka semula halaman ini.", "Paste the new worker.js and add the FB_SECRET secret in Cloudflare first, then open this page again.")}</p></div>`;
    if (!code) return `<div class="sc-b">${head(`<span class="chip mute">${tn("Belum sedia", "Not ready")}</span>`)}<p class="sub">${tn("Perlu kod jualan dulu, sebagai bukti anda bos.", "The sales code is needed first, to prove you are the boss.")} <a href="#dashboard">${tn("Buka Dashboard dan sambung jualan", "Open the Dashboard and connect sales")}</a></p></div>`;
    if (!V.np) return `<div class="sc-b">${head(`<span class="chip mute">${tn("Belum hidup", "Not on yet")}</span>`)}<p class="sub">${tn("Langkah 1: buat PIN 6 digit untuk semua orang. PIN lama masih jalan sampai anda tekan Hidupkan.", "Step 1: make a 6-digit PIN for everyone. The old PINs keep working until you tap Switch on.")}</p><div class="row-b"><button class="btn pri sm" data-npmake ${V.npBusy ? "disabled" : ""}>${ic("key")}${tn("Buat PIN baru untuk semua", "Make new PINs for everyone")}</button></div></div>`;
    return `<div class="sc-b">${head("")}<p class="sub">${tn("Salin sekarang. Senarai ini hilang bila halaman ditutup dan tak boleh dilihat lagi.", "Copy these now. The list disappears when the page closes and can't be shown again.")}</p>
      <div class="lk-l" translate="no">${["__admin", "__dev"].map(id => `<div class="lk-r"><span class="lk-n"><b>${id === "__admin" ? "Bos (Akmal)" : "Developer"}</b></span><b class="num">${esc(V.np[id] || "")}</b></div>`).join("")}</div>
      ${D.BRANCHES.map(b => `<details class="np-d"><summary><i class="dot" style="--c:${b.color}"></i> <b>${esc(b.name)}</b></summary><pre translate="no" style="white-space:pre-wrap;font:inherit;margin:8px 0">${esc(pinText(b.id))}</pre></details>`).join("")}
      <div class="row-b" style="flex-wrap:wrap">${D.BRANCHES.map(b => `<button class="btn sec sm" data-npcopy="${b.id}">${ic("file")}${tn(`Salin ${b.name}`, `Copy ${b.name}`)}</button>`).join("")}</div>
      ${LG.on ? "" : `<p class="sub" style="margin-top:14px">${tn("Langkah 2: bila semua dah dapat PIN, taip PIN bos yang baru dan hidupkan. Semua telefon akan minta PIN baru.", "Step 2: once everyone has their PIN, type the new boss PIN and switch on. Every phone will then ask for the new PIN.")}</p>
      <div class="fld"><label for="npIn">${tn("PIN bos yang baru", "The new boss PIN")}</label><input id="npIn" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="000000"></div>
      <div class="row-b"><button class="btn pri sm" data-npon ${V.npBusy ? "disabled" : ""}>${ic("check")}${tn("Hidupkan PIN baru", "Switch on the new PINs")}</button></div>`}</div>`; };
  // boss picks one owner per branch from that branch's list (they sign in with their own PIN)
  const ownersBlock = () => `<div class="sc-b"><h4>${ic("star")}${tn("Owner cawangan", "Branch owners")}</h4><p class="sub">${tn("Owner cawangan jadi admin untuk cawangan dia: buka akaun disekat, tukar PIN staf, gaji, syif dan stok cawangan itu sahaja. Tak nampak cawangan lain atau laporan untung.", "A branch owner is admin for their own branch: unlock accounts, change staff PINs, pay, shifts and stock for that branch only. They don't see other branches or the profit report.")}</p>
      <div class="ow-l">${D.BRANCHES.map(b => { const cur = (GU.owners[b.id] || "").replace(/^-$/, ""), st = HR.H.staff.filter(x => x.br === b.id).sort((x, y) => x.name.localeCompare(y.name)); return `<label class="ow-r"><span><i class="dot" style="--c:${b.color}"></i>${esc(b.name)}</span><select data-owner="${b.id}"><option value="">${esc(L("Belum ditetapkan", "Not set"))}</option>${st.map(x => `<option value="${x.id}" ${cur === x.id ? "selected" : ""}>${esc(x.name)}${HR.hasPin(x.id) ? "" : esc(L(" (tiada PIN)", " (no PIN)"))}</option>`).join("")}</select></label>`; }).join("")}</div>
      <p class="hint">${tn("Owner tiada dalam senarai? Hantar nama dia, kami tambah.", "Owner not on the list? Send their name and we add them.")}</p></div>`;

  // ----- settings -----
  const vSettings = () => `<div class="view"><div class="toolbar" style="margin-top:4px"><h2>Tetapan</h2></div>${secCard()}
    <div class="grid2" style="margin-top:0">
      <section class="card"><div class="ch"><div><h3>Pembekal</h3><p>Order stok dihantar ke nombor ini</p></div></div><div class="cb" style="display:flex;flex-direction:column;gap:14px">
        <div class="fld"><label for="wa">Nombor WhatsApp ${esc(supplierName())}</label><input id="wa" inputmode="tel" placeholder="contoh 012-345 6789" value="${esc(S.wa)}"><div class="hint">Disimpan dalam peranti ini.</div></div>
        <div class="fld"><label for="who">Nama anda (untuk rekod stok)</label><input id="who" placeholder="contoh Akmal" value="${esc(S.who)}"></div>
        <div><button class="btn pri" data-savesettings>${ic("check")}Simpan</button></div></div></section>
      <section class="card"><div class="ch"><div><h3>Sambungan Odoo</h3><p>${tn("Sumber angka jualan dan order app", "Where sales and app order numbers come from")}</p></div></div><div class="cb" style="display:flex;flex-direction:column;gap:12px">
        ${SALES ? `<div class="note">${ic(V.live ? "check" : "alert")}<span>${V.live ? L("<b>Jualan disambung.</b> Angka datang terus dari POS Odoo.", "<b>Sales connected.</b> Numbers come straight from the Odoo POS.") : L("<b>Odoo tak dapat dihubungi sekarang.</b> Admin akan cuba lagi sendiri.", "<b>Can't reach Odoo right now.</b> Admin will try again by itself.")}</span></div>
        ${seesAll() && SL.X.codes ? `<div class="sg-br" translate="no"><b>${L("Kod jualan untuk cawangan", "Sales codes for branches")}</b><small>${L("Beri kepada owner atau supervisor cawangan. Kod ini nampak jualan cawangan itu sahaja.", "Give it to that branch's owner or supervisor. It shows that branch's sales only.")}</small>${D.BRANCHES.map(b => `<button class="btn sec sm" data-slcopy="${esc(SL.X.codes[b.id])}"><i class="dot" style="--c:${b.color}"></i>${L("Salin kod", "Copy code")} ${esc(b.name)}</button>`).join("")}</div>` : ""}
        <div><button class="btn sec" data-slforget>${ic("x")}${tn("Buang kod jualan dari peranti ini", "Remove the sales code from this device")}</button></div>` : `<div class="note">${ic("link")}<span>${tn("Jualan belum disambung di peranti ini. Buka Dashboard untuk sambung.", "Sales are not connected on this device yet. Open the Dashboard to connect.")} <a href="#dashboard">Dashboard</a></span></div>`}
        <div class="note">${ic("lock")}<span>${L("<b>Log masuk & PIN:</b> semua orang masuk dengan PIN. Hanya bos boleh tukar PIN admin, developer atau staf.", "<b>Sign-in & PINs:</b> everyone signs in with a PIN. Only the boss can change the admin, developer or staff PINs.")}</span></div>
        <div><button class="btn pri" data-pinlist>${ic("key")}${L("Tukar PIN", "Change PINs")}</button></div>
        <div><button class="btn sec" data-reset>${ic("count")}Set semula data contoh</button></div></div></section>
    </div></div>`;

  // ----- coming soon -----
  const SOON = {
    staf: ["users", "Portal staf", "21 Dis", "Staf mohon cuti, hantar MC dan tuntutan, tukar shift. Owner lulus dengan satu tekan.", [["cal", "Cuti", "Mohon cuti, baki cuti dikira sendiri."], ["file", "MC", "Ambil gambar MC terus dari telefon."], ["cash", "Tuntutan", "Resit belanja kecil, owner lulus."], ["swap", "Tukar shift", "Staf tukar shift sesama sendiri, owner sahkan."]]],
    checklist: ["clip", "Buka & tutup kedai", "22 Dis", "Senarai semak harian untuk setiap cawangan, dengan gambar dan masa.", [["check", "Senarai buka kedai", "Mesin, peti sejuk, kebersihan, stok awal."], ["lock", "Senarai tutup kedai", "Cuci mesin, kunci, buang sampah."], ["img", "Bukti gambar", "Staf ambil gambar, owner nampak terus."]]],
    tunai: ["cash", "Tunai harian", "22 Dis", "Kira duit laci setiap malam dan bandingkan dengan jualan POS.", [["cash", "Kira tunai", "Masukkan jumlah duit kertas dan syiling."], ["chart", "Beza dengan POS", "Kurang atau lebih terus nampak."], ["hist", "Sejarah", "Semua kiraan disimpan ikut cawangan."]]],
    sisa: ["trash", "Rekod sisa", "22 Dis", "Rekod air yang dibuang atau bahan rosak, supaya kos sebenar nampak.", [["trash", "Air dibuang", "Pilih air dan sebab (salah buat, tumpah)."], ["leaf", "Bahan rosak", "Susu basi, bahan tamat tempoh: tolak dari stok."], ["chart", "Laporan bulanan", "Kos sisa setiap cawangan."]]],
    laporan: ["chart", "Untung & kos", "19 Dis", "Berapa untung sebenar setiap cawan, setiap cawangan, setiap bulan.", [["cup", "Kos setiap cawan", "Dikira dari resepi dan harga pek setiap bahan."], ["cash", "Untung kasar", "Jualan tolak kos bahan, ikut cawangan dan air."], ["chart", "Bulan ke bulan", "Bandingkan jualan, cawan dan untung dengan bulan lepas."], ["star", "Air paling untung", "Bukan sahaja paling laris, tapi paling banyak untung."]]],
    akses: ["lock", "Akses & peranan", "19 Dis", "Log masuk dengan e-mel dan kod sekali guna. Setiap orang nampak apa yang perlu sahaja.", [["star", "Boss", "Nampak semua: jualan, laporan untung, order pembekal, tetapan."], ["users", "Supervisor", "Urus cawangan sendiri: stok, checklist, lulus syif."], ["cup", "Staf", "Terima stok, checklist, mohon cuti dan MC."], ["x", "Buang akses", "Staf berhenti? Buang e-mel, akses terus tamat."]]],
    maklum: ["msg", "Maklum balas", "22 Dis", "Komen dan rating pelanggan dari app, ikut cawangan.", [["star", "Rating", "Purata bintang setiap cawangan."], ["msg", "Komen", "Baca dan tanda sudah diselesaikan."]]]
  };
  const vSoon = (id) => { const [i, t, d, desc, feats] = SOON[id];
    return `<div class="view"><div class="soonv" style="margin-top:4px"><section class="card soonhero"><img class="fox" src="../img/logo-mark-o.png" alt=""><div class="big">${ic(i)}</div><h2>${t}</h2><p>${desc}</p><div class="when"><span class="chip org">${ic("cal")}Siap ${d}</span></div></section>
      <section class="card"><div class="ch"><div><h3>Apa yang ada</h3></div></div><div class="cb"><div class="feat">${feats.map(([fi, ft, fd]) => `<div class="ft"><span class="fi">${ic(fi)}</span><div><b>${ft}</b><small>${fd}</small></div></div>`).join("")}</div></div></section></div></div>`; };


  // ----- announcements -----
  const staffOf = (brs, aud) => brs.flatMap(b => window.AMBER_HR ? window.AMBER_HR.H.staff.filter(s => s.br === b && (aud !== "sv" || s.role === "sv")).map(s => s.name) : (STAFF[b] || []).slice(0, aud === "sv" ? 1 : 99));
  const unread = () => S.ann.filter(a => staffOf(a.br, a.aud).some(n => !a.reads[n])).length;
  const vAnn = () => {
    const list = [...S.ann].sort((a, b) => (b.pin - a.pin) || (b.t - a.t)).filter(a => V.branch === "all" || a.br.includes(V.branch));
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>Pengumuman staf</h2><p class="sub">Hantar notis ke cawangan. Staf tekan "Dah baca", boss nampak siapa belum.</p></div></div>
    <div class="ordgrid">
      <div style="display:flex;flex-direction:column;gap:16px">${list.length ? list.map(a => { const st = staffOf(a.br, a.aud), rd = st.filter(n => a.reads[n]);
        return `<article class="card ann${a.pin ? " pin" : ""}"><div class="ch"><div style="flex:1;min-width:0">${a.pin || a.aud === "sv" ? `<div class="annchips">${a.pin ? `<span class="chip org">${ic("star")}Disematkan</span>` : ""}${a.aud === "sv" ? `<span class="chip sv">${ic("lock")}Supervisor sahaja</span>` : ""}</div>` : ""}<h3 translate="no">${esc(a.title)}</h3><p>${a.br.map(b => BR[b].name).join(" · ")} · ${tn(ago(a.t), ago(a.t))}</p></div>
          <button class="btn ghost sm" data-pin="${a.id}">${ic("star")}${a.pin ? "Nyahsemat" : "Semat"}</button><button class="xbtn" data-delann="${a.id}" aria-label="Padam">${ic("trash")}</button></div>
          <div class="cb"><p class="annbody" translate="no">${esc(a.body)}</p>
          <div class="reads"><div class="rbar"><i style="width:${st.length ? rd.length / st.length * 100 : 0}%"></i></div><span><b class="num">${rd.length}/${st.length}</b> dah baca</span></div>
          <div class="whog">${a.br.map(bid => { const ns = staffOf([bid], a.aud); if (!ns.length) return ""; const un = ns.filter(n => !a.reads[n]), show = V.annAll?.[a.id] ? ns : un;
            return `<div class="wg"><div class="wgh"><i class="dot" style="--c:${BR[bid].color}"></i><b>${BR[bid].name}</b><span class="num">${ns.length - un.length}/${ns.length}</span>${un.length ? `<small>${un.length} belum baca</small>` : `<small class="okt">${ic("check")}Semua dah baca</small>`}</div>${show.length ? `<div class="who">${show.map(n => `<button class="pp${a.reads[n] ? " ok" : ""}" data-read="${a.id}" data-n="${esc(n)}" title="${a.reads[n] ? esc(L("Dah baca", "Read")) : esc(L("Belum baca", "Not read yet"))}">${a.reads[n] ? ic("check") : ""}<span translate="no">${esc(n)}</span></button>`).join("")}</div>` : ""}</div>`; }).join("")}</div>
          <button class="btn ghost sm" data-annall="${a.id}">${V.annAll?.[a.id] ? "Tunjuk yang belum baca sahaja" : "Tunjuk semua nama"}</button></div></article>`; }).join("") : `<div class="card empty">Tiada pengumuman</div>`}
      </div>
      <aside${me()?.role === "staff" ? " hidden" : ""}><section class="card"><div class="ch"><div><h3>Pengumuman baru</h3><p>Terus nampak di portal staf</p></div></div><div class="cb" style="display:flex;flex-direction:column;gap:14px">
        <div class="fld"><label for="anT">Tajuk</label><input id="anT" placeholder="contoh Mesyuarat Isnin 3 ptg"></div>
        <div class="fld"><label for="anB">Mesej</label><textarea id="anB" placeholder="Tulis notis untuk staf..."></textarea><div class="hint">${tn("Semua telefon staf terus nampak. Jangan tulis perkara sulit (gaji, PIN, IC).", "Shows on every staff phone at once. Don't write anything private (pay, PINs, IC numbers).")}</div></div>
        <div class="fld"><label>Hantar ke</label><div class="checks">${D.BRANCHES.map(b => `<label class="ck"><input type="checkbox" value="${b.id}" data-anbr ${V.branch === "all" || V.branch === b.id ? "checked" : ""}><i class="dot" style="--c:${b.color}"></i>${b.name}</label>`).join("")}</div></div>
        <div class="fld"><label>Siapa boleh baca</label><div class="audseg" role="radiogroup"><label><input type="radio" name="anA" value="all" checked><span>${ic("users")}Semua staf</span></label><label><input type="radio" name="anA" value="sv"><span>${ic("lock")}Supervisor sahaja</span></label></div><small class="hint">Supervisor sahaja: untuk hal duit, disiplin atau perkara sulit.</small></div>
        <label class="ck"><input type="checkbox" id="anP">Sematkan di atas</label>
        <button class="btn pri" data-postann>${ic("send")}Hantar pengumuman</button></div></section></aside>
    </div></div>`;
  };

  // ----- promos & game codes -----
  const CODE_RE = /^MUSANG-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}$/;
  let CHK = null;
  // kad cop musang summary (21 Dec): read /amber/loyalty (keys are hashed phone numbers)
  const loySec = () => {
    if (!V.loyAt || Date.now() - V.loyAt > 60e3) { V.loyAt = Date.now(); OP.loyAll().then(v => { V.loyD = v; if (V.route === "promo") { const y = window.scrollY; render(); window.scrollTo(0, y); } }); }
    const all = Object.values(V.loyD || {}), N = OP.LOY_N, mStart = Date.now() - 30 * 864e5, bs = branches().map(b => b.id);
    const hs = all.flatMap(x => Object.values(x.h || {})).filter(h => bs.includes(h.br));
    const st30 = hs.filter(h => h.t > mStart).reduce((a, h) => a + (+h.a || 0), 0), red30 = hs.filter(h => h.t > mStart && h.x).length;
    const ready = all.filter(x => (x.s || 0) - N * (x.r || 0) >= N).length;
    return `<div class="kpis tk" style="margin-bottom:16px">
      <div class="card kpi"><span class="kl">${L("Ahli kad cop", "Stamp card members")}</span><b class="num">${all.length}</b><small>${L("ikut nombor telefon", "by phone number")}</small></div>
      <div class="card kpi"><span class="kl">${L("Cop diberi", "Stamps given")}</span><b class="num">${int(st30)}</b><small>${L("30 hari", "30 days")}</small></div>
      <div class="card kpi"><span class="kl">${L("Air percuma ditebus", "Free drinks redeemed")}</span><b class="num">${red30}</b><small>${L("30 hari", "30 days")}</small></div>
      <div class="card kpi"><span class="kl">${L("Sedia ditebus", "Ready to redeem")}</span><b class="num">${ready}</b><small>${tn(`pelanggan ada ${N} cop`, `customers with ${N} stamps`)}</small></div></div>
    <div class="note" style="margin-bottom:16px">${ic("star")}<span>${tn(`<b>Kad cop:</b> setiap cawan dibayar = 1 cop, ${N} cop = 1 air percuma (air paling murah dalam order).`, `<b>Stamp card:</b> every paid cup = 1 stamp, ${N} stamps = 1 free drink (the cheapest in the order).`)}</span></div>`;
  };
  // promo (owner 21 Dec): game removed, one promo = buy N free 1 on the phone stamp card. Edited here, read live by the app and staff portal.
  const vPromo = () => { const P = OP.promo(), boss = ["boss", "dev"].includes(me()?.role), d = (V.pdDirty && V.pd) || (V.pd = { ...P }), n = Math.max(1, Math.min(20, +d.n || 3));
    const dirty = ["on", "n", "title", "text"].some(k => String(d[k]) !== String(P[k]));
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>${L("Promo", "Promo")}</h2><p class="sub">${L("Promo beli & percuma dalam app. Tukar di sini, app dan portal staf terus ikut.", "The buy & get free promo in the app. Change it here and the app and staff portal follow at once.")}</p></div><div class="grow"></div>${opsLive()}</div>
    <div class="note" style="margin-bottom:16px">${ic("star")}<span>${L(`<b>Cara kira (23 Dis):</b> dalam satu order, setiap air ke-${Math.max(1, Math.min(20, +P.n || 3)) + 1} percuma (air paling murah). App kira sendiri dan order WhatsApp tunjuk air percuma. Kad cop ditutup.`, `<b>How it works (23 Dec):</b> in one order, every drink no. ${Math.max(1, Math.min(20, +P.n || 3)) + 1} is free (the cheapest). The app works it out and the WhatsApp order shows the free drink. The stamp card is off.`)}</span></div>
    <div class="grid2" style="margin-top:0">
      <section class="card pe"><div class="ch"><div><h3>${L("Tetapan promo", "Promo settings")}</h3><p>${boss ? L("Hanya bos boleh ubah.", "Only the boss can change this.") : L("Hanya bos boleh ubah. Anda boleh lihat sahaja.", "Only the boss can change this. You can view it.")}</p></div><div class="grow"></div>
        <button class="tog" role="switch" aria-checked="${!!d.on}" data-pon ${boss ? "" : "disabled"} aria-label="${esc(L("Hidupkan promo", "Turn promo on"))}"><i></i></button></div>
        <div class="cb">
          <div class="fld"><label>${L("Berapa cawan dibayar untuk 1 percuma", "Paid cups for 1 free")}</label><div class="pe-n"><div class="step"><button data-pn="-1" ${boss ? "" : "disabled"} aria-label="-">−</button><b class="num">${n}</b><button data-pn="1" ${boss ? "" : "disabled"} aria-label="+">+</button></div><span>${tn(`Beli ${n} dalam satu order, air ke-${n + 1} percuma`, `Buy ${n} in one order, drink no. ${n + 1} is free`)}</span></div></div>
          <div class="fld"><label for="pTi">${L("Tajuk dalam app", "Title in the app")}</label><input id="pTi" data-pf="title" maxlength="40" value="${esc(d.title || "")}" ${boss ? "" : "disabled"}></div>
          <div class="fld"><label for="pTx">${L("Penerangan dalam app", "Description in the app")}</label><textarea id="pTx" data-pf="text" rows="2" maxlength="120" ${boss ? "" : "disabled"}>${esc(d.text || "")}</textarea></div>
          ${boss ? `<div class="pe-a"><button class="btn pri" data-psave ${dirty ? "" : "disabled"}>${ic("check")}${L("Simpan & terbit", "Save & publish")}</button>${dirty ? `<button class="btn sec" data-preset>${L("Batal", "Undo")}</button>` : `<small class="mute">${L("Tiada perubahan", "No changes")}</small>`}</div>` : ""}
        </div></section>
      <section class="card pe-pv"><div class="ch"><div><h3>${L("Pratonton dalam app", "Preview in the app")}</h3><p>${d.on ? L("Kad promo di halaman utama app", "Promo card on the app home screen") : L("Promo ditutup: kad ini tak keluar dan tiada air percuma dalam app", "Promo off: this card doesn't show and no free drinks in the app")}</p></div></div>
        <div class="cb"><div class="pe-card${d.on ? "" : " off"}"><span class="pe-free">PERCUMA</span><b translate="no">${esc(d.title || "")}</b><p translate="no">${esc(d.text || "")}</p><div class="pe-bar">${Array.from({ length: n }, () => `<i></i>`).join("")}<i class="g">FREE</i></div></div>
        <p class="sub" style="margin-top:12px">${L("Tulis penerangan ikut cara kira dalam satu order, contoh: Beli 3 air dalam satu order, air ke-4 kami belanja.", "Describe the per-order rule, e.g. Buy 3 drinks in one order, the 4th is on us.")}</p></div></section>
    </div></div>`; };
  const openPromo = () => {
    $("#sheet").innerHTML = `<div class="sh"><h3>Promo baru</h3><button class="ibtn" data-close aria-label="Tutup">${ic("x")}</button></div>
      <div class="sb"><div class="fld"><label for="pN">Nama promo</label><input id="pN" placeholder="contoh Diskaun Minggu Peperiksaan"></div>
      <div class="fld"><label for="pC">Kod (pilihan)</label><input id="pC" placeholder="contoh EXAM10" autocapitalize="characters"></div>
      <div class="fld"><label for="pK">Jenis</label><select id="pK"><option value="pct">Diskaun %</option><option value="rm">Diskaun RM</option></select></div>
      <div class="fld"><label for="pV">Nilai</label><input id="pV" type="number" inputmode="decimal" min="0" value="10"></div>
      <div class="fld"><label for="pT">Nota untuk staf</label><input id="pT" placeholder="contoh Tunjuk kad matrik"></div>
      <div class="fld"><label>Cawangan</label><div class="checks">${D.BRANCHES.map(b => `<label class="ck"><input type="checkbox" value="${b.id}" data-pbr checked><i class="dot" style="--c:${b.color}"></i>${b.name}</label>`).join("")}</div></div></div>
      <div class="sf"><button class="btn sec" data-close>Batal</button><button class="btn pri" data-savepromo>${ic("check")}Simpan</button></div>`;
    $("#scrim").classList.add("on"); $("#sheet").classList.add("on"); setTimeout(() => $("#pN")?.focus(), 350);
  };

  // ----- nightly summary -----
  const nightText = () => {
    const now = D.myNow(), lines = [];
    let tot = 0, cups = 0, app = 0;
    branches().forEach(b => { const full = SALES[b.id].at(-1); tot += full.rm; cups += full.cups; app += full.app; lines.push(`• ${b.name}: ${rm(full.rm)} (${int(full.cups)} cawan)`); });
    const low = lowList(D.BRANCHES.map(b => b.id)), crit = low.filter(x => x.s === "crit");
    const qs = {}; Object.values(SL.X.data.top[1]).forEach(o => Object.entries(o).forEach(([n, q]) => { qs[n] = (qs[n] || 0) + q; }));
    const topD = Object.entries(qs).sort((a, b) => b[1] - a[1])[0];
    return `🦊 *Ringkasan Amber, ${dLongBM(now)}*\n\n💰 *Jualan: ${rm(tot)}*\n${lines.join("\n")}\n\n☕ ${int(cups)} cawan · 📱 ${int(app)} order app\n${topD ? `🏆 Paling laris: ${topD[0]}\n` : ""}\n` +
      (low.length ? `⚠️ *Stok perlu order: ${low.length} item*${crit.length ? ` (${crit.length} habis)` : ""}\n` + low.slice(0, 5).map(x => `• ${x.it.name}, ${BR[x.b].name}: tinggal ${pk(x.q)} ${x.it.unit}`).join("\n") + (low.length > 5 ? `\n• +${low.length - 5} lagi` : "") : "✅ Semua stok cukup") +
      `\n\nBuka admin: ${location.host}${location.pathname.replace(/[^/]*$/, "")}`;
  };
  const vNight = () => `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>Ringkasan malam</h2><p class="sub">Setiap malam selepas kedai tutup, boss dapat ringkasan ini di telefon.</p></div></div>
    <div class="ordgrid">
      <div style="display:flex;flex-direction:column;gap:16px">
        <section class="card"><div class="ch"><div><h3>Bila dan ke mana</h3></div></div><div class="cb" style="display:flex;flex-direction:column;gap:12px">
          <div class="kv"><span>${ic("clock")}Masa hantar</span><b>${tn("11:45 malam (Sabtu & Ahad 12:15 pagi)", "11:45 pm (Sat & Sun 12:15 am)")}</b></div>
          <div class="kv"><span>${ic("send")}Saluran</span><b>Telegram ${tn("(cadangan, menunggu jawapan)", "(recommended, waiting for your answer)")}</b></div>
          <div class="kv"><span>${ic("users")}Penerima</span><b>Boss${tn(", boleh tambah supervisor", ", supervisors can be added")}</b></div>
          <div class="kv"><span>${ic("link")}Status</span><span class="chip warn">${ic("clock")}Mula bila worker live (18 Dis)</span></div>
        </div></section>
        <section class="card"><div class="ch"><div><h3>Apa yang ada dalam ringkasan</h3></div></div><div class="cb"><div class="feat">
          ${[["cash", "Jualan setiap cawangan", "Jumlah RM dan cawan hari ini."], ["phone", "Order app", "Berapa order masuk dari app."], ["star", "Air paling laris", "Air nombor satu hari ini."], ["alert", "Stok perlu order", "Bahan yang sampai paras amaran, ikut cawangan."], ["clip", "Checklist tutup kedai", "Cawangan mana belum tutup dengan betul (lepas 22 Dis)."]].map(([i, t, d]) => `<div class="ft"><span class="fi">${ic(i)}</span><div><b>${t}</b><small>${d}</small></div></div>`).join("")}
        </div></div></section>
      </div>
      <aside><div class="phone tg"><div class="wa-head"><span class="wav" style="background:linear-gradient(135deg,#E8662F,#A9330B)">🦊</span><div><b>Amber Bot</b><small>Pratonton malam ini </small></div></div>
        <div class="wa-body"><div class="bubble in" translate="no">${SALES ? esc(nightText()).replace(/\*(.+?)\*/g, "<b>$1</b>") : esc(L("Sambung jualan dalam Dashboard dulu.", "Connect sales on the Dashboard first."))}<span class="tm">11:45 ${en() ? "pm" : "mlm"}</span></div></div></div>
        <div class="sendbar"><button class="btn sec" data-copynight>${ic("file")}Salin teks</button></div></aside>
    </div></div>`;

  // ----- activity log -----
  const vLog = () => {
    const kinds = { "": "Semua", stock: "Stok", order: "Order", staf: "Staf", promo: "Promo", ann: "Pengumuman", set: "Tetapan" };
    const f = V.lf || "", list = S.act.filter(a => !f || a.k === f);
    const ico = { stock: "box", order: "truck", staf: "users", promo: "tag", ann: "bell", set: "gear" };
    let last = "";
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>Log aktiviti</h2><p class="sub">Siapa ubah stok, order, promo atau tetapan, dan bila.</p></div><div class="grow"></div>
      <div class="seg" role="group" aria-label="Jenis">${Object.entries(kinds).map(([k, t]) => `<button data-lf="${k}" aria-pressed="${f === k}">${t}</button>`).join("")}</div></div>
      <section class="card"><div class="cb"><div class="tl">${list.length ? list.slice(0, 120).map(a => { const d = dLong(new Date(a.t + 8 * 3600e3)); const head = d !== last ? `<div class="tday">${tn(d, d)}</div>` : ""; last = d;
        return head + `<div class="tli"><span class="ti">${ic(ico[a.k] || "edit")}</span><div><b>${tn(a.bm, a.en)}</b><small><span translate="no">${esc(a.who)}</span> · ${tn(hm(a.t), hm(a.t))}</small></div></div>`; }).join("") : `<div class="empty">Belum ada aktiviti</div>`}</div></div></section>
      <div class="note" style="margin-top:14px">${ic("lock")}<span>Log ini tak boleh dipadam oleh staf. Bila log masuk siap (19 Dis), setiap rekod ikut e-mel orang yang buat.</span></div></div>`;
  };


  // =================== STOCK COUNT, RECIPES, TALLY ===================
  const sBr = () => V.branch === "all" ? (V.sb || "tp") : V.branch;
  const sPick = () => V.branch === "all" ? `<div class="seg" role="group" aria-label="Cawangan">${D.BRANCHES.map(b => `<button data-sb="${b.id}" aria-pressed="${sBr() === b.id}"><i class="dot" style="--c:${b.color}"></i>${b.name}${b.id === "tp" ? `<span class="realtag">Sebenar</span>` : ""}</button>`).join("")}</div>` : "";
  const r2 = (n) => Math.round(n * 100) / 100;
  const isReal = (b) => ["tp", "sa", "pa"].includes(b); // 21 Dec: all three branches have real stock sheets
  const RCODES = () => new Set(Object.values(S.rcp).flatMap(r => r.map(x => x[0])));
  const costCup = (d) => (S.rcp[d] || []).reduce((a, [c, q]) => { const it = ITEM[c]; return a + (it && it.size ? q / it.size * it.cost : 0); }, 0);
  const DPRICE = { "Caramel Latte": 10.9, "Hazelnut Latte": 10.9, "Vanilla Latte": 10.9, "Hazelnut Chocolate": 8.9, "Caramel Chocolate": 8.9, "Vanilla Chocolate": 8.9, "Signature Amber Latte": 11.9, "Mocha": 11.9, "Salted Caramel Macchiato": 11.9, "Spanish Latte": 9.9, "Cappuccino": 8.9, "Cafe Latte": 8.9, "Americano": 5.9, "Honey Matcha Latte": 11.9, "Strawberry Matcha Latte": 11.9, "Matcha Latte": 9.9, "Blackforest Chocolate": 11.9, "Strawberry Chocolate": 11.9, "Signature Chocolate": 7.9, "Australian Chocolate": 6.9, "Strawberry Chocolate Frappe": 12.9, "Double Chocolate Frappe": 11.9, "Mocha Frappe": 12.9, "Matcha Frappe": 11.9, "Hazelnut Choc Frappe": 12.9, "Strawberry Matcha Frappe": 12.9, "Sparkling Honey Yuzu": 6.9, "Sparkling Mango": 6.9, "Sparkling Peach": 6.9, "Sparkling Strawberry Lychee": 6.9, "Sparkling Kiwi": 6.9 };
  const countsOf = (b) => S.counts.filter(c => c.b === b).sort((x, y) => x.t - y.t);
  const soldFor = (b, base, toT) => S.sold[b]?.[base.id] || (isReal(b) ? {} : D.sampleSold(BR[b], base.t, toT));
  const soldIsSample = (b, base) => !S.sold[b]?.[base.id] && !isReal(b);
  const tally = (b, base, nxt) => {
    const toT = nxt ? nxt.t : Date.now(), sold = soldFor(b, base, toT), rc = RCODES();
    const used = {}; Object.entries(sold).forEach(([d, n]) => (S.rcp[d] || []).forEach(([c, q]) => { const it = ITEM[c]; if (it?.size) used[c] = (used[c] || 0) + n * q / it.size; }));
    const recv = {}; S.log.filter(l => l.b === b && l.kind === "in" && l.t > base.t && l.t <= toT).forEach(l => recv[l.code] = (recv[l.code] || 0) + l.q);
    const rows = D.ITEMS.map(it => {
      const c = it.code, b0 = base.q[c] ?? 0, rv = recv[c] || 0, us = used[c] || 0, raw = b0 + rv - us, exp = Math.max(0, Math.floor(raw * 2 + 1e-9) / 2), cnt = nxt ? nxt.q[c] : undefined, has = rc.has(c);
      // expected is rounded with the staff rule (half = 0.5, below half = 0) so both sides count the same way
      const v = cnt == null ? null : cnt - exp;
      const s = cnt == null ? "wait" : !has ? "man" : Math.abs(v) <= 0.5 ? "ok" : v < 0 ? "less" : "more";
      return { it, b0, rv, us, raw, exp, cnt, v, rmv: v == null ? 0 : v * it.cost, s, has };
    });
    return { rows, sold, cups: Object.values(sold).reduce((a, n) => a + (+n || 0), 0), toT };
  };
  const TS = { ok: ["Tally", "Tally", "check", "ok"], less: ["Kurang", "Short", "down", "crit"], more: ["Lebih", "Over", "up", "warn"], man: ["Tiada resepi", "No recipe", "minus", "mute"], wait: ["Belum dikira", "Not counted", "clock", "mute"] };
  const chipT = (s) => `<span class="chip ${TS[s][3]}">${ic(TS[s][2])}${TS[s][0]}</span>`;
  const sgn = (n) => (n > 0 ? "+" : n < 0 ? "−" : "") + pk(Math.abs(n));
  const cDate = (c) => { const d = new Date(c.t + 8 * 3600e3); return `${dShort(d)}, ${hm(c.t)}`; };

  // ----- Kira stok (staff count, blind). Owner's rule: full = 1, half = 0.5, below half = 0 -----
  // x = { n: unopened count, o: { f: opened full, h: opened half, b: opened below half } } (several can be open at once, e.g. milk at 3 stations)
  const kO = (x) => { if (!x.o || typeof x.o === "string") x.o = { f: x.o === "f" ? 1 : 0, h: x.o === "h" ? 1 : 0, b: x.o === "b" ? 1 : 0 }; return x.o; };
  const kVal = (x) => { if (x == null) return null; const o = kO(x), any = o.f + o.h + o.b; if ((x.n === "" || x.n == null) && !any) return null; return (+x.n || 0) + o.f + o.h * 0.5; };
  const vKira = () => {
    const b = sBr(), dr = (S.cdraft[b] ||= {}), list = D.ITEMS.filter(it => V.kam !== false || !it.am);
    const isDone = (it) => kVal(dr[it.code]) != null;
    const done = list.filter(isDone).length, last = countsOf(b).slice(-1)[0];
    const cats = Object.keys(D.GROUPS).filter(g => list.some(it => it.cat === g));
    const staff = window.AMBER_HR ? window.AMBER_HR.H.staff.filter(s => s.br === b).map(s => s.name) : [];
    return `<div class="view kira"><div class="toolbar" style="margin-top:4px"><div><h2>Kira stok ${BR[b].name}</h2><p class="sub">Kira barang yang ada di kedai sekarang.</p></div><div class="grow"></div>${sPick()}</div>
      <div class="kbar card"><div class="kprog"><b class="num">${done}/${list.length}</b><span>item dikira</span><div class="rbar"><i style="width:${list.length ? done / list.length * 100 : 0}%"></i></div></div>
        <div class="krule"><div><b>Cara kira</b><span>Kira yang belum buka dulu. Lepas tu tekan sekali untuk setiap satu yang dah buka (contoh 3 susu dibuka di 3 station = tekan 3 kali):</span></div><ul><li><b>Penuh</b> = 1</li><li><b>Separuh</b> = 0.5</li><li><b>Bawah separuh</b> = 0</li></ul></div>
        <label class="ck"><input type="checkbox" data-kam ${V.kam !== false ? "checked" : ""}>Termasuk barang am (kebersihan, POS)</label>
        <div class="note">${ic("lock")}<span>Kiraan buta: staf tak nampak angka sistem, supaya kiraan jujur. ${last ? `Kiraan lepas: <b>${tn(cDate(last), cDate(last))}</b> oleh <span translate="no">${esc(last.by)}</span>.` : ""}</span></div></div>
      ${cats.map(g => `<section class="card kcat"><div class="kh"><span class="ini" data-g="${D.CATINFO[g].tone}">${esc(D.GROUPS[g].split(/[^A-Za-z]+/).filter(w => /^[A-Z]/.test(w) || w.length > 2).map(w => w[0].toUpperCase()).join("").slice(0, 2))}</span><h3>${esc(D.GROUPS[g])}</h3><small>${list.filter(it => it.cat === g && isDone(it)).length}/${list.filter(it => it.cat === g).length}</small></div>
        ${list.filter(it => it.cat === g).map(it => { const x = dr[it.code] || {}, v = kVal(x); return `<div class="krow${v != null ? " done" : ""}"><div class="kn"><b>${esc(it.name)}</b><small>${esc(it.pack)}${v != null ? ` · jumlah <b class="num">${pk(v)}</b> ${it.unit}` : ""}</small></div>
          <div class="kctl"><div class="kstep"><button class="ibtn" data-kq="${it.code}" data-d="-1" aria-label="Tolak 1">${ic("minus")}</button><input inputmode="numeric" data-kin="${it.code}" value="${x.n ?? ""}" placeholder="?" aria-label="${esc(it.name)}: belum buka"><button class="ibtn" data-kq="${it.code}" data-d="1" aria-label="Tambah 1">${ic("plus")}</button><span class="kl">belum buka</span></div>
          <div class="kopen" role="group" aria-label="Yang dah buka">${[["f", "Penuh"], ["h", "Separuh"], ["b", "Bawah separuh"]].map(([k, t]) => { const c = x.o?.[k] || 0; return `<span class="ko${c ? " on" : ""}"><button data-ko="${it.code}" data-o="${k}" aria-label="Tambah satu yang dah buka: ${t}">${c ? `<b class="num">${c}×</b>` : ic("plus")}${t}</button>${c ? `<button class="kox" data-kox="${it.code}" data-o="${k}" aria-label="Kurang satu ${t}">${ic("minus")}</button>` : ""}</span>`; }).join("")}</div></div></div>`; }).join("")}</section>`).join("")}
      <div class="ksave card"><div class="fld"><label for="kby">Siapa yang kira?</label>${staff.length ? `<select id="kby">${staff.map(n => `<option ${n === V.kby ? "selected" : ""}>${esc(n)}</option>`).join("")}<option ${V.kby === "Akmal" ? "selected" : ""}>Akmal</option></select>` : `<input id="kby" value="${esc(S.who || "")}">`}</div>
        <button class="btn pri big" data-ksave>${ic("check")}Simpan kiraan (${done}/${list.length})</button>
        ${done < list.length ? `<p class="sub">${list.length - done} item belum dikira. Isi 0 kalau habis.</p>` : `<p class="sub">Lepas simpan, sistem terus banding dengan jangkaan ikut resepi.</p>`}</div>
    </div>`;
  };

  // ----- Semak tally -----
  const vTally = () => {
    const b = sBr(), cs = countsOf(b);
    if (!cs.length) return `<div class="view"><div class="toolbar"><div><h2>Semak stok ${BR[b].name}</h2></div><div class="grow"></div>${sPick()}</div><div class="card empty">Belum ada kiraan. <a href="#kira">Kira stok dulu</a>.</div></div>`;
    let ti = V.tTo ?? cs.length - 1; if (ti >= cs.length) ti = cs.length - 1;
    let fi = V.tFrom ?? (ti === cs.length - 1 && cs.length > 1 ? cs.length - 2 : ti); if (fi > ti) fi = ti;
    const base = cs[fi], nxt = ti > fi ? cs[ti] : null, T = tally(b, base, nxt), sample = soldIsSample(b, base);
    const R = T.rows.filter(r => !r.it.am), A = T.rows.filter(r => r.it.am), RR = R.filter(r => r.has);
    const n = (s) => RR.filter(r => r.s === s).length, net = RR.filter(r => r.s === "less" || r.s === "more").reduce((a, r) => a + r.rmv, 0), lossRM = RR.filter(r => r.s === "less").reduce((a, r) => a + r.rmv, 0);
    const row = (r) => `<tr class="t-${r.s}"><td><b>${esc(r.it.name)}</b><small>${esc(r.it.pack)}</small></td><td class="n">${pk(r.b0)}</td><td class="n">${r.rv ? "+" + pk(r.rv) : "–"}</td><td class="n">${r.has ? (r.us ? "−" + pk(r.us) : "0") : "–"}</td><td class="n strong">${pk(r.exp)}${r.has && Math.abs(r.raw - r.exp) > 0.04 ? `<small>(${pk(r.raw)})</small>` : ""}</td><td class="n strong">${r.cnt == null ? "–" : pk(r.cnt)}</td>
      <td class="n ${r.s === "less" ? "neg" : r.s === "more" ? "pos" : ""}">${r.v == null ? "–" : r.has ? sgn(r.v) : `<span class="mute">${r.v <= 0 ? `guna ${pk(Math.abs(r.v))}` : `+${pk(r.v)}`}</span>`}</td><td class="n">${r.v == null || !r.has || r.s === "ok" ? "–" : (r.rmv < 0 ? "−" : "+") + rm(Math.abs(r.rmv), 2)}</td><td>${r.it.am && r.s === "man" ? "" : chipT(r.s)}</td></tr>`;
    const head = `<thead><tr><th>Barang</th><th class="n">Kiraan asas</th><th class="n">+ Terima</th><th class="n">− Guna ikut resepi</th><th class="n">= Jangkaan sistem</th><th class="n">Kiraan staf</th><th class="n">Beza</th><th class="n">Nilai beza</th><th>Status</th></tr></thead>`;
    const opt = (i, sel) => `<option value="${i}" ${i === sel ? "selected" : ""}>${esc(cDate(cs[i]))} · ${esc(cs[i].by)}</option>`;
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>Semak stok ${BR[b].name}</h2><p class="sub">Banding stok ikut sistem (resepi × jualan) dengan kiraan staf.</p></div><div class="grow"></div>${sPick()}</div>
      ${isReal(b) ? "" : `<div class="note" style="margin-bottom:14px">${ic("alert")}<span>Cawangan ini guna data contoh. Stok sebenar setakat ini hanya Tapah.</span></div>`}
      <div class="flow card"><div class="fs"><span>1</span><b>Kiraan asas</b><small>${tn(cDate(base), cDate(base))}</small></div><i>+</i><div class="fs"><span>2</span><b>Stok diterima</b><small>Terima stok</small></div><i>−</i><div class="fs"><span>3</span><b>Guna ikut resepi</b><small><b class="num">${int(T.cups)}</b> air dijual</small></div><i>=</i><div class="fs hi"><span>4</span><b>Jangkaan sistem</b><small>automatik</small></div><i>vs</i><div class="fs hi2"><span>5</span><b>Kiraan staf</b><small>${nxt ? tn(cDate(nxt), cDate(nxt)) : "belum"}</small></div></div>
      <div class="tsel card"><div class="fld"><label for="tF">Dari kiraan</label><select id="tF">${cs.map((c, i) => opt(i, fi)).join("")}</select></div><div class="fld"><label for="tT">Hingga kiraan</label><select id="tT">${cs.map((c, i) => opt(i, ti)).join("")}</select></div>
        <div class="grow"></div><button class="btn sec" data-sold>${ic("cup")}Jualan tempoh ini${sample ? ` <span class="chip mute">contoh</span>` : ""}</button><a class="btn pri" href="#kira">${ic("count")}Kira stok baru</a></div>
      ${nxt ? `<div class="kpis tk">
        <div class="card kpi"><span class="kl">Tally</span><b class="num">${n("ok")}<small>/${RR.length}</small></b><small>bahan ikut resepi</small></div>
        <div class="card kpi"><span class="kl">Kurang dari jangkaan</span><b class="num neg">${n("less")}</b><small>${lossRM ? rm(Math.abs(lossRM), 2) + " hilang / terlebih guna" : "tiada"}</small></div>
        <div class="card kpi"><span class="kl">Lebih dari jangkaan</span><b class="num">${n("more")}</b><small>resepi mungkin terlebih</small></div>
        <div class="card kpi"><span class="kl">Beza bersih</span><b class="num ${net < -0.005 ? "neg" : ""}">${net < 0 ? "−" : ""}${rm(Math.abs(net), 2)}</b><small>bahan yang tak tally, ikut kos/pek</small></div></div>`
      : `<div class="note" style="margin:14px 0">${ic("clock")}<span>Ini jangkaan sistem sekarang sejak kiraan ${tn(cDate(base), cDate(base))}. Minta staf <a href="#kira">kira stok</a> dan sistem terus banding.</span></div>`}
      <section class="card ttab"><div class="ch"><div><h3>Bahan (tolak ikut resepi)</h3><p>Jangkaan dibundar ikut cara kira staf (separuh = 0.5, bawah separuh = 0). Tally = beza 0.5 atau kurang.</p></div></div><div class="tw"><table>${head}<tbody>${Object.keys(D.GROUPS).filter(g => R.some(r => r.it.cat === g)).map(g => `<tr class="tg"><td colspan="9">${esc(D.GROUPS[g])}</td></tr>` + R.filter(r => r.it.cat === g).map(row).join("")).join("")}</tbody></table></div></section>
      <section class="card ttab"><div class="ch"><div><h3>Barang am</h3><p>Tiada resepi, jadi sistem kira berapa diguna: asas + terima − kiraan</p></div></div><div class="tw"><table>${head}<tbody>${A.map(row).join("")}</tbody></table></div></section>
      <div class="grid2"><section class="card"><div class="ch"><div><h3>Kalau tak tally, semak ini</h3></div></div><div class="cb" style="display:flex;flex-direction:column;gap:10px">
        <div class="note">${ic("cup")}<span><b>Jualan betul?</b> Nombor jualan mesti sama dengan laporan POS untuk tempoh yang sama.</span></div>
        <div class="note">${ic("book")}<span><b>Resepi betul?</b> Kalau banyak bahan "Lebih", resepi mungkin letak terlalu banyak. Ubah di <a href="#resepi">Resepi & kos</a>.</span></div>
        <div class="note">${ic("plus")}<span><b>Stok masuk direkod?</b> Barang sampai tapi tak tekan Terima stok akan nampak "Lebih".</span></div>
        <div class="note">${ic("trash")}<span><b>Air dibuang / tumpah?</b> Akan nampak "Kurang". Rekod sisa datang 22 Dis.</span></div></div></section>
        <section class="card"><div class="ch"><div><h3>Sejarah kiraan</h3><p>${cs.length} kiraan</p></div></div><div class="cb"><div class="log">${[...cs].reverse().slice(0, 8).map(c => `<div class="lg"><span class="li set">${ic("count")}</span><div><b>${Object.keys(c.q).length} item</b> · <span translate="no">${esc(c.by)}</span><small>${tn(cDate(c), cDate(c))}${c.src ? ` · ${esc(c.src)}` : ""}</small></div></div>`).join("")}</div></div></section></div>
    </div>`;
  };
  const openSold = () => {
    const b = sBr(), cs = countsOf(b); let ti = V.tTo ?? cs.length - 1; if (ti >= cs.length) ti = cs.length - 1; let fi = V.tFrom ?? (ti === cs.length - 1 && cs.length > 1 ? cs.length - 2 : ti); if (fi > ti) fi = ti;
    const base = cs[fi], toT = ti > fi ? cs[ti].t : Date.now(), sold = soldFor(b, base, toT);
    $("#sheet").innerHTML = `<div class="sh"><h3>Air dijual: ${BR[b].name}</h3><button class="ibtn" data-close aria-label="Tutup">${ic("x")}</button></div>
      <div class="sb"><p class="sub" style="margin-bottom:12px">Dari ${tn(cDate(base), cDate(base))} hingga ${ti > fi ? tn(cDate(cs[ti]), cDate(cs[ti])) : "sekarang"}. Salin dari laporan jualan POS (Odoo: Point of Sale → Laporan → Jualan ikut produk). Bila Odoo disambung, ini diisi sendiri.</p>
      ${Object.entries(D.RCAT).map(([g, ds]) => `<h4 class="mini">${g}</h4>` + ds.map(d => `<div class="srow2"><span translate="no">${esc(d)}</span><input type="number" inputmode="numeric" min="0" data-sold-d="${esc(d)}" value="${sold[d] || ""}" placeholder="0"></div>`).join("")).join("")}</div>
      <div class="sf"><button class="btn sec" data-soldclear>Kosongkan</button><button class="btn pri" data-soldsave="${base.id}">${ic("check")}Simpan jualan</button></div>`;
    $("#scrim").classList.add("on"); $("#sheet").classList.add("on");
  };

  // ----- Resepi & kos -----
  const curRd = () => S.rcp[V.rd] ? V.rd : Object.values(D.RCAT).flat()[0];
  const vResepi = () => {
    const names = Object.values(D.RCAT).flat(), sel = S.rcp[V.rd] ? V.rd : names[0], rc = S.rcp[sel] || [], ok = Object.keys(S.rok || {}).length;
    const ingr = D.ITEMS.filter(it => it.size);
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>Resepi & kos setiap cawan</h2><p class="sub">Sistem guna resepi ini untuk tolak stok bila air dijual.</p></div><div class="grow"></div><span class="chip ${ok === names.length ? "ok" : "warn"}">${ic(ok === names.length ? "check" : "alert")}${L(`${ok}/${names.length} disahkan`, `${ok}/${names.length} confirmed`)}</span></div>
      <div class="note" style="margin-bottom:16px">${ic("book")}<span translate="no">${L(`Resepi kini ikut <b>SOP air (18 Dis)</b>: ${(D.FROM_SOP || []).length} air. <b>Cappuccino</b> dan <b>Hazelnut Choc Frappe</b> belum ada SOP, jadi masih anggaran. Andaian: 1 shot espresso (36 g) = 18 g biji kopi, susu cham = separuh susu pekat + separuh susu cair, sos yang SOP tak tulis jumlah dikira 10 ml (disahkan 18 Dis). Penutup lid, dome dan susu cair belum ada harga, jadi kosnya RM0.`, `Recipes now follow the <b>drink SOPs (18 Dec)</b>: ${(D.FROM_SOP || []).length} drinks. <b>Cappuccino</b> and <b>Hazelnut Choc Frappe</b> have no SOP yet, so they are still estimates. Assumptions: 1 espresso shot (36 g) = 18 g beans, cham milk = half condensed + half evaporated milk, sauces with no amount in the SOP count as 10 ml (confirmed 18 Dec). Flat lids, dome lids and evaporated milk have no price yet, so they cost RM0.`)}</span></div>
      <div class="rgrid"><section class="card rlist">${Object.entries(D.RCAT).map(([g, ds]) => `<div class="grp">${g}</div>` + ds.map(d => { const c = costCup(d), p = DPRICE[d]; return `<button class="rd${d === sel ? " on" : ""}" data-rd="${esc(d)}"><span translate="no">${esc(d)}</span>${(D.FROM_SOP || []).includes(d) ? `<i class="sopt">SOP</i>` : ""}${S.rok?.[d] ? `<i class="okdot" title="Disahkan">${ic("check")}</i>` : ""}<small><b class="num">${rm(c, 2)}</b>${p ? ` · ${Math.round((1 - c / p) * 100)}%` : ""}</small></button>`; }).join("")).join("")}</section>
        <section class="card redit"><div class="ch"><div><h3 translate="no">${esc(sel)}</h3><p>Harga jual ${DPRICE[sel] ? rm(DPRICE[sel], 2) : "–"} · kos bahan <b class="num">${rm(costCup(sel), 2)}</b>${DPRICE[sel] ? ` · untung kasar <b class="num">${rm(DPRICE[sel] - costCup(sel), 2)}</b> (${Math.round((1 - costCup(sel) / DPRICE[sel]) * 100)}%)` : ""}</p></div><div class="grow"></div>
          <button class="btn ${S.rok?.[sel] ? "sec" : "pri"} sm" data-rok="${esc(sel)}">${ic("check")}${S.rok?.[sel] ? "Disahkan" : "Sahkan"}</button></div>
          <div class="cb"><div class="rtab"><div class="rh"><span>Bahan</span><span>Kuantiti</span><span>Kos</span><span></span></div>
          ${rc.map(([c, q], i) => { const it = ITEM[c]; return `<div class="rr"><select data-rc="${i}" aria-label="Bahan">${ingr.map(x => `<option value="${x.code}" ${x.code === c ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>
            <label class="rqty"><input type="number" inputmode="decimal" min="0" step="any" data-rq="${i}" value="${q}"><span>${it?.ru || ""}</span></label><span class="num">${rm(it?.size ? q / it.size * it.cost : 0, 3)}</span><button class="xbtn" data-rdel="${i}" aria-label="Buang">${ic("x")}</button></div>`; }).join("")}
          </div><div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn sec sm" data-radd>${ic("plus")}Tambah bahan</button><div class="grow"></div><button class="btn ghost sm" data-rreset="${esc(sel)}">${ic("count")}${(D.FROM_SOP || []).includes(sel) ? L("Guna resepi SOP", "Use SOP recipe") : L("Guna anggaran asal", "Use original estimate")}</button></div>
          ${(() => { const sd = window.AMBER_SOP?.byName(sel); return sd?.est ? `<div class="note" style="margin-top:12px">${ic("alert")}<span>${esc(sd.est)}</span></div>` : !(D.FROM_SOP || []).includes(sel) ? `<div class="note" style="margin-top:12px">${ic("alert")}<span>${L("Belum ada SOP untuk air ini: kuantiti masih anggaran.", "No SOP for this drink yet: amounts are still estimates.")}</span></div>` : ""; })()}
          <p class="sub" style="margin-top:14px">Kos = kuantiti ÷ isi satu pek × harga pek (dari stock master). Contoh: 18 g kopi = 18 ÷ 1000 × RM60.50 = RM1.09.</p></div></section></div></div>`;
  };

  // =================== STAFF (HR) ===================
  const HR = window.AMBER_HR;
  const hrBr = () => V.branch === "all" ? (V.hb || "sa") : V.branch;
  const SN = (id) => HR.H.staff.find(s => s.id === id) || { name: "?", br: "sa" };
  const slotLbl = (sid, d) => { const sl = HR.SLOTS.find(x => x.id === sid); return `${L(sl.name, sl.en)} ${HR.hhmm(sl.from, en())}–${HR.hhmm(HR.slotEnd(sid, d), en())}`; };
  const dayLbl = (d, short) => `${(en() ? HR.DAYS_EN : short ? HR.DAYS_S : HR.DAYS)[d.getUTCDay()]} ${dShort(d)}`;
  const keyLbl = (k) => { const [br, ds, sid] = k.split("|"), d = HR.fromIso(ds); return `${BR[br].name} · ${dayLbl(d)} · ${slotLbl(sid, d)}`; };
  const WHY2 = { bukan: ["Bukan barista", "Not a barista"], penuh: ["Syif penuh", "Shift full"], fullday: ["Dah ada syif hari ini", "Already on shift that day"], maks: ["Dah 4 syif minggu ini", "Already 4 shifts this week"], senior: ["Syif ini perlu senior", "This shift needs a senior"] };
  const lvB = (s) => s.pos === "sr" ? `<i class="lv lvs" title="Senior">S</i>` : s.pos === "jr" ? `<i class="lv lvj" title="Junior">J</i>` : "";
  const whyLbl = (a, d) => WHY2[a.why] ? L(WHY2[a.why][0], WHY2[a.why][1]) : a.why === "kelas" ? L(`Kelas ${a.c[3]} ${HR.hhmm(a.c[1])}–${HR.hhmm(a.c[2])}`, `Class ${a.c[3]} ${HR.hhmm(a.c[1], 1)}–${HR.hhmm(a.c[2], 1)}`) : a.why === "exam" ? L("Minggu exam", "Exam week") : a.why === "mc" ? "MC" : L("Cuti", "Leave");
  const brPick = () => V.branch === "all" ? `<div class="seg" role="group" aria-label="Cawangan">${D.BRANCHES.map(b => `<button data-hb="${b.id}" aria-pressed="${hrBr() === b.id}"><i class="dot" style="--c:${b.color}"></i>${b.name}</button>`).join("")}</div>` : "";
  const AVC = ["#D64614", "#68463E", "#0B8DB8", "#7F9A1F", "#B77905", "#8C4A9E", "#C2410C", "#2E8A4F"];
  const av = (s, sm) => `<span class="sav${sm ? " sm" : ""}" style="--c:${AVC[D.hash(s.name) % AVC.length]}">${esc(s.name[0])}</span>`;
  const pendingReq = () => HR.H.swaps.filter(w => w.st !== "lulus" && w.st !== "tolak").length + HR.H.leave.filter(l => l.st === "baru").length;
  const shortSlots = (ws, br) => HR.weekDays(ws).flatMap(d => HR.SLOTS.map(sl => HR.key(br, d, sl.id))).filter(k => (HR.H.roster[k] || []).length < HR.needK(k));
  const attChip = (k, id) => { const a = HR.att(k, id); return a.s === "ok" ? `<span class="chip ok">${ic("check")}${tn("Tepat", "On time")}</span>` : a.s === "lewat" ? `<span class="chip warn">${ic("clock")}${tn(`Lewat ${a.m} min`, `${a.m} min late`)}</span>` : a.s === "tiada" ? `<span class="chip crit">${ic("x")}${tn("Tak datang", "No-show")}</span>` : a.s === "tunggu" ? `<span class="chip org">${ic("clock")}${tn("Belum check-in", "Not checked in")}</span>` : `<span class="chip mute">${tn("Akan datang", "Upcoming")}</span>`; };

  const vRoster = () => {
    const H = HR.H, ws = HR.addDays(HR.weekStart(HR.today()), 7 * (V.wo || 0)), days = HR.weekDays(ws), br = hrBr(), tdy = HR.iso(HR.today());
    const short = shortSlots(ws, br), team = H.staff.filter(s => s.br === br);
    const examNow = team.filter(s => HR.inExam(H, s, ws));
    const wlabel = `${dShort(days[0])} – ${dShort(days[6])}`;
    // risk over the next 6 weeks: slots where fewer than NEED staff are free at all
    const risk = [0, 1, 2, 3, 4, 5].map(i => { const w = HR.addDays(HR.weekStart(HR.today()), 7 * i); const r = HR.weekDays(w).flatMap(d => HR.SLOTS.map(sl => team.filter(s => HR.isBarista(s) && HR.avail(H, s, d, sl.id).ok).length - HR.need(br, d, sl.id))).filter(n => n < 0).length; return { w, r, ex: team.filter(s => HR.inExam(H, s, w)) }; });
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>Jadual syif ${BR[br].name}</h2><p class="sub">Staf yang ada kelas, exam atau cuti tak boleh dipilih untuk syif itu.</p></div><div class="grow"></div>${brPick()}</div>
      <div class="wkbar"><div class="wknav"><button class="ibtn" data-wo="-1" aria-label="Minggu lepas">${ic("back")}</button><b>${tn(wlabel, wlabel)}</b><button class="ibtn" data-wo="1" aria-label="Minggu depan">${ic("right")}</button>${V.wo ? `<button class="btn ghost sm" data-wo="0">Minggu ini</button>` : `<span class="chip org">Minggu ini</span>`}</div><div class="grow"></div>
        <button class="btn sec" data-autofill>${ic("users")}Isi automatik</button><button class="btn wa" data-sharer>${ic("send")}Kongsi ke WhatsApp</button></div>
      ${(() => { const pw = HR.pickWeek(), on = HR.pickWindow(), auto = [0, 6].includes(HR.today().getUTCDay()), filled = HR.weekDays(pw).reduce((x, d) => x + HR.SLOTS.reduce((y, sl) => y + Math.min(HR.need(br, d, sl.id), (H.roster[HR.key(br, d, sl.id)] || []).length), 0), 0), tot = HR.weekDays(pw).reduce((x, d) => x + HR.SLOTS.reduce((y, sl) => y + HR.need(br, d, sl.id), 0), 0);
        return `<section class="card pickc${on ? " on" : ""}"><span class="pci">${ic("cal")}</span><div class="pct"><b>${tn("Staf pilih syif sendiri", "Staff pick their own shifts")} ${on ? `<span class="lg-live"><i></i>${tn("DIBUKA", "OPEN")}</span>` : `<span class="chip mute">${tn("Tutup", "Closed")}</span>`}</b><small>${tn(`Setiap Sabtu & Ahad untuk minggu depan, siapa cepat dia dapat. Minggu ${dShort(pw)}: ${filled}/${tot} tempat diisi.`, `Every Saturday & Sunday for the next week, first come first served. Week of ${dShort(pw)}: ${filled}/${tot} places filled.`)}</small></div>
          <div class="pca">${auto ? "" : `<button class="btn ${H.pickOpen ? "sec" : "pri"} sm" data-pickopen>${ic(H.pickOpen ? "lock" : "check")}${H.pickOpen ? tn("Tutup semula", "Close again") : tn("Buka sekarang", "Open now")}</button>`}<button class="btn ghost sm" data-pickclear>${ic("x")}${tn("Kosongkan minggu depan", "Clear next week")}</button><a class="btn sec sm" href="staf.html" target="_blank" rel="noopener">${ic("phone")}${tn("Buka portal staf", "Open staff portal")}</a></div></section>`; })()}
      <div class="sumrow r3">
        <div class="card sum2 ${short.length ? "bad" : "good"}"><span class="si">${ic(short.length ? "alert" : "check")}</span><div><b class="num">${short.length}</b><span>${short.length ? "syif kurang orang" : "Semua syif cukup orang"}</span></div></div>
        <div class="card sum2"><span class="si">${ic("users")}</span><div><b class="num">${team.length}</b><span>staf di cawangan ini</span></div></div>
        <div class="card sum2 ${examNow.length ? "warnb" : ""}"><span class="si">${ic("file")}</span><div><b class="num">${examNow.length}</b><span>${examNow.length ? `minggu exam: ${examNow.map(s => s.name).join(", ")}` : "tiada staf exam minggu ini"}</span></div></div>
      </div>
      <section class="card roster-card"><div class="roster">
        <div class="rh"></div>${days.map(d => `<div class="rh${HR.iso(d) === tdy ? " today" : ""}"><b>${tn(HR.DAYS_S[d.getUTCDay()], HR.DAYS_EN[d.getUTCDay()])}</b><span>${tn(dShort(d), dShort(d))}</span></div>`).join("")}
        ${HR.SLOTS.map(sl => `<div class="rl"><b>${tn(sl.name, sl.en)}</b><span>${tn(`${HR.hhmm(sl.from)} – ${HR.hhmm(HR.slotEnd(sl.id, days[0]))}`, `${HR.hhmm(sl.from, 1)} – ${HR.hhmm(HR.slotEnd(sl.id, days[0]), 1)}`)}</span>${HR.slotEnd(sl.id, days[5]) !== HR.slotEnd(sl.id, days[0]) ? `<span>${tn(`Sab/Ahd hingga ${HR.hhmm(HR.slotEnd(sl.id, days[5]))}`, `Sat/Sun until ${HR.hhmm(HR.slotEnd(sl.id, days[5]), 1)}`)}</span>` : ""}</div>` + days.map(d => { const k = HR.key(br, d, sl.id), ids = H.roster[k] || [], past = HR.iso(d) < tdy, nd = HR.need(br, d, sl.id), sh = ids.length < nd;
          return `<button class="rc${sh ? " short" : ""}${past ? " past" : ""}${HR.iso(d) === tdy ? " today" : ""}" data-cell="${k}">${ids.map(id => { const s = SN(id), a = past || HR.iso(d) === tdy ? HR.att(k, id).s : ""; return `<span class="pc ${a}">${lvB(s)}<span class="pn" translate="no">${esc(s.name)}</span>${a === "ok" ? ic("check") : a === "lewat" ? ic("clock") : a === "tiada" ? ic("x") : ""}</span>`; }).join("")}${sh ? `<span class="need">${ic("plus")}${tn(`Perlu ${nd - ids.length} lagi`, `Need ${nd - ids.length} more`)}</span>` : ""}</button>`; }).join("")).join("")}
        <div class="rl rst"><b>${tn("Slot kosong", "Open places")}</b></div>${days.map(d => { const o = HR.SLOTS.reduce((a, sl) => a + Math.max(0, HR.need(br, d, sl.id) - (H.roster[HR.key(br, d, sl.id)] || []).length), 0); return `<div class="rsc${o ? " bad" : " ok"}">${o ? `<b class="num">${o}</b>` : ic("check")}</div>`; }).join("")}
        <div class="rl rst"><b>Senior / Junior</b></div>${!team.some(x => x.pos === "sr") ? `<div class="rsc" style="grid-column:span 7;justify-content:flex-start;color:var(--mute)">${tn("Senior / junior belum ditetapkan untuk cawangan ini", "Senior / junior not set for this branch yet")}</div>` : days.map(d => { const ids = HR.SLOTS.flatMap(sl => H.roster[HR.key(br, d, sl.id)] || []), sr = ids.filter(id => SN(id).pos === "sr").length, jr = ids.length - sr, need = HR.SLOTS.length, tot = HR.SLOTS.reduce((a, sl) => a + HR.need(br, d, sl.id), 0); return `<div class="rsc sj${sr < need ? " warn" : ""}"><span>S <b class="num">${sr}/${need}</b></span><span>J <b class="num">${jr}/${tot - need}</b></span></div>`; }).join("")}
      </div><div class="rleg"><span><i class="lv lvs">S</i>Senior</span><span><i class="lv lvj">J</i>Junior</span><span><i class="lg1"></i>Tepat masa</span><span><i class="lg2"></i>Lewat</span><span><i class="lg3"></i>Tak datang</span><span><i class="lg4"></i>Kurang orang</span></div></section>
      <div class="grid2">
        <section class="card"><div class="ch"><div><h3>6 minggu akan datang</h3><p>Syif yang berisiko kurang orang sebab kelas, exam atau cuti</p></div></div><div class="cb"><div class="risk">${risk.map(x => `<div class="rk"><div class="rkw"><b>${tn(dShort(x.w), dShort(x.w))}</b><small>${x.ex.length ? `${tn("Exam:", "Exam:")} <span translate="no">${esc(x.ex.map(s => s.name).join(", "))}</span>` : "Tiada exam"}</small></div><div class="rkb"><i style="width:${Math.min(100, x.r / 14 * 100)}%;background:${x.r > 3 ? "var(--crit)" : x.r ? "#E2A21B" : "var(--ok)"}"></i></div><span class="chip ${x.r > 3 ? "crit" : x.r ? "warn" : "ok"} num">${x.r ? `${x.r} syif` : "Selamat"}</span></div>`).join("")}</div>
          <p class="sub" style="margin-top:10px">Staf tanda minggu exam dalam portal. Cari pengganti awal untuk minggu merah.</p></div></section>
        <section class="card"><div class="ch"><div><h3>${tn("Ringkasan mingguan staf", "Weekly staff summary")}</h3><p>${tn(`Maksimum ${HR.MAXW} syif seminggu, tiada fullday`, `Up to ${HR.MAXW} shifts a week, no full days`)}</p></div></div><div class="cb"><div class="hrs">${[["sr", "Senior Barista"], ["jr", "Junior Barista"], ["br", "Barista"], ["x", "Extra"]].map(([g, gl]) => { const ms = team.filter(s => g === "x" ? !HR.isBarista(s) : s.pos === g); return ms.length ? `<div class="hgrp">${gl}<span>${ms.length}</span></div>` + ms.map(s => { const n = HR.shiftsOf(s.id, ws), h = HR.hoursOf(s.id, ws), bar = HR.isBarista(s); return `<div class="hr">${av(s)}<div><b translate="no">${esc(s.name)}</b><small>${tn(HR.POS[s.pos]?.[0] || "", HR.POS[s.pos]?.[1] || "")}</small></div>${bar ? `<div class="hbar"><i style="width:${n / HR.MAXW * 100}%;${n >= HR.MAXW ? "background:var(--ok)" : ""}"></i></div><span class="num"><b>${n}</b>/${HR.MAXW} · ${pk(h)}j</span>` : `<div></div><span class="chip mute">${tn("Bukan barista", "Not a barista")}</span>`}${bar ? (n ? (n >= HR.MAXW ? `<span class="chip ok">${tn("Penuh", "Full")}</span>` : `<span class="chip org">${tn("Boleh tambah", "Can add")}</span>`) : `<span class="chip warn">${tn("Tiada syif", "No shifts")}</span>`) : ""}</div>`; }).join("") : ""; }).join("")}</div></div></section>
      </div></div>`;
  };
  const openCell = (k) => {
    const H = HR.H, [br, ds, sid] = k.split("|"), d = HR.fromIso(ds), ids = H.roster[k] ||= [];
    const team = H.staff.filter(s => s.br === br && HR.isBarista(s)).map(s => ({ s, a: HR.canTake(s, d, sid), on: ids.includes(s.id) })).sort((x, y) => (y.on - x.on) || (y.a.ok - x.a.ok) || ((y.s.pos === "sr") - (x.s.pos === "sr")));
    $("#sheet").innerHTML = `<div class="sh"><div style="flex:1"><h3>${tn(dayLbl(d), dayLbl(d))}</h3><p class="sub">${BR[br].name} · ${tn(slotLbl(sid, d), slotLbl(sid, d))}</p></div><button class="ibtn" data-close aria-label="Tutup">${ic("x")}</button></div>
      <div class="sb"><div class="preview ${ids.length < HR.needK(k) ? "warn" : ""}">${ic(ids.length < HR.needK(k) ? "alert" : "check")}<span><b class="num">${ids.length}/${HR.needK(k)}</b> staf dipilih</span></div>
      <div class="pick">${team.map(({ s, a, on }) => `<button class="pk${on ? " on" : ""}" data-assign="${s.id}" data-k="${k}" ${!a.ok && !on ? "disabled" : ""}>${av(s)}<div><b translate="no">${esc(s.name)} ${lvB(s)}</b><small>${on ? (a.ok ? "Dipilih" : `${tn(whyLbl(a, d), whyLbl(a, d))} (dipilih sebelum ini)`) : a.ok ? `${tn(`${HR.shiftsOf(s.id, HR.weekStart(d))}/${HR.MAXW} syif minggu ini`, `${HR.shiftsOf(s.id, HR.weekStart(d))}/${HR.MAXW} shifts this week`)}` : tn(whyLbl(a, d), whyLbl(a, d))}</small></div><span class="tick">${on ? ic("check") : a.ok ? ic("plus") : ic("lock")}</span></button>`).join("")}</div>
      <p class="sub">${ic("lock")} Kunci = ada kelas (termasuk 30 minit perjalanan), minggu exam, cuti/MC, dah ada syif hari itu, dah ${HR.MAXW} syif minggu ini, atau syif perlukan senior.</p></div>
      <div class="sf"><button class="btn pri" data-close>${ic("check")}Siap</button></div>`;
    $("#scrim").classList.add("on"); $("#sheet").classList.add("on");
  };
  const rosterText = () => {
    const H = HR.H, ws = HR.addDays(HR.weekStart(HR.today()), 7 * (V.wo || 0)), br = hrBr();
    return `*Jadual syif Amber ${BR[br].name}*\n${dShortBM(ws)} – ${dShortBM(HR.addDays(ws, 6))}\n\n` + HR.weekDays(ws).map(d => `*${HR.DAYS[d.getUTCDay()]} ${dShortBM(d)}*\n` + HR.SLOTS.map(sl => { const ids = H.roster[HR.key(br, d, sl.id)] || []; return `${sl.name} (${HR.hhmm(sl.from)}): ${ids.length ? ids.map(id => SN(id).name).join(", ") : "BELUM ADA"}`; }).join("\n")).join("\n\n") + `\n\nNak tukar syif? Minta dalam portal staf, jangan tukar sendiri.`;
  };
  const dShortBM = (d) => `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`;

  // ----- requests: swaps, leave, MC, claims -----
  const LK = { cuti: ["Cuti", "Leave", "cal"], mc: ["MC", "MC", "file"], tuntutan: ["Tuntutan", "Claim", "cash"] };
  const vReq = () => {
    const H = HR.H, inBr = (sid) => V.branch === "all" || SN(sid).br === V.branch;
    const tab = V.rqt || "all", flt = V.rqf || "todo";
    const sw = H.swaps.filter(w => inBr(w.from)).map(w => ({ type: "swap", t: w.t, todo: w.st === "setuju", w }));
    const lv = H.leave.filter(l => inBr(l.sid)).map(l => ({ type: l.kind, t: l.t, todo: l.st === "baru", l }));
    const all = [...sw, ...lv].sort((x, y) => (y.todo - x.todo) || y.t - x.t);
    const cnt = (k) => all.filter(x => (k === "all" || x.type === k || (k === "cuti" && x.type === "mc")) && x.todo).length;
    const list = all.filter(x => (tab === "all" || x.type === tab || (tab === "cuti" && x.type === "mc")) && (flt === "all" || x.todo));
    const stc = (st) => st === "lulus" ? `<span class="chip ok">${ic("check")}Lulus</span>` : st === "tolak" ? `<span class="chip crit">${ic("x")}Ditolak</span>` : st === "setuju" ? `<span class="chip org">${ic("clock")}Tunggu kelulusan</span>` : st === "minta" ? `<span class="chip mute">${ic("clock")}Tunggu kawan setuju</span>` : `<span class="chip org">${ic("clock")}Baru</span>`;
    const dr = (l) => { const x = l.from === l.to ? dShort(HR.fromIso(l.from)) : `${dShort(HR.fromIso(l.from))} – ${dShort(HR.fromIso(l.to))}`; return tn(x, x); };
    const card = (x) => {
      if (x.type === "swap") { const w = x.w, a = SN(w.from), b2 = SN(w.to);
        return `<article class="rq2${x.todo ? " todo" : ""}"><div class="rq2h"><span class="rq2i swap">${ic("swap")}</span><div class="rq2m"><div class="rq2t"><b translate="no">${esc(a.name)}</b><span class="ar">${ic("right")}</span><b translate="no">${esc(b2.name)}</b><span class="ty">Tukar syif</span></div><small>${tn(keyLbl(w.k), keyLbl(w.k))} · ${tn(ago(w.t), ago(w.t))}</small></div><div class="rq2s">${stc(w.st)}</div></div>
          ${w.note ? `<p class="rqn" translate="no">“${esc(w.note)}”</p>` : ""}${w.st === "setuju" ? `<div class="rqa"><button class="btn sec sm" data-swap="${w.id}" data-ok="0">${ic("x")}Tolak</button><button class="btn pri sm" data-swap="${w.id}" data-ok="1">${ic("check")}Lulus</button></div>` : ""}</article>`; }
      const l = x.l, st = SN(l.sid), k = LK[l.kind];
      return `<article class="rq2${x.todo ? " todo" : ""}"><div class="rq2h"><span class="rq2i ${l.kind}">${ic(k[2])}</span><div class="rq2m"><div class="rq2t"><b translate="no">${esc(st.name)}</b><span class="ty">${k[0]}</span>${l.kind === "tuntutan" ? `<b class="num amt">${rm(l.amt, 2)}</b>` : ""}</div><small><i class="dot" style="--c:${BR[st.br].color}"></i>${BR[st.br].name}${l.from ? ` · ${dr(l)}` : ""} · ${tn(ago(l.t), ago(l.t))}</small></div><div class="rq2s">${stc(l.st)}</div></div>
        ${l.note || l.photo ? `<div class="rq2b">${l.note ? `<p class="rqn" translate="no">“${esc(l.note)}”</p>` : ""}${l.photo ? `<span class="photo">${ic("img")}${l.kind === "mc" ? "Gambar surat MC" : "Gambar resit"}</span>` : ""}</div>` : ""}
        ${l.st === "baru" ? `<div class="rqa"><button class="btn sec sm" data-leave="${l.id}" data-ok="0">${ic("x")}Tolak</button><button class="btn pri sm" data-leave="${l.id}" data-ok="1">${ic("check")}Lulus</button></div>` : ""}</article>`;
    };
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>Permohonan staf</h2><p class="sub">Tukar syif, cuti, MC dan tuntutan. Tiada yang berubah sehingga diluluskan.${V.branch === "all" ? " Pilih cawangan di atas untuk tapis." : ""}</p></div></div>
      <div class="rqbar"><div class="seg" role="group" aria-label="Jenis">${[["all", "Semua"], ["swap", "Tukar syif"], ["cuti", "Cuti & MC"], ["tuntutan", "Tuntutan"]].map(([k, t]) => `<button data-rqt="${k}" aria-pressed="${tab === k}">${t}${cnt(k) ? `<span class="badge">${cnt(k)}</span>` : ""}</button>`).join("")}</div><div class="grow"></div>
        <div class="seg" role="group" aria-label="Status">${[["todo", "Perlu tindakan"], ["all", "Semua"]].map(([k, t]) => `<button data-rqf="${k}" aria-pressed="${flt === k}">${t}</button>`).join("")}</div></div>
      <div class="rqlist">${list.length ? list.map(card).join("") : `<div class="card empty">${flt === "todo" ? "Semua dah selesai. Tiada yang perlu tindakan." : "Tiada permohonan"}</div>`}</div></div>`;
  };

  // ----- attendance + QR -----
  const portalURL = (q = "") => new URL("staf.html" + q, location.href).href;
  const qrSvgOf = (text) => { try { const q = window.qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); } catch { return ""; } };
  const vAtt = () => {
    const H = HR.H, br = hrBr(), d = HR.addDays(HR.today(), V.dd || 0), url = portalURL(`?ci=${br}&k=${HR.dayCode(br)}`);
    const ws = HR.weekStart(HR.today()), team = H.staff.filter(s => s.br === br);
    const wk = team.map(s => { let n = 0, late = 0, no = 0; HR.weekDays(ws).forEach(dd => HR.SLOTS.forEach(sl => { const k = HR.key(br, dd, sl.id); if ((H.roster[k] || []).includes(s.id)) { const a = HR.att(k, s.id).s; if (a === "akan" || a === "tunggu") return; n++; if (a === "lewat") late++; if (a === "tiada") no++; } })); return { s, n, late, no }; });
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>Kehadiran ${BR[br].name}</h2><p class="sub">Staf imbas kod QR di kaunter bila sampai. Lewat dan tak datang terus nampak.</p></div><div class="grow"></div>${brPick()}</div>
      <div class="ordgrid">
        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="wkbar" style="margin:0"><div class="wknav"><button class="ibtn" data-dd="-1" aria-label="Semalam">${ic("back")}</button><b>${tn(dayLbl(d), dayLbl(d))}</b><button class="ibtn" data-dd="1" aria-label="Esok">${ic("right")}</button>${V.dd ? `<button class="btn ghost sm" data-dd="0">Hari ini</button>` : `<span class="chip org">Hari ini</span>`}</div></div>
          ${HR.SLOTS.map(sl => { const k = HR.key(br, d, sl.id), ids = H.roster[k] || [];
            return `<section class="card"><div class="ch"><div><h3>${tn(sl.name, sl.en)}</h3><p>${tn(slotLbl(sl.id, d), slotLbl(sl.id, d))}</p></div></div><div class="cb"><div class="attl">${ids.length ? ids.map(id => { const s = SN(id), a = H.att[k]?.[id];
              return `<div class="at">${av(s)}<div><b translate="no">${esc(s.name)}</b><small>${a ? tn(`Masuk ${HR.hhmm(a.in)}${a.out ? ` · keluar ${HR.hhmm(a.out)}` : ""}`, `In ${HR.hhmm(a.in, 1)}${a.out ? ` · out ${HR.hhmm(a.out, 1)}` : ""}`) : "Belum check-in"}</small></div>${attChip(k, id)}</div>`; }).join("") : `<div class="empty" style="padding:14px">Tiada staf dijadualkan</div>`}</div></div></section>`; }).join("")}
          <section class="card"><div class="ch"><div><h3>Minggu ini</h3><p>Rekod kehadiran setiap staf</p></div></div><div class="cb" style="padding-top:6px"><table class="t"><thead><tr><th>Staf</th><th class="r">Syif</th><th class="r">Lewat</th><th class="r">Tak datang</th></tr></thead><tbody>${wk.map(x => `<tr><td><span style="display:inline-flex;align-items:center;gap:10px">${av(x.s, 1)}<b translate="no">${esc(x.s.name)}</b></span></td><td class="r num">${x.n}</td><td class="r num" style="color:${x.late ? "var(--warn)" : ""}">${x.late}</td><td class="r num" style="color:${x.no ? "var(--crit)" : ""}"><b>${x.no}</b></td></tr>`).join("")}</tbody></table></div></section>
        </div>
        <aside><section class="card qrc"><div class="qrh"><img src="../img/logo-mark-o.png" alt=""><div><b>Check-in staf</b><small>${BR[br].name} · ${tn(dShort(HR.today()), dShort(HR.today()))}</small></div></div>
          <div class="qrbox">${qrSvgOf(url)}</div><p>Imbas dengan kamera telefon bila sampai di kaunter.</p><div class="qrcode"><span>Kod hari ini</span><b translate="no">${HR.dayCode(br)}</b></div>
          <div class="sendbar"><button class="btn sec" data-printqr>${ic("file")}Cetak QR</button></div>
          <p class="sub" style="text-align:center">Kod tukar setiap hari, jadi gambar QR semalam tak boleh guna. Paparkan di tablet kaunter atau cetak setiap pagi.</p></section></aside>
      </div></div>`;
  };

  // ----- hours & pay -----
  const vPay = () => {
    const H = HR.H, t = HR.today(), mo = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + (V.mo || 0), 1)), mEnd = new Date(Date.UTC(mo.getUTCFullYear(), mo.getUTCMonth() + 1, 1));
    const rows = H.staff.filter(s => V.branch === "all" || s.br === V.branch).map(s => { let n = 0, h = 0, late = 0, no = 0;
      Object.entries(H.roster).forEach(([k, ids]) => { if (!ids.includes(s.id)) return; const [, ds, sid] = k.split("|"), d = HR.fromIso(ds); if (d < mo || d >= mEnd) return; const a = H.att[k]?.[s.id], st = HR.att(k, s.id).s;
        if (a) { n++; h += Math.max(0, Math.min(a.out || HR.slotEnd(sid, d), HR.slotEnd(sid, d) + 0.5) - Math.max(a.in, HR.SLOTS.find(x => x.id === sid).from)); if (st === "lewat") late++; } else if (st === "tiada") no++; });
      return { s, n, h: Math.round(h * 4) / 4, late, no, pay: Math.round(h * 4) / 4 * (s.rate || 0) }; });
    const tot = rows.reduce((a, r) => a + r.pay, 0), totH = rows.reduce((a, r) => a + r.h, 0);
    const mlbl = `${(en() ? MON_EN : MON)[mo.getUTCMonth()]} ${mo.getUTCFullYear()}`;
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>Jam kerja & gaji</h2><p class="sub">Jam dikira dari check-in dan check-out. Kadar sejam boleh diubah.</p></div><div class="grow"></div>
      <div class="wknav"><button class="ibtn" data-mo="-1" aria-label="Bulan lepas">${ic("back")}</button><b>${tn(mlbl, mlbl)}</b><button class="ibtn" data-mo="1" aria-label="Bulan depan">${ic("right")}</button></div><button class="btn sec" data-csv>${ic("file")}Muat turun CSV</button></div>
      <div class="sumrow r3"><div class="card sum2"><span class="si">${ic("clock")}</span><div><b class="num">${pk(totH)}</b><span>jam bekerja</span></div></div><div class="card sum2"><span class="si">${ic("cash")}</span><div><b class="num">${rm(tot, 2)}</b><span>anggaran gaji</span></div></div><div class="card sum2"><span class="si">${ic("users")}</span><div><b class="num">${rows.filter(r => r.n).length}</b><span>staf bekerja bulan ini</span></div></div></div>
      <section class="card" style="overflow:auto"><table class="t pay"><thead><tr><th>Staf</th><th>Cawangan</th><th class="r">Syif</th><th class="r">Jam</th><th class="r">Lewat</th><th class="r">Tak datang</th><th class="r">RM / jam</th><th class="r">Gaji</th></tr></thead>
        <tbody>${D.BRANCHES.filter(b => rows.some(r => r.s.br === b.id)).map(b => { const rs = rows.filter(r => r.s.br === b.id); return `<tr class="pgh"><td colspan="8"><i class="dot" style="--c:${b.color}"></i>${b.name}<span>${rs.length} staf · ${pk(rs.reduce((a, r) => a + r.h, 0))} jam · <b class="num">${rm(rs.reduce((a, r) => a + r.pay, 0), 2)}</b></span></td></tr>` + rs.map(r => `<tr><td><span style="display:inline-flex;align-items:center;gap:10px">${av(r.s, 1)}<b translate="no">${esc(r.s.name)}</b></span></td><td>${BR[r.s.br].name}</td><td class="r num">${r.n}</td><td class="r num"><b>${pk(r.h)}</b></td><td class="r num">${r.late || "–"}</td><td class="r num" style="color:${r.no ? "var(--crit)" : ""}">${r.no || "–"}</td><td class="r"><input class="rate num" type="number" min="0" step="0.5" value="${r.s.rate}" data-rate="${r.s.id}" aria-label="Kadar sejam"></td><td class="r num"><b>${rm(r.pay, 2)}</b></td></tr>`).join(""); }).join("")}</tbody>
        <tfoot><tr><td colspan="3"><b>Jumlah</b></td><td class="r num"><b>${pk(totH)}</b></td><td colspan="3"></td><td class="r num"><b>${rm(tot, 2)}</b></td></tr></tfoot></table></section>
      <div class="note" style="margin-top:14px">${ic("alert")}<span>Kadar asal RM6.50 sejam (owner, 21 Dis). Boleh tukar untuk setiap staf. Kadar minimum ikut jam ditetapkan kerajaan, semak sebelum bayar.</span></div></div>`;
  };
  const payCsv = () => { const rows = [["Staf", "Cawangan", "Syif", "Jam", "Lewat", "Tak datang", "RM/jam", "Gaji"]]; $$(".pay tbody tr:not(.pgh)").forEach(tr => rows.push([...tr.children].map((td, i) => i === 6 ? td.querySelector("input").value : td.textContent.trim()))); return rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"); };

  // ----- team -----
  // staff portal PIN (owner 18 Dec): only hashes are on the site; the owner keeps the list privately
  const pinBox = (s2) => `<div class="pinb"><span class="pinl">${ic("lock")}PIN</span>${HR.hasPin(s2.id) ? `<span class="chip ok">${ic("check")}${tn("PIN aktif", "PIN set")}</span>` : `<span class="chip mute">${tn("Belum ada PIN", "No PIN yet")}</span>`}</div>`;
  // PIN list + change (owner 21 Dec: only the boss changes PINs, staff cannot change their own)
  const pinRow = (id, name, avHtml, len) => { const sx = HR.H.staff.find(x => x.id === id), boss = String(id).startsWith("__") ? isBoss() : canAdm(sx?.br), ed = V.pinEd === id;
    return `<div class="pinr${ed ? " ed" : ""}">${avHtml}<b translate="no">${esc(name)}</b>${ed ? `<input class="pin-in" id="pinIn" inputmode="numeric" maxlength="${len}" autocomplete="off" placeholder="${"0".repeat(len)}" aria-label="${esc(tn(`PIN baru ${len} digit`, `New ${len}-digit PIN`))}" data-plen="${len}"><button class="btn pri sm" data-pinsave="${id}">${ic("check")}${tn("Simpan", "Save")}</button><button class="ibtn sm" data-pinx aria-label="${esc(L("Batal", "Cancel"))}">${ic("x")}</button>`
      : `${HR.hasPin(id) ? `<span class="chip ok">${ic("check")}${tn("PIN aktif", "PIN set")}</span>` : `<span class="chip mute">${tn("Tanpa PIN", "No PIN")}</span>`}${boss ? `<button class="btn sec sm" data-pined="${id}">${ic("key")}${HR.hasPin(id) ? tn("Tukar", "Change") : tn("Buat PIN", "Set PIN")}</button>` : ""}`}</div>`; };
  const pinSheet = () => { const H = HR.H, brs = D.BRANCHES.filter(b => V.branch === "all" || b.id === V.branch), boss = isBoss() || isBO();
    const ava = (t) => `<span class="av" style="--c:#1b120d">${t}</span>`;
    $("#sheet").innerHTML = `<div class="sh"><div style="flex:1"><h3>${tn("PIN portal staf", "Staff portal PINs")}</h3><p class="sub">${boss ? tn("Hanya bos boleh tukar PIN. PIN baru terus berfungsi di semua telefon. Nombor PIN tidak dipaparkan di sini; simpan senarai sendiri.", "Only the boss can change PINs. A new PIN works on every phone straight away. PINs are never shown here, so keep your own list.") : tn("Hanya bos boleh tukar PIN. Minta bos jika PIN perlu ditukar.", "Only the boss can change PINs. Ask the boss if a PIN needs changing.")}</p></div><button class="ibtn" data-close aria-label="Tutup">${ic("x")}</button></div>
      <div class="sb">${isBoss() ? `<div class="pgrp"><i class="dot" style="--c:#1b120d"></i>Admin & developer<span>${tn("6 digit", "6 digits")}</span></div><div class="pinl2">${pinRow("__admin", "Admin (bos)", ava("A"), 6)}${pinRow("__dev", "Developer", ava("D"), 6)}</div>` : ""}
      ${brs.map(b => { const st = H.staff.filter(x => x.br === b.id).sort((x, y) => x.name.localeCompare(y.name)), n = st.filter(x => HR.hasPin(x.id)).length; return `<div class="pgrp"><i class="dot" style="--c:${b.color}"></i>${b.name}<span>${n}/${st.length}</span></div><div class="pinl2">${st.map(x => pinRow(x.id, x.name, av(x, 1), LG.on ? 6 : 4)).join("")}</div>`; }).join("")}</div>
      <div class="sf"><button class="btn pri" data-close>${ic("check")}${tn("Siap", "Done")}</button></div>`;
    $("#scrim").classList.add("on"); $("#sheet").classList.add("on"); const pi = $("#pinIn"); if (pi) { pi.focus(); pi.scrollIntoView({ block: "center" }); } };
  const pinSave = async (id) => { const pi = $("#pinIn"), len = +pi.dataset.plen, v = pi.value.trim();
    if (!new RegExp(`^\\d{${len}}$`).test(v)) { toast(L(`PIN mesti ${len} digit nombor`, `PIN must be ${len} digits`), "alert"); pi.focus(); return; }
    const res = await HR.setPin(id, v), ok = res === true, nm = id === "__admin" ? "Admin" : id === "__dev" ? "Developer" : (HR.H.staff.find(x => x.id === id)?.name || id);
    if (LG.on && !ok) { toast(L(...LG.why(res)), "alert"); return; }
    act(`Tukar PIN ${nm}`, `Changed PIN for ${nm}`, "set"); save(); V.pinEd = null; pinSheet();
    toast(ok ? L(`PIN ${nm} ditukar`, `${nm}'s PIN changed`) : L("Disimpan dalam peranti ini sahaja. Semak internet dan cuba lagi.", "Saved on this device only. Check the internet and try again."), ok ? "check" : "alert"); };
  const vTeam = () => {
    const H = HR.H, ws = HR.weekStart(HR.today()), q = (V.tq || "").trim().toLowerCase();
    const brs = D.BRANCHES.filter(b => V.branch === "all" || b.id === V.branch);
    const tt = (s2) => { const blocks = H.tt[s2.id] || [];
      return `<div class="tt">${[1, 2, 3, 4, 5, 6, 0].map(wd => `<div class="ttr"><span>${tn(HR.DAYS_S[wd], HR.DAYS_EN[wd])}</span><div class="ttl">${blocks.filter(b => b[0] === wd).map(b => `<i class="cls" style="left:${(b[1] - 8) / 15 * 100}%;width:${(b[2] - b[1]) / 15 * 100}%" title="${esc(b[3])}"></i>`).join("")}${HR.SLOTS.map(sl => { const d = HR.addDays(ws, (wd + 6) % 7); return (H.roster[HR.key(s2.br, d, sl.id)] || []).includes(s2.id) ? `<i class="shf" style="left:${(sl.from - 8) / 15 * 100}%;width:${(HR.slotEnd(sl.id, d) - sl.from) / 15 * 100}%"></i>` : ""; }).join("")}</div></div>`).join("")}
        <div class="ttx"><span></span><div><span>8${tn("pg", "am")}</span><span>12</span><span>4${tn("ptg", "pm")}</span><span>8${tn("mlm", "pm")}</span><span>11</span></div></div></div>
        <div class="tmf"><span class="lgd"><i class="cls"></i>Kelas</span><span class="lgd"><i class="shf"></i>Syif minggu ini</span></div>`; };
    const row = (s2) => { const ex = (H.exam[s2.id] || []).slice().sort(), open = V.tmo === s2.id, h = HR.hoursOf(s2.id, ws), nc = (H.tt[s2.id] || []).length;
      return `<div class="tr2${open ? " open" : ""}"><button class="tr2h" data-tmo="${s2.id}" aria-expanded="${open}">${av(s2)}<span class="tr2n"><b translate="no">${esc(s2.name)}</b><small>${s2.role === "sv" ? `<span class="chip sv2">Supervisor</span>` : "Staf"} · <span class="num" translate="no">${esc(s2.phone)}</span></small></span>
        <span class="tr2c"><b class="num">${pk(h)}</b><small>jam minggu ini</small></span><span class="tr2c"><b class="num">${nc}</b><small>kelas seminggu</small></span>
        <span class="tr2e">${ex.length ? ex.map(w => `<span class="chip warn">${ic("file")}${tn(dShort(HR.fromIso(w)), dShort(HR.fromIso(w)))}</span>`).join("") : `<span class="mute" style="font-size:12px">Tiada exam</span>`}</span>
        <span class="tr2x">${ic(open ? "up" : "down")}</span></button>
        ${open ? `<div class="tr2b"><div class="tr2bt">${tt(s2)}</div><div class="tr2ba">${pinBox(s2)}${s2.phone ? `<a class="btn sec sm" href="https://wa.me/6${esc(s2.phone.replace(/\D/g, ""))}" target="_blank" rel="noopener">${ic("msg")}WhatsApp</a>` : ""}</div></div>` : ""}</div>`; };
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>Senarai staf</h2><p class="sub">${H.staff.length} staf di ${D.BRANCHES.length} cawangan. Jadual kelas dan minggu exam diisi oleh staf sendiri dalam portal.</p></div><div class="grow"></div><button class="btn sec" data-pinlist>${ic("lock")}${tn("Senarai PIN", "PIN list")}</button><a class="btn pri" href="staf.html" target="_blank" rel="noopener">${ic("phone")}Buka portal staf</a></div>
      <div class="filters"><label class="search">${ic("search")}<input id="tq" type="search" placeholder="Cari nama staf..." value="${esc(V.tq || "")}" autocomplete="off"></label></div>
      ${brs.map(b => { const team = H.staff.filter(x => x.br === b.id && (!q || x.name.toLowerCase().includes(q))).sort((x, y) => (x.role === "sv" ? 0 : 1) - (y.role === "sv" ? 0 : 1) || x.name.localeCompare(y.name)); if (!team.length) return "";
        const all = H.staff.filter(x => x.br === b.id), exNext = all.filter(x => (H.exam[x.id] || []).some(w => w >= HR.iso(ws))).length;
        return `<section class="card tgrp"><div class="tgh"><i class="dot" style="--c:${b.color};width:12px;height:12px"></i><h3>${b.name}</h3><span class="chip mute">${all.length} staf</span><span class="chip sv2">${all.filter(x => x.role === "sv").length} supervisor</span>${exNext ? `<span class="chip warn">${exNext} ada exam</span>` : ""}</div>
          <div class="tlist">${team.map(row).join("")}</div></section>`; }).join("") || `<div class="card empty">Tiada staf dijumpai</div>`}</div>`;
  };

  // ---------- receive / count sheet ----------
  let SH = null;
  const openSheet = (kind, code) => {
    const b = V.branch === "all" ? (SH?.b || "sa") : V.branch;
    SH = { kind, b, code: code || SH?.code || D.ITEMS[0].code, q: kind === "in" ? 1 : null };
    if (kind === "set") SH.q = S.stock[SH.b][SH.code] ?? 0;
    drawSheet(); $("#scrim").classList.add("on"); $("#sheet").classList.add("on"); $("#sheet").setAttribute("aria-hidden", "false");
    setTimeout(() => $("#sheet .bigstep input")?.focus({ preventScroll: true }), 350);
  };
  const closeSheet = () => { if (!$("#app").classList.contains("drawer")) $("#scrim").classList.remove("on"); $("#sheet").classList.remove("on"); $("#sheet").setAttribute("aria-hidden", "true"); };
  const drawSheet = () => {
    const it = ITEM[SH.code], have = S.stock[SH.b][SH.code] ?? 0, after = SH.kind === "in" ? have + (+SH.q || 0) : (+SH.q || 0), s = st(after, it);
    $("#sheet").innerHTML = `<div class="sh"><span style="display:grid;width:38px;height:38px;border-radius:12px;place-items:center;background:${SH.kind === "in" ? "var(--ok-bg)" : "var(--paper2)"};color:${SH.kind === "in" ? "var(--ok)" : "var(--ink2)"}">${ic(SH.kind === "in" ? "plus" : "count")}</span><h3>${SH.kind === "in" ? "Terima stok" : "Kira stok"}</h3><button class="ibtn" data-close aria-label="Tutup">${ic("x")}</button></div>
    <div class="sb">
      <div class="fld"><label for="shb">Cawangan</label><select id="shb">${D.BRANCHES.map(b => `<option value="${b.id}"${b.id === SH.b ? " selected" : ""}>${b.name}</option>`).join("")}</select></div>
      <div class="fld"><label for="shi">Bahan</label><select id="shi">${Object.entries(D.GROUPS).map(([g, gt]) => `<optgroup label="${esc(L(gt, window.AMBER_T[gt] || gt))}">${D.ITEMS.filter(x => x.group === g).map(x => `<option value="${x.code}"${x.code === SH.code ? " selected" : ""}>${esc(x.name)} · ${esc(x.pack)}</option>`).join("")}</optgroup>`).join("")}</select><div class="hint">Ada sekarang: <b class="num">${pk(have)}</b> ${it.unit} · amaran ${pk(it.alert)} · penuh ${pk(it.full)}</div></div>
      <div class="fld"><label>${SH.kind === "in" ? `Berapa ${it.unit} sampai?` : `Berapa ${it.unit} ada sekarang?`}</label>
        <div class="bigstep"><button data-sq="-1" aria-label="Kurang">${ic("minus")}</button><input type="number" inputmode="decimal" min="0" step="0.5" value="${pk(SH.q)}" aria-label="Kuantiti"><button data-sq="1" aria-label="Tambah">${ic("plus")}</button></div>
        ${SH.kind === "in" ? `<div class="quick" style="margin-top:10px">${[1, 5, 10, 24].map(v => `<button data-qset="${v}">${v}</button>`).join("")}</div>` : ""}</div>
      <div class="preview ${s === "ok" ? "" : s}">${ic(ST[s][2])}<span>Stok selepas ini: <b class="num">${pk(after)}</b> ${it.unit} · ${ST[s][0]}</span></div>
      <div class="fld"><label for="shw">Nama staf</label><input id="shw" value="${esc(S.who)}" placeholder="contoh Amaan" autocomplete="name"></div>
      <div class="fld"><label for="shn">Nota (pilihan)</label><input id="shn" placeholder="contoh 2 kotak rosak"></div>
    </div>
    <div class="sf"><button class="btn sec" data-close>Batal</button><button class="btn pri" data-savestock>${ic("check")}Simpan</button></div>`;
  };
  const saveStock = async () => {
    const it = ITEM[SH.code], q = Math.max(0, Math.round((+SH.q || 0) * 10) / 10);
    if (SH.kind === "in" && !q) return toast(L("Masukkan kuantiti dulu", "Enter a quantity first"), "alert");
    const by = $("#shw").value.trim(), note = $("#shn").value.trim();
    if (by) S.who = by;
    const have = S.stock[SH.b][SH.code] ?? 0;
    S.stock[SH.b][SH.code] = SH.kind === "in" ? have + q : q;
    const le = { id: newKey(), t: Date.now(), b: SH.b, code: SH.code, kind: SH.kind, q, by, note };
    S.log.unshift(le); S.log = S.log.slice(0, 200);
    LV.put(`stock/q/${SH.b}/${SH.code}`, S.stock[SH.b][SH.code]); LV.put(`stock/log/${le.id}`, le);
    S.draft = null;
    const bn = BR[SH.b].name, un = window.AMBER_T[it.unit] || it.unit;
    if (SH.kind === "in") act(`Terima +${pk(q)} ${it.unit} ${it.name} (${bn})`, `Received +${pk(q)} ${un} ${it.en} (${bn})`, "stock");
    else act(`Kira stok ${it.name}: ${pk(q)} ${it.unit} (${bn})`, `Counted ${it.en}: ${pk(q)} ${un} (${bn})`, "stock");
    save();
    closeSheet(); render();
    toast(SH.kind === "in" ? L(`+${pk(q)} ${it.unit} ${it.name} direkod`, `+${pk(q)} ${window.AMBER_T[it.unit] || it.unit} ${it.en} recorded`) : L(`${it.name}: ${pk(q)} ${it.unit} disimpan`, `${it.en}: ${pk(q)} ${window.AMBER_T[it.unit] || it.unit} saved`));
  };

  // small sheet for the supplier number
  const openWa = () => {
    $("#sheet").innerHTML = `<div class="sh"><h3>Nombor ${esc(supplierName())}</h3><button class="ibtn" data-close aria-label="Tutup">${ic("x")}</button></div>
      <div class="sb"><div class="fld"><label for="wa2">Nombor WhatsApp pembekal</label><input id="wa2" inputmode="tel" placeholder="contoh 012-345 6789" value="${esc(S.wa)}"><div class="hint">Order stok akan dihantar ke nombor ini.</div></div></div>
      <div class="sf"><button class="btn sec" data-close>Batal</button><button class="btn pri" data-savewa>${ic("check")}Simpan</button></div>`;
    $("#scrim").classList.add("on"); $("#sheet").classList.add("on"); setTimeout(() => $("#wa2")?.focus(), 350);
  };

  let tt;
  const toast = (msg, icon = "check") => { const t = $("#toast"); t.innerHTML = ic(icon) + `<span translate="no">${esc(msg)}</span>`; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2600); };


  // ----- reports: gross profit, cost per cup, month on month (19 Dec) -----
  // Cost per cup = recipe (S.rcp, editable in Resepi) x pack price / pack size from the stock master.
  // Sales per drink are real POS sales after line discounts (sales.js); D.RPRICE = printed menu, for the price and margin columns.
  const myMid = (y, m, d) => Date.UTC(y, m, d) - 4 * 3600e3; // 4 am Malaysia time as UTC ms: a sales day runs 4 am to 4 am
  const repCalc = (bid, from, to) => {
    const s = (SL.soldOf(from, to) || {})[bid] || { drinks: {}, other: 0, disc: 0 }, dr = {}, norcp = {}; let cups = 0, rev = 0, cost = 0;
    Object.entries(s.drinks).forEach(([n, [q, r]]) => { if (!(S.rcp[n] || []).length) { norcp[n] = r; return; } const c = costCup(n); dr[n] = { q, rev: r, cost: q * c }; cups += q; rev += r; cost += q * c; });
    rev += s.disc; // discounts given on the whole order (negative)
    return { cups, rev, cost, gp: rev - cost, dr, disc: s.disc, other: s.other + Object.values(norcp).reduce((a, x) => a + x, 0), norcp: Object.keys(norcp) };
  };
  const addUp = (list) => list.reduce((a, x) => { a.cups += x.cups; a.rev += x.rev; a.cost += x.cost; a.gp += x.gp; a.disc += x.disc; a.other += x.other; a.norcp = [...new Set([...a.norcp, ...x.norcp])]; Object.entries(x.dr).forEach(([n, v]) => { const o = (a.dr[n] ||= { q: 0, rev: 0, cost: 0 }); o.q += v.q; o.rev += v.rev; o.cost += v.cost; }); return a; }, { cups: 0, rev: 0, cost: 0, gp: 0, disc: 0, other: 0, norcp: [], dr: {} });
  const repMonths = () => { // last 6 months, newest last; current month = completed days only
    const now = bizNow(), y = now.getUTCFullYear(), m = now.getUTCMonth(), d = now.getUTCDate();
    return Array.from({ length: 6 }, (_, i) => { const mm = m - 5 + i, dt = new Date(Date.UTC(y, mm, 1)), Y = dt.getUTCFullYear(), M = dt.getUTCMonth(), cur = i === 5;
      return { Y, M, cur, days: cur ? d - 1 : new Date(Date.UTC(Y, M + 1, 0)).getUTCDate(), from: myMid(Y, M, 1), to: cur ? myMid(y, m, d) : myMid(Y, M + 1, 1) }; });
  };
  const mName = (M, Y, long) => { const n = (en() ? MON_EN : MON)[M]; return long ? `${n} ${Y}` : n; };
  const pct = (a, b) => b ? a / b * 100 : 0;
  const missCost = () => [...new Set(Object.keys(D.RPRICE).flatMap(n => (S.rcp[n] || []).map(([c]) => c)).filter(c => ITEM[c] && !ITEM[c].cost))].map(c => ITEM[c].name);

  const vReport = () => {
    const ms = repMonths(), rp = V.rp || 0, met = V.rmet || "gp", bs = branches();
    const curM = rp === 0 ? ms[5] : ms[4], prevBase = rp === 0 ? ms[4] : ms[3];
    // compare like with like: this month so far vs the same days last month
    const prevTo = rp === 0 ? Math.min(prevBase.to, prevBase.from + curM.days * 864e5) : prevBase.to;
    const want = [...ms.map(m => [m.from, m.to]), [prevBase.from, prevTo]];
    if (SALES && want.some(([a, b]) => !SL.soldOf(a, b)) && !V.rerr) SL.loadSold(want).then(() => 0, (e) => { V.rerr = SL.kind(e); }).then(() => { if (V.route === "laporan") render(); });
    if (!SALES || want.some(([a, b]) => !SL.soldOf(a, b))) return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>${L("Untung & kos", "Profit & cost")}</h2></div></div>${SALES && V.rerr ? `<section class="card sg"><div class="sg-h"><span class="ic">${ic("alert")}</span><div><h3>${tn("Odoo tak beri jualan ikut air", "Odoo did not return sales by drink")}</h3><p>${tn("Cuba lagi sebentar.", "Try again shortly.")}</p></div></div><div class="sg-b"><button class="btn pri" data-slcheck>${ic("link")}${tn("Cuba lagi", "Try again")}</button></div></section>` : salesGate()}</div>`;
    const cur = addUp(bs.map(b => repCalc(b.id, curM.from, curM.to))), prev = addUp(bs.map(b => repCalc(b.id, prevBase.from, prevTo)));
    const per = rp === 0 ? (curM.days ? L(`1 - ${curM.days} ${mName(curM.M)}`, `1 - ${curM.days} ${mName(curM.M)}`) : mName(curM.M, curM.Y, 1)) : mName(curM.M, curM.Y, 1);
    const vs = rp === 0 ? L(`berbanding 1 - ${curM.days} ${mName(prevBase.M)}`, `vs 1 - ${curM.days} ${mName(prevBase.M)}`) : L(`berbanding ${mName(prevBase.M, prevBase.Y, 1)}`, `vs ${mName(prevBase.M, prevBase.Y, 1)}`);
    const dpp = (c, p) => { const d = c - p, up = d >= 0; return `<span class="delta ${up ? "up" : "dn"}">${ic(up ? "up" : "down")}${Math.abs(d).toFixed(1)} ${L("mata", "pts")}</span>`; };
    const mg = pct(cur.gp, cur.rev), mgP = pct(prev.gp, prev.rev);
    const rows = Object.entries(cur.dr).map(([n, v]) => { const p = D.RPRICE[n] ?? (v.q ? v.rev / v.q : 0), c = costCup(n); return { n, p, c, u: p - c, m: pct(p - c, p), q: v.q, gp: v.rev - v.cost }; }).sort((a, b) => b.gp - a.gp);
    const all = Object.keys(D.RPRICE).filter(n => S.rcp[n]).map(n => { const p = D.RPRICE[n], c = costCup(n); return { n, p, c, m: pct(p - c, p) }; });
    const hiM = [...all].sort((a, b) => b.m - a.m)[0], loM = [...all].sort((a, b) => a.m - b.m)[0], top = rows[0];
    const miss = missCost(), estC = Object.keys(D.EST_COST || {}).filter(c => ITEM[c]).map(c => `${ITEM[c].name} ${rm(ITEM[c].cost, 2)}/${ITEM[c].pack || ""}`.trim()), est = all.filter(x => !(S.rok || {})[x.n]).length;
    const srt = V.rsort || "gp", sorted = [...rows].sort((a, b) => srt === "m" ? b.m - a.m : srt === "q" ? b.q - a.q : srt === "c" ? b.c - a.c : b.gp - a.gp);
    const maxGp = Math.max(...rows.map(r => r.gp), 1);
    const MET = [["gp", L("Untung kasar", "Gross profit")], ["rev", L("Jualan", "Sales")], ["cups", L("Cawan", "Cups")]];
    return `<div class="view">
    <div class="toolbar" style="margin-top:4px"><div><h2>${L("Untung & kos", "Profit & cost")}</h2><p class="sub">${L("Jualan tolak kos bahan, ikut cawangan, air dan bulan.", "Sales minus ingredient cost, by branch, drink and month.")}</p></div><div class="grow"></div>
      <div class="seg" role="group" aria-label="${esc(L("Tempoh", "Period"))}">${[[0, L("Bulan ini", "This month")], [1, L("Bulan lepas", "Last month")]].map(([v, t]) => `<button data-rp="${v}" aria-pressed="${rp === v}">${t}</button>`).join("")}</div></div>
    <div class="note rp-src">${ic("info")}<span>${L("<b>Jualan sebenar dari POS Odoo</b>, lepas diskaun. <b>Kos secawan</b> dikira dari resepi SOP dan harga pek dalam stock master Tapah.", "<b>Real sales from the Odoo POS</b>, after discounts. <b>Cost per cup</b> is worked out from the SOP recipes and the pack prices in the Tapah stock master.")}${Math.abs(cur.other) >= 0.5 ? " " + esc(L(`Tidak dikira: ${rm(cur.other)} jualan tanpa resepi (roti, kek, tambahan, caj hantar${cur.norcp.length ? ", " + cur.norcp.slice(0, 5).join(", ") : ""}).`, `Not counted: ${rm(cur.other)} of sales with no recipe (bread, cakes, add-ons, delivery fee${cur.norcp.length ? ", " + cur.norcp.slice(0, 5).join(", ") : ""}).`)) : ""}</span></div>
    <div class="kpis rp-k">
      <div class="card kpi"><div class="lab"><span class="ic">${ic("chart")}</span>${L("Jualan", "Sales")}</div><div class="val num">${rm(cur.rev)}</div><div class="foot">${delta(cur.rev, prev.rev)}<span>${vs}</span></div></div>
      <div class="card kpi"><div class="lab"><span class="ic">${ic("box")}</span>${L("Kos bahan", "Ingredient cost")}</div><div class="val num">${rm(cur.cost)}</div><div class="foot"><span class="chip mute num">${pct(cur.cost, cur.rev).toFixed(1)}% ${L("dari jualan", "of sales")}</span></div></div>
      <div class="card kpi rp-gp"><div class="lab"><span class="ic">${ic("cash")}</span>${L("Untung kasar", "Gross profit")}</div><div class="val num">${rm(cur.gp)}</div><div class="foot">${delta(cur.gp, prev.gp)}<span>${vs}</span></div></div>
      <div class="card kpi"><div class="lab"><span class="ic">${ic("cup")}</span>${L("Margin & kos secawan", "Margin & cost per cup")}</div><div class="val num">${mg.toFixed(1)}%</div><div class="foot">${prev.rev > 0 ? dpp(mg, mgP) : ""}<span class="num">${L("purata kos", "avg cost")} ${rm(cur.cups ? cur.cost / cur.cups : 0, 2)}</span></div></div>
    </div>
    <p class="sub rp-per">${ic("cal")}<span>${L("Tempoh", "Period")}: <b>${per}</b> · <span class="num">${int(cur.cups)}</span> ${L("cawan", "cups")}${bs.length === 1 ? ` · ${esc(bs[0].name)}` : ` · ${L("semua cawangan", "all branches")}`}</span></p>

    <div class="grid2 rp-g">
      <section class="card">
        <div class="ch"><div><h3>${L("Bulan ke bulan", "Month on month")}</h3><p>${L("6 bulan terakhir. Bulan ini setakat semalam.", "Last 6 months. This month up to yesterday.")}</p></div><div class="grow"></div>
          <button class="btn ghost sm" data-rtab>${ic(V.rtab ? "chart" : "table")}${V.rtab ? L("Carta", "Chart") : L("Jadual", "Table")}</button></div>
        <div class="cb rp-mt"><div class="seg sm" role="group" aria-label="${esc(L("Ukuran", "Measure"))}">${MET.map(([k, t]) => `<button data-rmet="${k}" aria-pressed="${met === k}">${t}</button>`).join("")}</div>${bs.length > 1 ? `<div class="legend rp-lg">${bs.map(b => `<span><i class="sq" style="--c:${b.color}"></i>${esc(b.name)}</span>`).join("")}</div>` : ""}</div>
        ${V.rtab ? repTable(ms, met, bs) : `<div class="chart rp-ch" id="rchart"></div>`}
      </section>
      <section class="card rp-ins">
        <div class="ch"><div><h3>${L("Apa yang nampak", "What stands out")}</h3><p>${per}</p></div></div>
        <div class="cb">
          ${top ? `<div class="rp-i"><span class="rp-ii" style="--c:var(--org)">${ic("star")}</span><div><small>${L("Paling banyak untung", "Most profit")}</small><b translate="no">${esc(top.n)}</b><span class="num">${rm(top.gp)} · ${int(top.q)} ${L("cawan", "cups")}</span></div></div>` : ""}
          <div class="rp-i"><span class="rp-ii" style="--c:var(--ok)">${ic("up")}</span><div><small>${L("Margin paling tinggi", "Highest margin")}</small><b translate="no">${esc(hiM.n)}</b><span class="num">${hiM.m.toFixed(0)}% · ${L("kos", "cost")} ${rm(hiM.c, 2)} / ${rm(hiM.p, 2)}</span></div></div>
          <div class="rp-i"><span class="rp-ii" style="--c:var(--warn)">${ic("down")}</span><div><small>${L("Margin paling rendah", "Lowest margin")}</small><b translate="no">${esc(loM.n)}</b><span class="num">${loM.m.toFixed(0)}% · ${L("kos", "cost")} ${rm(loM.c, 2)} / ${rm(loM.p, 2)}</span></div></div>
          ${estC.length ? `<div class="note">${ic("tag")}<span>${L(`<b>Harga anggaran pasaran:</b> ${esc(estC.join(", "))}. Tukar bila dapat harga sebenar dari pembekal.`, `<b>Market estimate prices:</b> ${esc(estC.join(", "))}. Replace them once the supplier's real price is known.`)}</span></div>` : ""}
          ${miss.length ? `<div class="note warn">${ic("alert")}<span>${L(`<b>Belum ada harga:</b> ${esc(miss.join(", "))}. Kos secawan sedikit rendah dari sebenar sehingga harga dimasukkan.`, `<b>No price yet:</b> ${esc(miss.join(", "))}. Cost per cup is a little low until the price is added.`)}</span></div>` : ""}
          ${est ? `<a class="note" href="#resepi">${ic("book")}<span>${L(`<b>${est} resepi masih anggaran.</b> Sahkan dalam Resepi & kos supaya kos lebih tepat.`, `<b>${est} recipes are still estimates.</b> Confirm them in Recipes & cost for exact costs.`)}</span></a>` : ""}
        </div>
      </section>
    </div>

    ${bs.length > 1 ? `<div class="grid3">${bs.map(b => { const x = repCalc(b.id, curM.from, curM.to), xp = repCalc(b.id, prevBase.from, prevTo), m2 = pct(x.gp, x.rev);
      return `<button class="card branch rp-b" style="--c:${b.color};text-align:left" data-br="${b.id}"><div class="bh"><div><h4>${esc(b.name)}</h4><div class="addr">${L("Untung kasar", "Gross profit")}</div></div>${delta(x.gp, xp.gp)}</div>
        <div class="bv"><b class="num">${rm(x.gp)}</b><span class="num">${m2.toFixed(1)}% margin</span></div>
        <div class="rp-bar" role="img" aria-label="${esc(L(`Kos ${rm(x.cost)}, untung ${rm(x.gp)}`, `Cost ${rm(x.cost)}, profit ${rm(x.gp)}`))}"><i class="c" style="width:${pct(x.cost, x.rev)}%"></i><i class="g" style="width:${m2}%"></i></div>
        <div class="rp-bl"><span><i class="c"></i>${L("Kos", "Cost")} <b class="num">${rm(x.cost)}</b></span><span><i class="g"></i>${L("Jualan", "Sales")} <b class="num">${rm(x.rev)}</b></span></div></button>`; }).join("")}</div>` : ""}

    <section class="card rp-dr">
      <div class="ch"><div><h3>${L("Untung ikut air", "Profit by drink")}</h3><p>${L("Harga menu tolak kos bahan secawan (cawan, straw dan penutup termasuk). Untung kasar ikut jualan sebenar.", "Menu price minus ingredient cost per cup (cup, straw and lid included). Gross profit uses real sales.")}</p></div><div class="grow"></div>
        <div class="seg sm" role="group" aria-label="${esc(L("Susun", "Sort"))}">${[["gp", L("Untung", "Profit")], ["m", "Margin"], ["q", L("Laris", "Sold")]].map(([k, t]) => `<button data-rsort="${k}" aria-pressed="${srt === k}">${t}</button>`).join("")}</div></div>
      <div style="overflow:auto"><table class="t rp-t"><thead><tr><th>${L("Air", "Drink")}</th><th class="r">${L("Harga", "Price")}</th><th class="r">${L("Kos secawan", "Cost / cup")}</th><th class="r">${L("Untung secawan", "Profit / cup")}</th><th class="r">Margin</th><th class="r">${L("Cawan", "Cups")}</th><th>${L("Untung kasar", "Gross profit")}</th></tr></thead>
      <tbody>${sorted.map((r, i) => `<tr><td><div class="rp-n">${srt === "gp" && i < 3 ? `<span class="rp-rk">${i + 1}</span>` : ""}<b translate="no">${esc(r.n)}</b>${(S.rok || {})[r.n] ? "" : `<span class="chip warn">${L("anggaran", "estimate")}</span>`}</div></td><td class="r num">${rm(r.p, 2)}</td><td class="r num">${rm(r.c, 2)}</td><td class="r num"><b>${rm(r.u, 2)}</b></td><td class="r"><span class="rp-m ${r.m >= 70 ? "hi" : r.m >= 55 ? "" : "lo"} num">${r.m.toFixed(0)}%</span></td><td class="r num">${int(r.q)}</td><td><div class="rp-gpc"><span class="rp-gb"><i style="width:${Math.max(2, r.gp / maxGp * 100)}%"></i></span><b class="num">${rm(r.gp)}</b></div></td></tr>`).join("")}</tbody>
      <tfoot>${Math.abs(cur.disc) >= 0.5 ? `<tr><td>${L("Diskaun atas order", "Order discounts")}</td><td colspan="5"></td><td><b class="num">${rm(cur.disc)}</b></td></tr>` : ""}<tr><td><b>${L("Jumlah", "Total")}</b></td><td></td><td class="r num">${rm(cur.cups ? cur.cost / cur.cups : 0, 2)}</td><td class="r num">${rm(cur.cups ? cur.gp / cur.cups : 0, 2)}</td><td class="r num"><b>${mg.toFixed(0)}%</b></td><td class="r num"><b>${int(cur.cups)}</b></td><td><b class="num">${rm(cur.gp)}</b></td></tr></tfoot></table></div>
    </section>
    <div class="note" style="margin-top:16px">${ic("info")}<span>${L("<b>Untung kasar</b> = jualan tolak kos bahan sahaja. Diskaun dan cawan percuma dalam POS dah ditolak. Belum tolak gaji, sewa, bil dan sisa. Air panas guna kos resepi yang sama dengan air sejuk.", "<b>Gross profit</b> = sales minus ingredient cost only. Discounts and free cups in the POS are already taken off. Wages, rent, bills and waste are not. Hot drinks use the same recipe cost as iced ones.")}</span></div>
    </div>`;
  };
  const repVal = (x, met) => met === "cups" ? x.cups : met === "rev" ? x.rev : x.gp;
  const repFmt = (v, met) => met === "cups" ? int(v) : rm(v);
  const repTable = (ms, met, bs) => `<div style="overflow:auto"><table class="t"><thead><tr><th>${L("Bulan", "Month")}</th>${bs.map(b => `<th class="r">${esc(b.name)}</th>`).join("")}${bs.length > 1 ? `<th class="r">${L("Jumlah", "Total")}</th>` : ""}</tr></thead><tbody>${ms.map(m => { const v = bs.map(b => repVal(repCalc(b.id, m.from, m.to), met)); return `<tr><td>${mName(m.M, m.Y, 1)}${m.cur ? ` <span class="chip mute">${L(`setakat ${m.days} hb`, `to day ${m.days}`)}</span>` : ""}</td>${v.map(x => `<td class="r num">${repFmt(x, met)}</td>`).join("")}${bs.length > 1 ? `<td class="r num"><b>${repFmt(v.reduce((a, x) => a + x, 0), met)}</b></td>` : ""}</tr>`; }).join("")}</tbody></table></div>`;
  // stacked monthly columns by branch, one axis, 2px gaps, rounded top, hover tooltip per month
  const repChart = (el) => {
    const ms = repMonths(), met = V.rmet || "gp", bs = branches(), W = el.clientWidth || 700, h = window.innerWidth < 560 ? 230 : 280, pad = { l: 50, r: 10, t: 22, b: 30 };
    const data = ms.map(m => bs.map(b => Math.max(0, repVal(repCalc(b.id, m.from, m.to), met))));
    const tot = data.map(r => r.reduce((a, x) => a + x, 0)), max = niceMax(Math.max(...tot) * 1.08);
    const cw = (W - pad.l - pad.r) / ms.length, bw = Math.min(56, cw * .56), y = (v) => pad.t + (1 - v / max) * (h - pad.t - pad.b), base = y(0);
    const fmtA = (t) => met === "cups" ? (t >= 1000 ? (t / 1000).toLocaleString("en-MY", { maximumFractionDigits: 1 }) + "k" : int(t)) : (t >= 1000 ? (t / 1000).toLocaleString("en-MY", { maximumFractionDigits: 1 }) + "k" : int(t));
    let svg = `<svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(L("Bulan ke bulan ikut cawangan", "Month on month by branch"))}"><defs><pattern id="rph" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="transparent"/><line x1="0" y1="0" x2="0" y2="6" stroke="rgba(255,255,255,.55)" stroke-width="2"/></pattern></defs>`;
    svg += [0, .25, .5, .75, 1].map(f => f * max).map(t => `<line class="gl" x1="${pad.l}" x2="${W - pad.r}" y1="${y(t)}" y2="${y(t)}"/><text class="ax" x="${pad.l - 10}" y="${y(t) + 4}" text-anchor="end">${fmtA(t)}</text>`).join("");
    ms.forEach((m, i) => {
      const cx = pad.l + cw * i + cw / 2, x0 = cx - bw / 2; let acc = 0;
      data[i].forEach((v, j) => { if (!v) return; const top = j === data[i].length - 1 || !data[i].slice(j + 1).some(Boolean); const y1 = y(acc + v), y0 = y(acc), hh = Math.max(0, y0 - y1 - (acc ? 2 : 0));
        const r = top ? Math.min(4, hh) : 0, yy = y1;
        svg += top ? `<path d="M${x0} ${yy + hh}V${yy + r}Q${x0} ${yy} ${x0 + r} ${yy}H${x0 + bw - r}Q${x0 + bw} ${yy} ${x0 + bw} ${yy + r}V${yy + hh}Z" fill="${bs[j].color}"/>` : `<rect x="${x0}" y="${yy}" width="${bw}" height="${hh}" fill="${bs[j].color}"/>`;
        if (m.cur) svg += `<rect x="${x0}" y="${yy}" width="${bw}" height="${hh}" fill="url(#rph)"/>`;
        acc += v; });
      svg += `<text class="ax rp-tt" x="${cx}" y="${y(tot[i]) - 7}" text-anchor="middle">${met === "cups" ? int(tot[i]) : fmtA(tot[i])}</text>`;
      svg += `<text class="ax" x="${cx}" y="${h - 9}" text-anchor="middle">${mName(m.M)}${m.cur ? "*" : ""}</text>`;
      svg += `<rect class="rp-hit" data-i="${i}" x="${pad.l + cw * i}" y="${pad.t}" width="${cw}" height="${h - pad.t - pad.b}" fill="transparent"/>`;
    });
    svg += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${base}" y2="${base}" stroke="var(--line2,#d9cfc4)"/></svg><div class="tip" role="status" translate="no"></div><p class="rp-foot">* ${L(`${mName(ms[5].M)} setakat ${ms[5].days} hb (belum habis bulan)`, `${mName(ms[5].M)} up to day ${ms[5].days} (month not over)`)}</p>`;
    el.innerHTML = svg;
    const s = $("svg", el), tip = $(".tip", el);
    const show = (i) => { const m = ms[i], r = s.getBoundingClientRect();
      tip.innerHTML = `<b>${esc(mName(m.M, m.Y, 1))}${m.cur ? ` (${L(`setakat ${m.days} hb`, `to day ${m.days}`)})` : ""}</b>` + bs.map((b, j) => `<div><span><i class="dot" style="--c:${b.color}"></i>${esc(b.name)}</span><span class="num">${repFmt(data[i][j], met)}</span></div>`).join("") + (bs.length > 1 ? `<div class="tot"><span>${esc(L("Jumlah", "Total"))}</span><span class="num">${repFmt(tot[i], met)}</span></div>` : "");
      const cx = (pad.l + cw * i + cw / 2) / W * r.width, tw = tip.offsetWidth || 180;
      tip.style.left = (cx + bw / 2 + 10 + tw > r.width ? Math.max(0, cx - bw / 2 - 10 - tw) : cx + bw / 2 + 10) + "px"; tip.style.top = "6px"; tip.classList.add("on");
      el.querySelectorAll(".rp-hit").forEach(x => x.classList.toggle("on", +x.dataset.i === i)); };
    el.querySelectorAll(".rp-hit").forEach(x => { x.addEventListener("pointerenter", () => show(+x.dataset.i)); x.addEventListener("pointerdown", () => show(+x.dataset.i)); });
    s.addEventListener("pointerleave", () => { tip.classList.remove("on"); el.querySelectorAll(".rp-hit").forEach(x => x.classList.remove("on")); });
  };

  // ----- access & roles (19 Dec): who can sign in and what each role sees -----
  const vAccess = () => {
    const u = me(), mods = NAV.flatMap(([, items]) => items).filter(([id]) => id !== "akses");
    const roles = [["boss", "star"], ["bo", "shield"], ["sv", "users"], ["staff", "cup"]];
    const has = (r, id) => { const a = AU.ALLOW[r]; return a === "*" || a.includes(id); };
    return `<div class="view">
    <div class="toolbar" style="margin-top:4px"><div><h2>${L("Akses & peranan", "Access & roles")}</h2><p class="sub">${L("Setiap orang log masuk dengan PIN dan nampak apa yang perlu sahaja.", "Everyone signs in with a PIN and sees only what they need.")}</p></div></div>
    <div class="grid3 rp-roles" style="margin-top:0">${roles.map(([r, i]) => { const n = r === "boss" ? 1 : D.BRANCHES.reduce((a, b) => a + AU.people(b.id).filter(s => AU.roleOf(s) === r).length, 0);
      return `<section class="card ac-r ${r}"><span class="ac-i">${ic(i)}</span><h3>${tn(...AU.ROLE[r])}</h3><p>${r === "bo" ? L("Admin untuk cawangan sendiri: buka akaun disekat, tukar PIN staf cawangan, gaji, syif dan stok. Bos tetapkan di Tetapan.", "Admin for their own branch: unlock accounts, change their staff PINs, pay, shifts and stock. The boss sets them in Settings.") : r === "boss" ? L("Nampak semua: jualan, untung & kos, order pembekal, gaji, tetapan. Semua cawangan.", "Sees everything: sales, profit & cost, supplier orders, pay, settings. All branches.") : r === "sv" ? L("Urus cawangan sendiri sahaja: stok, kira stok, jadual syif, lulus permohonan, kehadiran.", "Runs their own branch only: stock, stock counts, roster, approvals, attendance.") : L("Cawangan sendiri: terima stok, kira stok, pengumuman, semak kod promo.", "Own branch: receive stock, count stock, announcements, check promo codes.")}</p><div class="ac-n"><b class="num">${n}</b> ${L("orang", "people")}</div></section>`; }).join("")}</div>

    <section class="card" style="margin-top:16px"><div class="ch"><div><h3>${L("Siapa nampak apa", "Who sees what")}</h3><p>${L("Tanda hijau = boleh buka.", "Green tick = can open.")}</p></div></div>
      <div style="overflow:auto"><table class="t ac-t"><thead><tr><th>${L("Halaman", "Page")}</th>${roles.map(([r]) => `<th class="c">${tn(...AU.ROLE[r])}</th>`).join("")}</tr></thead><tbody>${mods.map(([id, t, i]) => `<tr><td><span class="ac-m">${ic(i)}${t}</span></td>${roles.map(([r]) => `<td class="c">${has(r, id) ? `<span class="ac-y" aria-label="${esc(L("Ya", "Yes"))}">${ic("check")}</span>` : `<span class="ac-x" aria-label="${esc(L("Tidak", "No"))}">–</span>`}</td>`).join("")}</tr>`).join("")}</tbody></table></div></section>

    <section class="card" style="margin-top:16px"><div class="ch"><div><h3>${L("Orang yang boleh log masuk", "People who can sign in")}</h3><p>${L("Staf dengan PIN. Supervisor ialah staf yang ditanda Supervisor dalam senarai staf.", "Staff with a PIN. Supervisors are staff marked Supervisor in the staff list.")}</p></div></div>
      <div class="cb ac-ppl">
        <div class="ac-row"><span class="av">A</span><div><b translate="no">Akmal</b><small>${tn("Bos · semua cawangan · PIN 6 digit", "Boss · all branches · 6-digit PIN")}</small></div><span class="chip dark">${tn("Bos", "Boss")}</span></div>
        <div class="ac-row"><span class="av">D</span><div><b>Developer</b><small>${tn("Semua cawangan · PIN 6 digit", "All branches · 6-digit PIN")}</small></div><span class="chip mute">Developer</span></div>
        ${D.BRANCHES.map(b => { const ppl = AU.people(b.id); return `<div class="ac-br"><h4><i class="dot" style="--c:${b.color}"></i>${esc(b.name)} <span class="num">${ppl.length}</span></h4>${ppl.length ? `<div class="ac-chips">${ppl.map(s => `<span class="ac-p${s.role === "sv" ? " sv" : ""}" translate="no">${esc(s.name)}${s.role === "sv" ? ` <small>${L("Supervisor", "Supervisor")}</small>` : ""}</span>`).join("")}</div>` : `<p class="sub">${L("Belum ada PIN. Hantar senarai staf sebenar untuk buka akses.", "No PINs yet. Send the real staff list to open access.")}</p>`}</div>`; }).join("")}
      </div></section>
    <div class="note" style="margin-top:16px">${ic("lock")}<span>${L("<b>Keselamatan:</b> log masuk hanya untuk tab itu (tutup tab = keluar). Staf yang dibuang dari senarai terus hilang akses. PIN ialah kunci pintu, bukan peti besi: log masuk e-mel dengan kod sekali guna (Cloudflare Access) boleh ditambah bila akaun Cloudflare siap.", "<b>Security:</b> sign-in lasts for that tab only (closing the tab signs out). Staff removed from the list lose access at once. A PIN is a door lock, not a safe: email login with one-time codes (Cloudflare Access) can be added once the Cloudflare account is ready.")}</span></div>
    ${u ? `<p class="sub" style="margin-top:14px">${L("Anda log masuk sebagai", "You are signed in as")} <b translate="no">${esc(u.name)}</b> (${tn(...AU.ROLE[u.role])}). <button class="btn ghost sm" data-logout>${ic("out")}${L("Log keluar", "Sign out")}</button></p>` : ""}
    </div>`;
  };


  // ----- branch ops (21 Dec): checklist, cash-up, waste. Filled in on the staff portal, shared live through Firebase -----
  const OP = window.AMBER_OPS;
  const hmS = (t) => hm(t);
  const stName = (id) => (window.AMBER_HR?.H.staff.find(x => x.id === id) || {}).name || id || "";
  const isoD = (iso) => new Date(iso + "T00:00:00Z");
  const opsLive = () => `<span class="chip ${OP.status === "live" ? "ok" : "mute"}"><i class="pulse${OP.status === "live" ? "" : " off"}"></i>${OP.status === "live" ? L("Live", "Live") : L("Menyambung...", "Connecting...")}</span>`;
  const portalNote = () => `<a class="note opn" href="staf.html" target="_blank" rel="noopener">${ic("phone")}<span>${L("Staf isi di <b>portal staf > Kedai</b> dari telefon. Semua yang mereka tanda muncul di sini serta-merta.", "Staff fill this in on the <b>staff portal > Shop</b> from their phone. Everything they tick appears here at once.")}</span>${ic("right")}</a>`;
  const dayNav = (k) => { const d = V[k] || OP.today(), t = OP.today(); return `<div class="seg dnav"><button data-dn="${k}|-1" aria-label="${esc(L("Hari sebelum", "Previous day"))}">${ic("back")}</button><button data-dn="${k}|0" aria-pressed="${d === t}">${d === t ? L("Hari ini", "Today") : tn(dLong(isoD(d)), dLong(isoD(d)))}</button><button data-dn="${k}|1" ${d >= t ? "disabled" : ""} aria-label="${esc(L("Hari selepas", "Next day"))}">${ic("right")}</button></div>`; };
  const vCheck = () => {
    const d = V.ckd || OP.today(), bs = branches(), week = Array.from({ length: 7 }, (_, i) => OP.addDay(d, i - 6));
    const lateOpen = (p) => p.done && (new Date(p.at + 8 * 3600e3).getUTCHours() + new Date(p.at + 8 * 3600e3).getUTCMinutes() / 60) > D.HOURS.open + 0.01;
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>${L("Buka & tutup kedai", "Open & close shop")}</h2><p class="sub">${L("Senarai semak harian setiap cawangan: siapa tanda, pukul berapa.", "Daily checklist for every branch: who ticked what, and when.")}</p></div><div class="grow"></div>${opsLive()}${dayNav("ckd")}</div>
    ${portalNote()}
    <div class="ckb-g">${bs.map(b => { const ps = ["open", "close"].map(k => [k, OP.ckProg(b.id, d, k)]);
      return `<section class="card ckb" style="--c:${b.color}"><div class="ckb-h"><i class="dot" style="--c:${b.color}"></i><h3>${esc(b.name)}</h3></div>
        ${ps.map(([k, p]) => `<div class="ckb-k"><div class="ckb-t"><b>${k === "open" ? L("Buka kedai", "Opening") : L("Tutup kedai", "Closing")}</b>${p.done ? `<span class="chip ${k === "open" && lateOpen(p) ? "warn" : "ok"}">${ic(k === "open" && lateOpen(p) ? "clock" : "check")}${tn(`Siap ${hmS(p.at)} · ${stName(p.by)}`, `Done ${hmS(p.at)} · ${stName(p.by)}`)}</span>` : p.t ? `<span class="chip org">${p.t}/${p.n}</span>` : `<span class="chip mute">${L("Belum mula", "Not started")}</span>`}</div>
          <div class="ckb-bar"><i style="width:${p.t / p.n * 100}%;background:${p.done ? "var(--ok)" : b.color}"></i></div>
          <ul class="ckb-l">${OP.CK[k].map(([id, bm, e]) => { const t = (p.c?.tick || {})[id]; return `<li class="${t ? "on" : ""}"><span class="ckb-x">${t ? ic("check") : ""}</span><span>${tn(bm, e)}</span>${t ? `<small>${tn(`${stName(t.by)} ${hmS(t.t)}`, `${stName(t.by)} ${hmS(t.t)}`)}</small>` : ""}</li>`; }).join("")}</ul></div>`).join("")}
        <div class="ckb-w"><small>${L("7 hari", "7 days")}</small>${week.map(w => { const o = OP.ckProg(b.id, w, "open").done, c = OP.ckProg(b.id, w, "close").done; return `<span title="${esc(dLong(isoD(w)))}"><i class="${o ? "y" : ""}"></i><i class="${c ? "y" : ""}"></i><b>${isoD(w).getUTCDate()}</b></span>`; }).join("")}</div></section>`; }).join("")}</div>
    <p class="sub" style="margin-top:12px">${L("Kotak kecil 7 hari: atas = buka, bawah = tutup. Hijau = siap.", "7-day boxes: top = opening, bottom = closing. Green = done.")} ${L("Senarai semak ini cadangan awal. Hantar senarai sendiri kalau nak tukar.", "This checklist is a starting list. Send your own list to change it.")}</p></div>`;
  };
  const rm2 = (n) => rm(n, 2);
  const vCash = () => {
    const bs = branches(), t = OP.today(), days = Array.from({ length: 14 }, (_, i) => OP.addDay(t, -i));
    const mStart = t.slice(0, 8) + "01", rows = []; bs.forEach(b => Object.entries(OP.O.cash[b.id] || {}).forEach(([d, c]) => rows.push({ b, d, c })));
    const mon = rows.filter(r => r.d >= mStart), short = mon.filter(r => OP.cashDiff(r.c) < -1), net = mon.reduce((a, r) => a + OP.cashDiff(r.c), 0), cashIn = mon.reduce((a, r) => a + (+r.c.pos || 0), 0), qr = mon.reduce((a, r) => a + (+r.c.qr || 0), 0);
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>${L("Tunai harian", "Daily cash-up")}</h2><p class="sub">${L("Duit laci dikira staf setiap malam, dibanding jualan tunai POS.", "Drawer cash counted by staff every night, compared with POS cash sales.")}</p></div><div class="grow"></div>${opsLive()}</div>
    ${portalNote()}
    <div class="kpis tk">
      <div class="card kpi"><span class="kl">${L("Beza bersih bulan ini", "Net difference this month")}</span><b class="num ${net < -1 ? "neg" : ""}">${rm2(net)}</b><small>${tn(`${mon.length} malam dikira`, `${mon.length} nights counted`)}</small></div>
      <div class="card kpi"><span class="kl">${L("Malam tunai kurang", "Nights short")}</span><b class="num">${short.length}</b><small>${L("lebih RM1 kurang", "more than RM1 short")}</small></div>
      <div class="card kpi"><span class="kl">${L("Jualan tunai (POS)", "Cash sales (POS)")}</span><b class="num">${rm(cashIn)}</b><small>${L("bulan ini", "this month")}</small></div>
      <div class="card kpi"><span class="kl">${L("Jualan QR", "QR sales")}</span><b class="num">${rm(qr)}</b><small>${L("bulan ini", "this month")}</small></div></div>
    <section class="card"><div class="ch"><div><h3>${L("14 hari terakhir", "Last 14 days")}</h3><p>${L("Sepatutnya = duit awal + jualan tunai POS. Beza RM1 ke bawah dikira ngam.", "Expected = float + POS cash sales. A difference of RM1 or less counts as matching.")}</p></div></div>
      <div style="overflow:auto"><table class="t cs-t"><thead><tr><th>${L("Tarikh", "Date")}</th>${bs.length > 1 ? `<th>${L("Cawangan", "Branch")}</th>` : ""}<th class="r">${L("Dikira", "Counted")}</th><th class="r">${L("Sepatutnya", "Expected")}</th><th>${L("Beza", "Difference")}</th><th class="r">QR</th><th>${L("Oleh", "By")}</th><th>${L("Nota", "Note")}</th></tr></thead><tbody>
      ${days.flatMap(d => bs.map(b => { const c = OP.cash(b.id, d); if (!c) return d === t || d === OP.addDay(t, -1) ? `<tr class="miss"><td>${tn(dShort(isoD(d)), dShort(isoD(d)))}</td>${bs.length > 1 ? `<td><i class="dot" style="--c:${b.color}"></i> ${esc(b.name)}</td>` : ""}<td colspan="6" class="mute">${d === t ? L("Belum dikira malam ini", "Not counted yet tonight") : L("Tiada kiraan", "No count")}</td></tr>` : ""; const df = OP.cashDiff(c);
        return `<tr><td>${tn(dShort(isoD(d)), dShort(isoD(d)))}</td>${bs.length > 1 ? `<td><i class="dot" style="--c:${b.color}"></i> ${esc(b.name)}</td>` : ""}<td class="r num">${rm2(OP.counted(c))}</td><td class="r num">${rm2((+c.float || 0) + (+c.pos || 0))}</td><td><span class="chip ${Math.abs(df) <= 1 ? "ok" : df < 0 ? "crit" : "warn"}">${Math.abs(df) <= 1 ? L("Ngam", "Matches") : (df < 0 ? "−" : "+") + rm2(Math.abs(df))}</span></td><td class="r num">${c.qr ? rm2(c.qr) : "–"}</td><td translate="no">${esc(stName(c.by))} <small class="mute">${hmS(c.t)}</small></td><td class="nt" translate="no">${esc(c.note || "")}</td></tr>`; })).join("") || `<tr><td colspan="8" class="mute">${L("Belum ada kiraan.", "No counts yet.")}</td></tr>`}
      </tbody></table></div></section></div>`;
  };
  const vWaste = () => {
    const bs = branches().map(b => b.id), t = OP.today(), mStart = t.slice(0, 8) + "01";
    const all = OP.wastes().filter(w => bs.includes(w.br)), mon = all.filter(w => D.dayKey(new Date(w.t + 8 * 3600e3)) >= mStart);
    const tot = mon.reduce((a, w) => a + (+w.cost || 0), 0), cups = mon.filter(w => w.kind === "drink").reduce((a, w) => a + w.q, 0);
    const byWhy = {}; mon.forEach(w => byWhy[w.why] = (byWhy[w.why] || 0) + (+w.cost || 0)); const why = Object.entries(byWhy).sort((a, b) => b[1] - a[1]), wmax = why[0]?.[1] || 1;
    const byName = {}; mon.forEach(w => { const o = (byName[w.name] ||= { q: 0, c: 0, k: w.kind }); o.q += w.q; o.c += +w.cost || 0; }); const top = Object.entries(byName).sort((a, b) => b[1].c - a[1].c).slice(0, 5);
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>${L("Rekod sisa", "Waste log")}</h2><p class="sub">${L("Air dibuang dan bahan rosak, dengan kos dari resepi dan harga pek.", "Drinks thrown away and spoiled stock, costed from recipes and pack prices.")}</p></div><div class="grow"></div>${opsLive()}</div>
    ${portalNote()}
    <div class="kpis tk">
      <div class="card kpi"><span class="kl">${L("Kos sisa bulan ini", "Waste cost this month")}</span><b class="num">${rm2(tot)}</b><small>${tn(`${mon.length} rekod`, `${mon.length} records`)}</small></div>
      <div class="card kpi"><span class="kl">${L("Cawan dibuang", "Cups thrown away")}</span><b class="num">${int(cups)}</b><small>${L("bulan ini", "this month")}</small></div>
      <div class="card kpi"><span class="kl">${L("Sebab utama", "Top reason")}</span><b class="sm">${why[0] ? tn(...OP.WHY[why[0][0]]) : "–"}</b><small>${why[0] ? rm2(why[0][1]) : ""}</small></div>
      <div class="card kpi"><span class="kl">${L("Paling banyak dibuang", "Most wasted")}</span><b class="sm" translate="no">${top[0] ? esc(top[0][0]) : "–"}</b><small>${top[0] ? rm2(top[0][1].c) : ""}</small></div></div>
    <div class="grid2"><section class="card"><div class="ch"><div><h3>${L("Semua rekod", "All records")}</h3><p>${L("Terbaru di atas.", "Newest first.")}</p></div></div>
      <div style="overflow:auto"><table class="t"><thead><tr><th>${L("Masa", "Time")}</th><th>${L("Apa", "What")}</th><th class="r">${L("Jumlah", "Qty")}</th><th>${L("Sebab", "Reason")}</th><th>${L("Oleh", "By")}</th><th class="r">${L("Kos", "Cost")}</th><th></th></tr></thead><tbody>
      ${all.slice(0, 60).map(w => `<tr><td>${tn(dShort(new Date(w.t + 8 * 3600e3)), dShort(new Date(w.t + 8 * 3600e3)))} <small class="mute">${hmS(w.t)}</small>${bs.length > 1 ? ` <i class="dot" style="--c:${BR[w.br].color}" title="${esc(BR[w.br].name)}"></i>` : ""}</td><td><b translate="no">${esc(w.name)}</b></td><td class="r num">${w.q} ${tn(w.kind === "drink" ? "cawan" : "pek", w.kind === "drink" ? "cups" : "packs")}</td><td>${tn(...(OP.WHY[w.why] || [w.why, w.why]))}</td><td translate="no">${esc(stName(w.by))}</td><td class="r num">${rm2(w.cost)}</td><td>${me()?.role === "boss" || me()?.role === "dev" ? `<button class="ibtn sm" data-wdel="${w.id}" aria-label="${esc(L("Padam", "Delete"))}">${ic("trash")}</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="7" class="mute">${L("Belum ada rekod sisa. Bagus!", "No waste logged yet. Nice!")}</td></tr>`}
      </tbody></table></div></section>
      <section class="card"><div class="ch"><div><h3>${L("Kos ikut sebab", "Cost by reason")}</h3><p>${L("Bulan ini", "This month")}</p></div></div><div class="cb">
        ${why.length ? why.map(([k, c]) => `<div class="wr"><span>${tn(...OP.WHY[k])}</span><div class="wbar"><i style="width:${c / wmax * 100}%"></i></div><b class="num">${rm2(c)}</b></div>`).join("") : `<p class="sub">${L("Tiada sisa bulan ini.", "No waste this month.")}</p>`}
        ${top.length ? `<h4 class="wh">${L("Paling banyak dibuang", "Most wasted")}</h4>${top.map(([n, o]) => `<div class="wr"><span translate="no">${esc(n)}</span><small class="mute num">${o.q} ${tn(o.k === "drink" ? "cawan" : "pek", o.k === "drink" ? "cups" : "packs")}</small><b class="num">${rm2(o.c)}</b></div>`).join("")}` : ""}
      </div></section></div></div>`;
  };

  const isBoss = () => ["boss", "dev"].includes(me()?.role);
  // ----- menu: live prices + sold out today (21 Dec) -----
  // The app and the POS both charge the Odoo price, so where Odoo has one it is shown here and can only be changed in Odoo.
  let OMENU = null; const nrm = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const pullOdooMenu = () => { if (OMENU || !(window.AMBER_ADMIN || {}).WORKER) return; OMENU = []; fetch(window.AMBER_ADMIN.WORKER + "/menu").then(r => r.ok ? r.json() : Promise.reject()).then(l => { OMENU = Array.isArray(l) ? l : []; if (V.route === "menu") render(); }).catch(() => { setTimeout(() => { OMENU = null; }, 30e3); }); };
  const odooPrice = (name) => { const last = name.split(" ").pop(), names = (name.includes("/") ? name.slice(0, -last.length).split("/").map(f => `${f.trim()} ${last}`) : [name]).map(nrm);
    const ps = (OMENU || []).filter(p => names.includes(nrm(p.base)) || names.includes(nrm(p.app))).map(p => +p.price).filter(x => x > 0); return ps.length ? [Math.min(...ps), Math.max(...ps)] : null; };
  const vMenu = () => {
    pullOdooMenu();
    const bs = branches(), cat = V.mcat || "all", M = D.APP_MENU.map(m => { const o = odooPrice(m.name); return { img: m.img, name: m.name, c: m.cat, price: o ? o[0] : m.price, odoo: o }; });
    const cats = [...new Set(M.map(m => m.c))], list = M.filter(m => cat === "all" || m.c === cat);
    const changed = M.filter(m => !m.odoo && OP.mPrice(m.name) != null && OP.mPrice(m.name) !== m.price).length;
    const outN = (b) => M.filter(m => OP.isOut(b, m.name)).length;
    const CT = { Kopi: ["Kopi", "Coffee"], Matcha: ["Matcha", "Matcha"], Coklat: ["Coklat", "Chocolate"], Frappe: ["Frappe", "Frappe"], Sparkling: ["Sparkling", "Sparkling"] };
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>${L("Menu & harga", "Menu & prices")}</h2><p class="sub">${L("Tanda air yang habis di sini, app pelanggan terus ikut dalam beberapa saat.", "Mark sold-out drinks here and the customer app follows within seconds.")}</p></div><div class="grow"></div>${opsLive()}</div>
    <div class="kpis tk">
      <div class="card kpi"><span class="kl">${L("Air dalam menu", "Drinks on the menu")}</span><b class="num">${M.length}</b><small>${tn(`${cats.length} kategori`, `${cats.length} categories`)}</small></div>
      <div class="card kpi"><span class="kl">${L("Harga ditukar", "Prices changed")}</span><b class="num">${changed}</b><small>${L("dari harga asal", "from the base price")}</small></div>
      <div class="card kpi"><span class="kl">${L("Habis hari ini", "Sold out today")}</span><b class="num">${bs.reduce((a, b) => a + outN(b.id), 0)}</b><small>${bs.length > 1 ? bs.map(b => `${esc(b.name.replace(/^UiTM /, ""))} ${outN(b.id)}`).join(" · ") : L("pulih sendiri esok", "comes back by itself tomorrow")}</small></div>
      <div class="card kpi"><span class="kl">${L("Harga purata", "Average price")}</span><b class="num">${rm2(M.reduce((a, m) => a + (m.odoo ? m.price : OP.mPrice(m.name) ?? m.price), 0) / M.length)}</b><small>${L("satu cawan", "per cup")}</small></div></div>
    <div class="note">${ic("info")}<span>${isBoss() ? L("<b>Harga:</b> app dan POS ikut harga dalam Odoo. Nak tukar? Odoo > Point of Sale > Products. App ikut dalam masa seminit. <b>Habis hari ini:</b> air terus tak boleh dipesan dalam app cawangan itu sampai tengah malam.", "<b>Price:</b> the app and the POS follow the price in Odoo. To change it: Odoo > Point of Sale > Products. The app follows within a minute. <b>Sold out today:</b> the drink can't be ordered in that branch's app until midnight.") : L("<b>Habis hari ini:</b> tanda air yang dah habis. Pelanggan tak boleh pesan air itu dalam app sampai tengah malam. Harga hanya boleh ditukar oleh boss.", "<b>Sold out today:</b> mark drinks that have run out. Customers can't order them in the app until midnight. Only the boss can change prices.")}</span></div>
    <div class="toolbar" style="margin-top:14px"><div class="seg sm" role="group">${[["all", L("Semua", "All")], ...cats.map(c => [c, tn(...(CT[c] || [c, c]))])].map(([k, t]) => `<button data-mcat="${esc(k)}" aria-pressed="${cat === k}">${t}</button>`).join("")}</div></div>
    <div class="mn-g">${list.map(m => { const p = m.odoo ? null : OP.mPrice(m.name), diff = p != null && p !== m.price, anyOut = bs.some(b => OP.isOut(b.id, m.name));
      return `<article class="card mn-c${anyOut ? " out" : ""}"><div class="mn-ph"><img src="../img/sm/${m.img}.webp" alt="" loading="lazy"></div>
        <div class="mn-b"><b translate="no">${esc(m.name)}</b><small class="mute">${tn(...(CT[m.c] || [m.c, m.c]))}</small>
        <div class="mn-p">${m.odoo ? `<b class="num">${m.odoo[0] === m.odoo[1] ? rm2(m.odoo[0]) : `${rm2(m.odoo[0])} – ${rm2(m.odoo[1])}`}</b> <small class="mute">${tn("harga Odoo", "Odoo price")}</small>` : isBoss() ? `<label class="mn-in"><span>RM</span><input type="number" inputmode="decimal" step="0.1" min="0" value="${(p ?? m.price).toFixed(2)}" data-mprice="${esc(m.name)}" aria-label="${esc(L("Harga", "Price"))}"></label>${diff ? `<s class="mute num">${rm2(m.price)}</s><button class="ibtn sm" data-mreset="${esc(m.name)}" title="${esc(L("Guna harga asal", "Use base price"))}" aria-label="${esc(L("Guna harga asal", "Use base price"))}">${ic("x")}</button>` : ""}` : `<b class="num">${rm2(p ?? m.price)}</b>${diff ? ` <s class="mute num">${rm2(m.price)}</s>` : ""}`}</div>
        <div class="mn-o">${bs.map(b => { const o = OP.isOut(b.id, m.name); return `<button class="mn-t${o ? " on" : ""}" data-mout="${esc(m.name)}" data-b="${b.id}" aria-pressed="${o}"><i class="dot" style="--c:${b.color}"></i><span>${bs.length > 1 ? esc(b.name.replace(/^UiTM /, "")) : L("Habis hari ini", "Sold out today")}</span><span class="tog" aria-hidden="true"><i></i></span></button>`; }).join("")}</div>
        ${bs.length > 1 ? `<small class="mute mn-hl">${L("Tanda = habis hari ini", "On = sold out today")}</small>` : ""}</div></article>`; }).join("")}</div>
    <p class="sub" style="margin-top:14px">${L("Gambar, nama dan air baru masih perlu ditukar oleh developer. Promo ada di halaman Promo & kod.", "Photos, names and new drinks still need the developer. Promos are on the Promo & codes page.")}</p></div>`;
  };


  // ----- customer feedback from the app (21 Dec) -----
  const vFeedback = () => {
    const bs = branches().map(b => b.id), all = OP.feedback().filter(f => bs.includes(f.br)), f30 = all.filter(f => f.t > Date.now() - 30 * 864e5);
    const avg = (l) => l.length ? l.reduce((a, f) => a + f.stars, 0) / l.length : 0, filt = V.fbf || "all";
    const list = all.filter(f => filt === "all" ? true : filt === "low" ? f.stars <= 3 && !f.done : filt === "text" ? f.text : true);
    const starRow = (n) => `<span class="fstars" aria-label="${n}/5">${"★".repeat(n)}<i>${"★".repeat(5 - n)}</i></span>`;
    const dist = [5, 4, 3, 2, 1].map(n => [n, f30.filter(f => f.stars === n).length]), dmax = Math.max(1, ...dist.map(x => x[1]));
    return `<div class="view"><div class="toolbar" style="margin-top:4px"><div><h2>${L("Maklum balas", "Feedback")}</h2><p class="sub">${L("Pelanggan beri bintang dan komen dalam app selepas tekan “Dah dapat air”.", "Customers rate and comment in the app after tapping “Got my drink”.")}</p></div><div class="grow"></div>${opsLive()}</div>
    <div class="grid2 fb-top"><section class="card fb-sum"><div class="fb-big"><b class="num">${f30.length ? avg(f30).toFixed(1) : "–"}</b>${starRow(Math.round(avg(f30)))}<small>${tn(`${f30.length} rating, 30 hari`, `${f30.length} ratings, 30 days`)}</small></div>
      <div class="fb-dist">${dist.map(([n, c]) => `<div><span>${n}★</span><div class="wbar"><i style="width:${c / dmax * 100}%;background:${n >= 4 ? "var(--ok)" : n === 3 ? "var(--warn)" : "var(--crit)"}"></i></div><b class="num">${c}</b></div>`).join("")}</div></section>
      <section class="card fb-br"><div class="ch"><div><h3>${L("Ikut cawangan", "By branch")}</h3><p>${L("30 hari", "30 days")}</p></div></div><div class="cb">${branches().map(b => { const l = f30.filter(f => f.br === b.id); return `<div class="wr"><span><i class="dot" style="--c:${b.color}"></i> ${esc(b.name)}</span><span>${l.length ? starRow(Math.round(avg(l))) : `<small class="mute">${L("Belum ada", "None yet")}</small>`}</span><b class="num">${l.length ? avg(l).toFixed(1) : ""}</b></div>`; }).join("")}</div></section></div>
    <section class="card" style="margin-top:16px"><div class="ch"><div><h3>${L("Komen pelanggan", "Customer comments")}</h3></div><div class="grow"></div>
      <div class="seg sm" role="group">${[["all", L("Semua", "All")], ["low", L("Perlu tindakan", "Needs action")], ["text", L("Ada komen", "With comment")]].map(([k, t]) => `<button data-fbf="${k}" aria-pressed="${filt === k}">${t}${k === "low" ? ` <span class="badge num">${all.filter(f => f.stars <= 3 && !f.done).length}</span>` : ""}</button>`).join("")}</div></div>
      <div class="cb fb-l">${list.slice(0, 80).map(f => `<article class="fb-i${f.stars <= 3 && !f.done ? " low" : ""}"><div class="fb-h">${starRow(f.stars)}<span class="mute">${tn(dShort(new Date(f.t + 8 * 3600e3)), dShort(new Date(f.t + 8 * 3600e3)))} ${hmS(f.t)}</span><span><i class="dot" style="--c:${BR[f.br]?.color}"></i> ${esc(BR[f.br]?.name || "")}</span><span class="mute" translate="no">${esc(f.name || "")} · ${esc(f.id || "")}</span></div>
        ${f.text ? `<p translate="no">“${esc(f.text)}”</p>` : ""}<small class="mute" translate="no">${esc((f.items || []).join(", "))}</small>
        ${f.stars <= 3 ? (f.done ? `<span class="chip ok">${ic("check")}${tn(`Selesai · ${f.doneBy || ""}`, `Settled · ${f.doneBy || ""}`)}</span>` : `<button class="btn sec sm" data-fbdone="${esc(f.key)}">${ic("check")}${L("Tanda selesai", "Mark settled")}</button>`) : ""}</article>`).join("") || `<div class="empty-fb">${ic("msg")}<b>${L("Belum ada maklum balas", "No feedback yet")}</b><small>${L("Ia akan muncul di sini sebaik pelanggan beri bintang dalam app.", "It shows up here as soon as a customer rates in the app.")}</small></div>`}</div></section></div>`;
  };

  // ---------- render ----------
  const render = () => {
    shell();
    const m = $("#content");
    const html = V.route === "dashboard" ? vDashboard() : V.route === "stok" ? vStock() : V.route === "order" ? vOrder() : V.route === "tetapan" ? vSettings() : V.route === "umum" ? vAnn() : V.route === "syif" ? vRoster() : V.route === "mohon" ? vReq() : V.route === "hadir" ? vAtt() : V.route === "gaji" ? vPay() : V.route === "pasukan" ? vTeam() : V.route === "kira" ? vKira() : V.route === "tally" ? vTally() : V.route === "resepi" ? vResepi() : V.route === "promo" ? vPromo() : V.route === "ringkasan" ? vNight() : V.route === "log" ? vLog() : V.route === "checklist" ? vCheck() : V.route === "tunai" ? vCash() : V.route === "sisa" ? vWaste() : V.route === "maklum" ? vFeedback() : V.route === "laporan" ? vReport() : V.route === "akses" ? vAccess() : V.route === "menu" ? vMenu() : SOON[V.route] ? vSoon(V.route) : vDashboard();
    m.innerHTML = lockBar() + html;
    const c = $("#chart"); if (c) lineChart(c, V.period === 30 ? 30 : 14);
    const rc = $("#rchart"); if (rc) repChart(rc);
    document.title = `${(TITLES[V.route] || TITLES.dashboard)[0]} · Amber Admin`;
  };
  const route = () => { const r = (location.hash || "#dashboard").slice(1).split("?")[0]; { const m = location.hash.match(/[?&]b=(sa|tp|pa)/); if (m) V.sb = m[1]; } V.route = TITLES[r] ? r : AU.HOME[me()?.role] || "dashboard"; if (SALES_PAGES.includes(V.route) && SL.X.data && Date.now() - SL.X.data.at > 2 * 60e3) loadSales(); if (!AU.can(V.route)) { const h = AU.HOME[me()?.role] || "stok"; if (r && TITLES[r]) toast(L("Halaman ini untuk bos sahaja", "This page is for the boss only"), "lock"); if (location.hash.slice(1) !== h) { location.replace("#" + h); return; } V.route = h; } if (location.hash.includes("low")) V.filter = "warn"; $("#app").classList.remove("drawer"); render(); window.scrollTo({ top: 0 }); };

  // ---------- events ----------
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button,a,[data-br]"); if (!t) { return; }
    if (t.matches("[data-dn]")) { const [k, n] = t.dataset.dn.split("|"); V[k] = +n === 0 ? OP.today() : OP.addDay(V[k] || OP.today(), +n); if (V[k] > OP.today()) V[k] = OP.today(); render(); return; }
    if (t.matches("[data-fbf]")) { V.fbf = t.dataset.fbf; render(); return; }
    if (t.matches("[data-pon]")) { if (!["boss", "dev"].includes(me()?.role)) return; V.pd.on = !V.pd.on; V.pdDirty = 1; render(); return; }
    if (t.matches("[data-pn]")) { V.pd.n = Math.max(1, Math.min(20, (+V.pd.n || 3) + +t.dataset.pn)); V.pdDirty = 1; render(); return; }
    if (t.matches("[data-preset]")) { V.pd = null; V.pdDirty = 0; render(); return; }
    if (t.matches("[data-psave]")) { if (!["boss", "dev"].includes(me()?.role)) return; const d = { on: !!V.pd.on, n: Math.max(1, Math.min(20, +V.pd.n || 3)), title: (V.pd.title || "").trim() || `Beli ${V.pd.n}, percuma 1`, text: (V.pd.text || "").trim() };
      OP.setPromo(d).then(ok => toast(ok ? L("Promo diterbitkan. App terus ikut.", "Promo published. The app follows now.") : L("Disimpan dalam peranti ini sahaja. Semak internet.", "Saved on this device only. Check the internet."), ok ? "check" : "alert"));
      act(`Promo: ${d.on ? "hidup" : "tutup"}, beli ${d.n} percuma 1`, `Promo: ${d.on ? "on" : "off"}, buy ${d.n} get 1 free`, "set"); save(); V.pd = null; V.pdDirty = 0; render(); return; }
    if (t.matches("[data-mcat]")) { V.mcat = t.dataset.mcat; render(); return; }
    if (t.matches("[data-mout]")) { const n = t.dataset.mout, b = t.dataset.b, on = !OP.isOut(b, n); OP.setOut(b, n, on); act(on ? `${n} habis hari ini (${BR[b].name})` : `${n} ada semula (${BR[b].name})`, on ? `${n} sold out today (${BR[b].name})` : `${n} back on (${BR[b].name})`, "stock"); save(); render(); toast(on ? L("Ditanda habis. App terus ikut.", "Marked sold out. The app follows now.") : L("Air ada semula", "Drink is back on")); return; }
    if (t.matches("[data-mreset]")) { const n = t.dataset.mreset; OP.setPrice(n, null); act(`Harga ${n} kembali asal`, `${n} back to base price`, "set"); save(); render(); toast(L("Harga asal digunakan", "Base price restored")); return; }
    if (t.matches("[data-fbdone]")) { OP.settle(t.dataset.fbdone, me()?.name || "Admin"); act("Tanda maklum balas selesai", "Marked feedback settled", "set"); save(); render(); toast(L("Ditanda selesai", "Marked settled")); return; }
    if (t.matches("[data-wdel]")) { if (!t.dataset.sure) { t.dataset.sure = 1; t.classList.add("sure"); toast(L("Tekan sekali lagi untuk padam", "Tap again to delete"), "alert"); return; } const w = OP.O.waste[t.dataset.wdel]; OP.delWaste(t.dataset.wdel); act(`Padam rekod sisa ${w?.name || ""}`, `Deleted waste record ${w?.name || ""}`, "stock"); save(); render(); return; }
    if (t.matches("[data-slmake]")) { SL.setCode(SL.make()); loadSales(1); render(); return; }
    if (t.matches("[data-slcopy]")) { navigator.clipboard?.writeText(t.dataset.slcopy).then(() => toast(L("Kod disalin", "Code copied"))).catch(() => toast(L("Tak dapat salin. Tekan lama pada kod.", "Could not copy. Long-press the code."), "alert")); return; }
    if (t.matches("[data-slsave]")) { const c = $("#slcode").value.trim(); if (!c) return; SL.setCode(c); useSales(); render(); loadSales(1); return; }
    if (t.matches("[data-slcheck]")) { V.rerr = ""; if (SL.X.busy) return; SL.X.err = ""; render(); loadSales(1); return; }
    if (t.matches("[data-slforget]")) { SL.setCode(""); useSales(); render(); toast(L("Kod jualan dibuang", "Sales code removed")); return; }
    if (t.matches("[data-rp]")) { V.rp = +t.dataset.rp; render(); return; }
    if (t.matches("[data-rmet]")) { V.rmet = t.dataset.rmet; render(); return; }
    if (t.matches("[data-rtab]")) { V.rtab = !V.rtab; render(); return; }
    if (t.matches("[data-rsort]")) { V.rsort = t.dataset.rsort; render(); return; }
    if (t.matches("[data-logout]")) { act("Log keluar", "Signed out", "set"); save(); AU.logout(); return; }
    if (t.matches("[data-br]")) { if (LOCK()) return; V.branch = t.dataset.br; localStorage.setItem("amber-admin-br", V.branch); render(); return; }
    if (t.matches("[data-period]")) { V.period = +t.dataset.period; render(); return; }
    if (t.matches("[data-table]")) { V.table = !V.table; render(); return; }
    if (t.matches("[data-filter]")) { V.filter = V.filter === t.dataset.filter && t.dataset.filter !== "all" ? "all" : t.dataset.filter; render(); return; }
    if (t.matches("[data-recv]")) { openSheet(t.dataset.recv, t.dataset.code); return; }
    if (t.matches("[data-close]")) { closeSheet(); return; }
    if (t.matches("[data-sq]")) { SH.q = Math.max(0, (+SH.q || 0) + +t.dataset.sq); drawSheet(); return; }
    if (t.matches("[data-qset]")) { SH.q = +t.dataset.qset; drawSheet(); return; }
    if (t.matches("[data-savestock]")) { saveStock(); return; }
    if (t.matches("[data-drawer]")) { $("#app").classList.toggle("drawer"); $("#scrim").classList.toggle("on", $("#app").classList.contains("drawer")); return; }
    if (t.matches("[data-step]")) { const d = draft(); const v = Math.max(0, (d[t.dataset.b][t.dataset.c] || 0) + +t.dataset.step); d[t.dataset.b][t.dataset.c] = v; save(); render(); return; }
    if (t.matches("[data-del]")) { delete draft()[t.dataset.b][t.dataset.c]; save(); render(); return; }
    if (t.matches("[data-clear]")) { draft()[t.dataset.clear] = {}; save(); render(); return; }
    if (t.matches("[data-resuggest]")) { S.draft = suggest(); save(); render(); toast(L("Cadangan dikira semula ikut stok terkini", "Suggestions recalculated from current stock")); return; }
    if (t.matches("[data-setwa]")) { openWa(); return; }
    if (t.matches("[data-savewa]")) { S.wa = $("#wa2").value.trim(); act(`Tukar nombor WhatsApp ${supplierName()}`, `Changed ${supplierName()} WhatsApp number`, "set"); save(); closeSheet(); render(); toast(L("Nombor disimpan", "Number saved")); return; }
    if (t.matches("[data-send]")) {
      const num = waNum(S.wa); if (!num) { openWa(); return; }
      const txt = msgText(); if (!txt) return;
      const bs = branches().filter(b => Object.keys(draft()[b.id] || {}).length);
      S.hist.unshift({ t: Date.now(), n: bs.reduce((a, b) => a + Object.keys(draft()[b.id]).length, 0), br: bs.map(b => b.id), text: txt }); S.hist = S.hist.slice(0, 50);
      { const n = S.hist[0].n, names = bs.map(b => b.name).join(", "); act(`Hantar order ${n} item ke ${supplierName()} (${names})`, `Sent a ${n}-item order to ${supplierName()} (${names})`, "order"); }
      save();
      window.open(`https://wa.me/${num}?text=${encodeURIComponent(txt)}`, "_blank", "noopener"); render(); return;
    }
    if (t.matches("[data-resend]")) { const h = S.hist.find(x => String(x.t) === t.dataset.resend); const num = waNum(S.wa); if (!h) return; if (!num) { openWa(); return; } window.open(`https://wa.me/${num}?text=${encodeURIComponent(h.text)}`, "_blank", "noopener"); return; }
    if (t.matches("[data-savesettings]")) { S.wa = $("#wa").value.trim(); S.who = $("#who").value.trim(); act("Simpan tetapan", "Saved settings", "set"); save(); render(); toast(L("Tetapan disimpan", "Settings saved")); return; }
    if (t.matches("[data-pin]")) { const a = S.ann.find(x => String(x.id) === t.dataset.pin); a.pin = !a.pin; LV.put(`ann/${a.id}/pin`, a.pin); save(); render(); return; }
    if (t.matches("[data-delann]")) { if (t.dataset.sure) { const a = S.ann.find(x => String(x.id) === t.dataset.delann); S.ann = S.ann.filter(x => x !== a); LV.put(`ann/${a.id}`, null); act(`Padam pengumuman "${a.title}"`, `Deleted announcement "${a.title}"`, "ann"); save(); render(); } else { t.dataset.sure = "1"; t.style.background = "var(--crit-bg)"; t.style.color = "var(--crit)"; toast(L("Tekan sekali lagi untuk padam", "Tap again to delete"), "alert"); } return; }
    if (t.matches("[data-read]")) { const a = S.ann.find(x => String(x.id) === t.dataset.read), n = t.dataset.n; if (a.reads[n]) delete a.reads[n]; else a.reads[n] = Date.now(); LV.put(`ann/${a.id}/reads/${n.replace(/[.#$\[\]\/]/g, "_")}`, a.reads[n] || null); save(); render(); return; }
    if (t.matches("[data-npmake]")) { if (!isBoss() || V.npBusy) return; V.npBusy = 1; t.disabled = true; LG.setup(allPeople(), { ...GU.owners }, SL.code()).then(j => { V.npBusy = 0; if (j.ok) { V.np = j.pins; act("Buat PIN baru untuk semua", "Made new PINs for everyone", "set"); save(); } else toast(L(...LG.why(j.error)), "alert"); render(); }); return; }
    if (t.matches("[data-npcopy]")) { navigator.clipboard?.writeText(pinText(t.dataset.npcopy)).then(() => toast(L("Senarai disalin", "List copied"))).catch(() => toast(L("Tak dapat salin. Buka senarai dan tekan lama.", "Could not copy. Open the list and long-press."), "alert")); return; }
    if (t.matches("[data-npon]")) { const p = $("#npIn").value.trim(); if (!isBoss() || V.npBusy) return; if (p !== V.np.__admin) { toast(L("Itu bukan PIN bos yang baru", "That is not the new boss PIN"), "alert"); return; }
      V.npBusy = 1; t.disabled = true; LG.turnOn(p, SL.code()).then(j => { V.npBusy = 0; if (!j.ok) { toast(L(...LG.why(j.error)), "alert"); render(); } }); return; } // on success this page signs out and asks for the new PIN
    if (t.matches("[data-postann]")) { if (me()?.role === "staff") return; const ti = $("#anT").value.trim(), bo = $("#anB").value.trim(), br = $$("[data-anbr]:checked").map(x => x.value);
      if (!ti || !bo) return toast(L("Isi tajuk dan mesej dulu", "Fill in the title and message first"), "alert"); if (!br.length) return toast(L("Pilih sekurang-kurangnya satu cawangan", "Pick at least one branch"), "alert");
      S.ann.unshift({ id: Date.now(), t: Date.now(), title: ti, body: bo, br, pin: $("#anP").checked, aud: $("[name=anA]:checked")?.value === "sv" ? "sv" : undefined, reads: {} }); LV.put(`ann/${S.ann[0].id}`, S.ann[0]); act(`Hantar pengumuman "${ti}"`, `Posted announcement "${ti}"`, "ann"); save(); render(); toast(L("Pengumuman dihantar", "Announcement posted")); return; }
    if (t.matches("[data-verify]")) { verify(); return; }
    if (t.matches("[data-redeem]")) { const b = V.branch === "all" ? "sa" : V.branch; S.used.unshift({ code: CHK.code, t: Date.now(), b, by: S.who || "Staf" }); const p = S.promos.find(x => x.id === 2); if (p) p.uses++; act(`Guna kod ${CHK.code} (${BR[b].name})`, `Redeemed code ${CHK.code} (${BR[b].name})`, "promo"); CHK = { code: CHK.code, st: "done" }; save(); render(); return; }
    if (t.matches("[data-delpromo]")) { if (t.dataset.sure) { const p = S.promos.find(x => String(x.id) === t.dataset.delpromo); S.promos = S.promos.filter(x => x !== p); act(`Padam promo ${p.name}`, `Deleted promo ${p.name}`, "promo"); save(); render(); toast(L("Promo dipadam", "Promo deleted")); } else { t.dataset.sure = "1"; t.style.background = "var(--crit-bg)"; t.style.color = "var(--crit)"; toast(L("Tekan sekali lagi untuk padam", "Tap again to delete"), "alert"); } return; }
    if (t.matches("[data-tog]")) { const p = S.promos.find(x => String(x.id) === t.dataset.tog); p.on = !p.on; act(`Tukar promo ${p.name}: ${p.on ? "aktif" : "tutup"}`, `Changed promo ${p.name}: ${p.on ? "active" : "off"}`, "promo"); save(); render(); return; }
    if (t.matches("[data-newpromo]")) { openPromo(); return; }
    if (t.matches("[data-savepromo]")) { const name = $("#pN").value.trim(), val = +$("#pV").value || 0, br = $$("[data-pbr]:checked").map(x => x.value);
      if (!name || !val || !br.length) return toast(L("Isi nama, nilai dan cawangan", "Fill in name, value and branch"), "alert");
      S.promos.push({ id: Date.now(), name, code: $("#pC").value.trim().toUpperCase(), kind: $("#pK").value, val, note: $("#pT").value.trim(), br, on: true, uses: 0 }); act(`Buat promo ${name}`, `Created promo ${name}`, "promo"); save(); closeSheet(); render(); toast(L("Promo disimpan", "Promo saved")); return; }
    if (t.matches("[data-copynight]")) { if (!SALES) return; navigator.clipboard?.writeText(nightText()).then(() => toast(L("Teks disalin", "Text copied"))).catch(() => {}); return; }
    if (t.matches("[data-lf]")) { V.lf = t.dataset.lf; render(); return; }
    if (t.matches("[data-hb]")) { V.hb = t.dataset.hb; render(); return; }
    if (t.matches("[data-rqt]")) { V.rqt = t.dataset.rqt; render(); return; }
    if (t.matches("[data-rqf]")) { V.rqf = t.dataset.rqf; render(); return; }
    if (t.matches("[data-tmo]")) { V.tmo = V.tmo === t.dataset.tmo ? null : t.dataset.tmo; render(); return; }
    if (t.matches("[data-annall]")) { V.annAll ||= {}; V.annAll[t.dataset.annall] = !V.annAll[t.dataset.annall]; render(); return; }
    if (t.matches("[data-sb]")) { V.sb = t.dataset.sb; V.tFrom = V.tTo = undefined; render(); return; }
    if (t.matches("[data-kq]")) { const d = (S.cdraft[sBr()] ||= {}), x = (d[t.dataset.kq] ||= { n: "", o: "" }); x.n = Math.max(0, (+x.n || 0) + +t.dataset.d); save(); render(); return; }
    if (t.matches("[data-ko]")) { const d = (S.cdraft[sBr()] ||= {}), x = (d[t.dataset.ko] ||= { n: "", o: "" }), o = kO(x); o[t.dataset.o]++; if (x.n === "") x.n = 0; save(); render(); return; }
    if (t.matches("[data-kox]")) { const d = (S.cdraft[sBr()] ||= {}), x = (d[t.dataset.kox] ||= { n: "", o: "" }), o = kO(x); o[t.dataset.o] = Math.max(0, o[t.dataset.o] - 1); save(); render(); return; }
    if (t.matches("[data-ksave]")) { const b = sBr(), d = S.cdraft[b] || {}, list = D.ITEMS.filter(it => V.kam !== false || !it.am), miss = list.filter(it => kVal(d[it.code]) == null);
      if (miss.length) { toast(L(`${miss.length} item belum dikira. Isi 0 kalau habis.`, `${miss.length} items not counted yet. Enter 0 if empty.`), "alert"); const el = $(`[data-kin="${miss[0].code}"]`); el?.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => el?.focus(), 400); return; }
      const by = $("#kby")?.value || S.who || "Staf"; V.kby = by; const q = {}; list.forEach(it => { q[it.code] = kVal(d[it.code]); S.stock[b][it.code] = q[it.code]; });
      const cn = { id: b + "-" + Date.now(), b, t: Date.now(), by, q }; S.counts.push(cn); S.cdraft[b] = {};
      list.forEach(it => LV.put(`stock/q/${b}/${it.code}`, q[it.code])); LV.put(`stock/counts/${cn.id}`, cn);
      act(`Kira stok penuh ${BR[b].name}: ${list.length} item`, `Full stock count ${BR[b].name}: ${list.length} items`, "stock"); save();
      V.tTo = V.tFrom = undefined; location.hash = "#tally"; toast(L("Kiraan disimpan. Ini perbandingan dengan sistem.", "Count saved. Here is the comparison with the system.")); return; }
    if (t.matches("[data-sold]")) { openSold(); return; }
    if (t.matches("[data-soldclear]")) { $$("[data-sold-d]").forEach(i => i.value = ""); return; }
    if (t.matches("[data-soldsave]")) { const b = sBr(), o = {}; $$("[data-sold-d]").forEach(i => { const n = Math.max(0, Math.round(+i.value || 0)); if (n) o[i.dataset.soldD] = n; }); (S.sold[b] ||= {})[t.dataset.soldsave] = o;
      act(`Masukkan jualan ${BR[b].name}: ${Object.values(o).reduce((a, n) => a + n, 0)} air`, `Entered sales ${BR[b].name}: ${Object.values(o).reduce((a, n) => a + n, 0)} drinks`, "stock"); save(); closeSheet(); render(); toast(L("Jualan disimpan", "Sales saved")); return; }
    if (t.matches("[data-rd]")) { V.rd = t.dataset.rd; render(); if (innerWidth < 900) $(".redit")?.scrollIntoView({ behavior: "smooth" }); return; }
    if (t.matches("[data-rok]")) { const d = t.dataset.rok; S.rok ||= {}; if (S.rok[d]) delete S.rok[d]; else S.rok[d] = Date.now(); act(`${S.rok[d] ? "Sahkan" : "Batal sah"} resepi ${d}`, `${S.rok[d] ? "Confirmed" : "Unconfirmed"} recipe ${d}`, "stock"); save(); render(); return; }
    if (t.matches("[data-radd]")) { const d = curRd(); S.rcp[d].push(["MILK", 0]); save(); render(); return; }
    if (t.matches("[data-rdel]")) { const d = curRd(); S.rcp[d].splice(+t.dataset.rdel, 1); delete S.rok[d]; save(); render(); return; }
    if (t.matches("[data-rreset]")) { const d = t.dataset.rreset; S.rcp[d] = JSON.parse(JSON.stringify(D.RECIPES[d])); delete S.rok[d]; act(`Reset resepi ${d}`, `Reset recipe ${d}`, "stock"); save(); render(); return; }
    if (t.matches("[data-wo]")) { V.wo = t.dataset.wo === "0" ? 0 : (V.wo || 0) + +t.dataset.wo; render(); return; }
    if (t.matches("[data-dd]")) { V.dd = t.dataset.dd === "0" ? 0 : (V.dd || 0) + +t.dataset.dd; render(); return; }
    if (t.matches("[data-mo]")) { V.mo = (V.mo || 0) + +t.dataset.mo; render(); return; }
    if (t.matches("[data-cell]")) { openCell(t.dataset.cell); return; }
    if (t.matches("[data-assign]")) { HR.reload(); const k = t.dataset.k, ids = HR.H.roster[k] ||= [], id = t.dataset.assign, s = SN(id), on = ids.includes(id);
      if (on) ids.splice(ids.indexOf(id), 1); else ids.push(id); HR.save(); window.AMBER_SYNC?.setSlot(k, ids.slice()); act(`${on ? "Buang" : "Letak"} ${s.name} ${on ? "dari" : "dalam"} syif ${keyLbl(k)}`, `${on ? "Removed" : "Put"} ${s.name} ${on ? "from" : "on"} shift ${keyLbl(k)}`, "staf"); save(); openCell(k); render(); $("#scrim").classList.add("on"); return; }
    if (t.matches("[data-unlock]")) { const id = t.dataset.unlock, x = V.locks.find(z => z.id === id); if (!x || !canAdm(x.br) || (!isBoss() && id === "__boss")) return; t.disabled = true; GU.clear(id).then(() => { V.locks = V.locks.filter(z => z.id !== id); act(`Buka akaun disekat: ${x?.name || id}`, `Unlocked account: ${x?.name || id}`, "set"); save(); render(); toast(L("Akaun dibuka. Boleh cuba PIN semula.", "Unlocked. They can try their PIN again.")); }); return; }
    if (t.matches("[data-devbr]")) { if (!isBoss() && !(isBO() && (!t.dataset.devbr || t.dataset.devbr === me().br))) return; GU.setDevBr(t.dataset.devbr); const b = D.BRANCHES.find(z => z.id === t.dataset.devbr); act(`Peranti ini: ${b ? b.name : "semua"}`, `This device: ${b ? b.name : "all"}`, "set"); save(); render(); toast(b ? L(`Peranti ini dikunci untuk ${b.name}`, `This device is tied to ${b.name}`) : L("Peranti ini tunjuk semua cawangan", "This device shows every branch")); return; }
    if (t.matches("[data-mailtest]")) { if (!isBoss()) return; const k = $("#mKey").value.trim(), em = $("#mMail").value.trim(); V.mKey = k; V.mMail = em; if (!k || !em) { toast(L("Isi API key dan emel", "Fill in the API key and email"), "alert"); return; } t.disabled = true;
      GU.sendLink(em, me(), { key: k }).then(() => { toast(L(`Pautan ujian dihantar ke ${em}. Buka dalam browser ini.`, `Test link sent to ${em}. Open it in this browser.`)); act("Hantar pautan emel ujian", "Sent test email link", "set"); save(); }).catch(e => toast(L("Tak dapat hantar: ", "Could not send: ") + (e.message || e), "alert")).finally(() => { t.disabled = false; }); return; }
    if (t.matches("[data-mailoff]")) { if (!isBoss()) return; GU.mailOff().then(() => { act("Tutup pautan emel bos", "Turned off boss email link", "set"); save(); render(); toast(L("Pautan emel ditutup. Bos masuk dengan PIN sahaja.", "Email link off. The boss signs in with the PIN only.")); }); return; }
    if (t.matches("[data-forget]")) { GU.forget(); toast(L("Peranti ini akan minta emel pada log masuk seterusnya.", "This device will ask for the email next sign-in.")); return; }
    if (t.matches("[data-pinlist]")) { V.pinEd = null; pinSheet(); return; }
    if (t.matches("[data-pined]")) { const sx = HR.H.staff.find(x => x.id === t.dataset.pined); if (!(String(t.dataset.pined).startsWith("__") ? isBoss() : canAdm(sx?.br))) return; V.pinEd = t.dataset.pined; pinSheet(); return; }
    if (t.matches("[data-pinx]")) { V.pinEd = null; pinSheet(); return; }
    if (t.matches("[data-pinsave]")) { const id = t.dataset.pinsave, sx = HR.H.staff.find(x => x.id === id); if (!(String(id).startsWith("__") ? isBoss() : canAdm(sx?.br))) return; pinSave(t.dataset.pinsave); return; }
    if (t.matches("[data-pickopen]")) { HR.reload(); window.AMBER_SYNC ? window.AMBER_SYNC.setPickOpen(!HR.H.pickOpen) : (HR.H.pickOpen = !HR.H.pickOpen, HR.save()); act(HR.H.pickOpen ? "Buka pilihan syif awal" : "Tutup pilihan syif", HR.H.pickOpen ? "Opened shift picking early" : "Closed shift picking", "staf"); save(); render(); return; }
    if (t.matches("[data-pickclear]")) { if (!confirm(L("Kosongkan semua syif minggu depan untuk cawangan ini?", "Clear all of next week's shifts for this branch?"))) return; HR.reload(); const br = hrBr(); const ks = HR.weekDays(HR.pickWeek()).flatMap(d => HR.SLOTS.map(sl => HR.key(br, d, sl.id))); ks.forEach(k => { HR.H.roster[k] = []; }); HR.save(); window.AMBER_SYNC?.pushKeys(ks); act(`Kosongkan jadual minggu depan ${BR[br].name}`, `Cleared next week's roster for ${BR[br].name}`, "staf"); save(); render(); return; }
    if (t.matches("[data-autofill]")) { const ws = HR.addDays(HR.weekStart(HR.today()), 7 * (V.wo || 0)); const n = HR.autoFill(ws); HR.save(); window.AMBER_SYNC?.pushKeys(HR.weekDays(ws).flatMap(d => D.BRANCHES.flatMap(b => HR.SLOTS.map(sl => HR.key(b.id, d, sl.id))))); if (n) act(`Isi automatik jadual syif minggu ${dShortBM(ws)} (${n} tempat)`, `Auto-filled shift roster for week of ${dShortBM(ws)} (${n} places)`, "staf"); save(); render(); toast(n ? L(`${n} tempat diisi, ikut jadual kelas`, `${n} places filled around class timetables`) : L("Tiada staf lain yang lapang", "No other staff are free"), n ? "check" : "alert"); return; }
    if (t.matches("[data-sharer]")) { window.open(`https://wa.me/?text=${encodeURIComponent(rosterText())}`, "_blank", "noopener"); return; }
    if (t.matches("[data-swap]")) { const w = HR.H.swaps.find(x => x.id === t.dataset.swap), ok = t.dataset.ok === "1"; w.st = ok ? "lulus" : "tolak";
      if (ok) { const ids = HR.H.roster[w.k] ||= []; const i = ids.indexOf(w.from); if (i >= 0) ids[i] = w.to; else ids.push(w.to); window.AMBER_SYNC?.setSlot(w.k, ids.slice()); }
      HR.save(); HR.shareSwap(w); act(`${ok ? "Lulus" : "Tolak"} tukar syif ${SN(w.from).name} → ${SN(w.to).name} (${keyLbl(w.k)})`, `${ok ? "Approved" : "Rejected"} shift swap ${SN(w.from).name} → ${SN(w.to).name} (${keyLbl(w.k)})`, "staf"); save(); render(); toast(ok ? L("Diluluskan. Jadual syif dikemas kini.", "Approved. Roster updated.") : L("Ditolak. Syif kekal pada nama asal.", "Rejected. The shift stays with the original person.")); return; }
    if (t.matches("[data-leave]")) { const l = HR.H.leave.find(x => x.id === t.dataset.leave), ok = t.dataset.ok === "1", s = SN(l.sid); l.st = ok ? "lulus" : "tolak"; let freed = 0;
      if (ok && l.from) Object.entries(HR.H.roster).forEach(([k, ids]) => { const ds = k.split("|")[1]; if (ds >= l.from && ds <= l.to && ids.includes(l.sid) && ds >= HR.iso(HR.today())) { ids.splice(ids.indexOf(l.sid), 1); freed++; window.AMBER_SYNC?.setSlot(k, ids.slice()); } });
      HR.save(); act(`${ok ? "Lulus" : "Tolak"} ${LK[l.kind][0]} ${s.name}`, `${ok ? "Approved" : "Rejected"} ${LK[l.kind][1]} for ${s.name}`, "staf"); save(); render();
      toast(freed ? L(`Diluluskan. ${freed} syif ${s.name} perlu pengganti.`, `Approved. ${freed} of ${s.name}'s shifts need cover.`) : ok ? L("Diluluskan", "Approved") : L("Ditolak", "Rejected"), freed ? "alert" : "check"); return; }
    if (t.matches("[data-printqr]")) { const w = window.open("", "_blank"); if (w) { w.document.write(`<!DOCTYPE html><title>QR check-in</title><body style="font-family:sans-serif;text-align:center;padding:40px"><img src="${new URL("../img/logo-h-o.png", location.href).href}" style="height:60px"><h1>Check-in staf · ${esc(BR[hrBr()].name)}</h1><div style="width:420px;margin:20px auto">${qrSvgOf(portalURL(`?ci=${hrBr()}&k=${HR.dayCode(hrBr())}`))}</div><p style="font-size:20px">Imbas bila sampai di kaunter · ${esc(dLongBM(D.myNow()))}</p><script>onload=()=>print()<\/script></body>`); w.document.close(); } return; }
    if (t.matches("[data-csv]")) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + payCsv()], { type: "text/csv" })); a.download = "gaji-amber.csv"; a.click(); return; }
    if (t.matches("[data-reset]")) { if (t.dataset.sure) { const wa = S.wa, who = S.who; S = fresh(); S.wa = wa; S.who = who; seedExtras(); HR.reset(); save(); render(); toast(L("Data contoh diset semula", "Sample data reset")); setTimeout(() => location.reload(), 900); } else { t.dataset.sure = "1"; t.lastChild.textContent = L("Tekan sekali lagi untuk sahkan", "Tap again to confirm"); } return; }
  });
  const verify = () => { const c = ($("#vc")?.value || "").trim().toUpperCase().replace(/\s+/g, "").replace(/^MUSANG(?!-)/, "MUSANG-"); if (!c) return;
    const u = S.used.find(x => x.code === c); CHK = { code: c, st: !CODE_RE.test(c) ? "bad" : u ? "used" : "ok", u }; render(); };
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.id === "vc") verify(); });
  // scrim is on only while the sheet or the mobile drawer is open (fixes a stuck blurred page on iPhone)
  const syncScrim = () => { const on = $("#sheet").classList.contains("on") || $("#app").classList.contains("drawer"); $("#scrim").classList.toggle("on", on); };
  new MutationObserver(syncScrim).observe($("#sheet"), { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(syncScrim).observe($("#app"), { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("pageshow", () => { closeSheet(); $("#app").classList.remove("drawer"); syncScrim(); });
  window.addEventListener("hashchange", () => closeSheet());
  document.addEventListener("click", (e) => { if (e.target.closest(".side a")) { $("#app").classList.remove("drawer"); syncScrim(); } });
  $("#scrim").addEventListener("click", () => { closeSheet(); $("#app").classList.remove("drawer"); $("#scrim").classList.remove("on"); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeSheet(); $("#app").classList.remove("drawer"); } });
  document.addEventListener("change", (e) => {
    if (e.target.matches("[data-owner]")) { if (!isBoss()) return; const br = e.target.dataset.owner, id = e.target.value, x = HR.H.staff.find(z => z.id === id), b = D.BRANCHES.find(z => z.id === br);
      GU.setOwner(br, id).then(okk => { act(x ? `Owner ${b.name}: ${x.name}` : `Buang owner ${b.name}`, x ? `${b.name} owner: ${x.name}` : `Removed ${b.name} owner`, "set"); save(); toast(okk ? (x ? L(`${x.name} kini owner ${b.name}`, `${x.name} is now the ${b.name} owner`) : L("Owner dibuang", "Owner removed")) : L("Disimpan di peranti ini sahaja (tiada sambungan)", "Saved on this device only (no connection)")); }); return; }
    const t = e.target;
    if (t.id === "brsel") { V.branch = t.value; localStorage.setItem("amber-admin-br", V.branch); render(); }
    else if (t.id === "shb") { SH.b = t.value; if (SH.kind === "set") SH.q = S.stock[SH.b][SH.code] ?? 0; drawSheet(); }
    else if (t.id === "shi") { SH.code = t.value; if (SH.kind === "set") SH.q = S.stock[SH.b][SH.code] ?? 0; drawSheet(); }
    else if (t.matches("[data-rate]")) { const s = HR.H.staff.find(x => x.id === t.dataset.rate); s.rate = Math.max(0, +t.value || 0); HR.save(); act(`Tukar kadar ${s.name}: RM${s.rate}/jam`, `Changed ${s.name}'s rate: RM${s.rate}/h`, "staf"); save(); render(); }
    else if (t.matches("[data-kin]")) { const d = (S.cdraft[sBr()] ||= {}), x = (d[t.dataset.kin] ||= { n: "", o: "" }); const v = t.value.trim().replace(",", "."); x.n = v === "" ? "" : Math.max(0, Math.floor(+v || 0)); save(); render(); }
    else if (t.matches("[data-kam]")) { V.kam = t.checked; render(); }
    else if (t.id === "tF") { V.tFrom = +t.value; if ((V.tTo ?? 1e9) < V.tFrom) V.tTo = V.tFrom; render(); }
    else if (t.id === "tT") { V.tTo = +t.value; if ((V.tFrom ?? 0) > V.tTo) V.tFrom = Math.max(0, V.tTo - 1); render(); }
    else if (t.matches("[data-rc]")) { const d = curRd(); S.rcp[d][+t.dataset.rc][0] = t.value; delete S.rok[d]; save(); render(); }
    else if (t.matches("[data-rq]")) { const d = curRd(); S.rcp[d][+t.dataset.rq][1] = Math.max(0, +t.value || 0); delete S.rok[d]; save(); render(); }
    else if (t.matches("[data-qty]")) { draft()[t.dataset.b][t.dataset.c] = Math.max(0, +t.value || 0); save(); render(); }
    else if (t.matches("[data-mprice]")) { if (!isBoss()) return; const n = t.dataset.mprice, base = D.APP_MENU.find(m => m.name === n)?.price, v = Math.round((+String(t.value).replace(",", ".") || 0) * 100) / 100; if (!(v > 0) || v === base) OP.setPrice(n, null); else if (v > 99) { toast(L("Harga tak masuk akal", "That price looks wrong"), "alert"); render(); return; } else OP.setPrice(n, v); act(`Harga ${n}: RM${(v > 0 ? v : base).toFixed(2)}`, `${n} price: RM${(v > 0 ? v : base).toFixed(2)}`, "set"); save(); toast(L("Harga disimpan. App terus ikut.", "Price saved. The app follows now.")); setTimeout(() => { const y = window.scrollY; render(); window.scrollTo(0, y); }, 350); }
    else if (t.matches("[data-add]") && t.value) { const it = ITEM[t.value], have = S.stock[t.dataset.add][t.value] ?? 0; draft()[t.dataset.add][t.value] = Math.max(1, Math.ceil(it.full - have)); save(); render(); }
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.matches("[data-pf]") && V.pd) { V.pd[t.dataset.pf] = t.value; V.pdDirty = 1; const b = $("[data-psave]"); if (b) b.disabled = false; const pv = $(".pe-card " + (t.dataset.pf === "title" ? "b" : "p")); if (pv) pv.textContent = t.value; return; }
    if (t.id === "tq") { V.tq = t.value; const pos = t.selectionStart; render(); const n = $("#tq"); n.focus(); n.setSelectionRange(pos, pos); }
    else if (t.id === "q") { V.q = t.value; const pos = t.selectionStart; render(); const n = $("#q"); n.focus(); n.setSelectionRange(pos, pos); }
    else if (t.closest(".bigstep")) { SH.q = t.value; const p = $("#sheet .preview"); if (p) { const it = ITEM[SH.code], have = S.stock[SH.b][SH.code] ?? 0, after = SH.kind === "in" ? have + (+SH.q || 0) : (+SH.q || 0), s = st(after, it); p.className = "preview " + (s === "ok" ? "" : s); p.innerHTML = `${ic(ST[s][2])}<span>${esc(L("Stok selepas ini:", "Stock after this:"))} <b class="num">${pk(after)}</b> ${esc(L(it.unit, window.AMBER_T[it.unit] || it.unit))} · ${esc(L(ST[s][0], ST[s][1]))}</span>`; p.querySelector("span").setAttribute("translate", "no"); } }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.id === "pinIn" && V.pinEd) { e.preventDefault(); pinSave(V.pinEd); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches?.("[data-mprice]")) { e.preventDefault(); e.target.blur(); } });
  document.addEventListener("amber-lang", () => render());
  let opsT; document.addEventListener("amber-ops", () => { clearTimeout(opsT); opsT = setTimeout(() => { if (["checklist", "tunai", "sisa", "laporan", "maklum", "menu", "promo"].includes(V.route) && !document.activeElement?.matches?.("[data-pf]") && !document.querySelector("#sheet.on") && !(V.route === "menu" && document.activeElement?.matches("[data-mprice]")) && me()) { const y = window.scrollY; render(); window.scrollTo(0, y); } }, 300); });
  document.addEventListener("amber-sync", () => { if (["syif", "pasukan", "gaji", "hadir"].includes(V.route) && !document.querySelector("#sheet.on")) render(); });
  window.addEventListener("storage", (e) => { if (e.key === HR.KEY) { HR.reload(); if (["syif", "pasukan", "gaji", "hadir"].includes(V.route)) render(); } });
  let rz; window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { const c = $("#chart"); if (c) lineChart(c, V.period === 30 ? 30 : 14); const rc = $("#rchart"); if (rc) repChart(rc); }, 150); });
  window.addEventListener("hashchange", route);

  document.addEventListener("amber-mail-ok", () => { toast(L("Pautan emel bos dah hidup.", "Boss email link is on.")); if (V.route === "tetapan") render(); });
  const boot = () => { applyUser(); route(); loadSales(); pullLocks(); setInterval(() => { if (!document.hidden) pullLocks(); }, 15e3); setInterval(() => { if (V.route === "tetapan" && V.locks.length && !document.activeElement?.matches?.("input")) { const y = window.scrollY; render(); window.scrollTo(0, y); } }, 1000); if (me()) act(`Log masuk (${AU.ROLE[me().role][0]})`, `Signed in (${AU.ROLE[me().role][1]})`, "set"), save(); };
  if (me()) boot(); else AU.gate(() => boot());
  setInterval(() => { if (!document.hidden && SL.code() && SALES_PAGES.includes(V.route)) loadSales(); }, 2 * 60e3);
})();
