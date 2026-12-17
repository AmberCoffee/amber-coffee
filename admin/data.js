/* Amber Admin: master data + SAMPLE numbers.
   Everything marked SAMPLE is made up so the screens can be seen before Odoo is connected.
   When ODOO_API (config.js) is set, the dashboard and stock read real data from the worker instead. */
(() => {
  // Branches. Colours checked for colour-blind safety (orange / blue / green).
  const BRANCHES = [
    { id: "sa", name: "Shah Alam", full: "Kolej Delima 3, UiTM Shah Alam", color: "#D64614", base: 185 },
    { id: "tp", name: "Tapah", full: "UiTM Kampus Tapah, Perak", color: "#0B8DB8", base: 115 },
    { id: "pa", name: "Puncak Alam", full: "UiTM Kampus Puncak Alam", color: "#7F9A1F", base: 145 }
  ];

  // Ingredients, from stok/resepi-dan-stok-amber.xlsx (draft: owner still to confirm levels).
  // [code, name BM, name EN, pack BM, pack EN, unit word BM, alert level (packs), full level (packs), group]
  const ITEMS = [
    ["BJ-KOPI", "Biji kopi espresso", "Espresso beans", "Beg 1 kg", "1 kg bag", "beg", 2, 6, "kopi"],
    ["SUSU-SEGAR", "Susu segar", "Fresh milk", "Kotak 1 L", "1 L carton", "kotak", 12, 36, "susu"],
    ["SUSU-PEKAT", "Susu pekat manis", "Sweetened condensed milk", "Tin 500 g", "500 g tin", "tin", 3, 8, "susu"],
    ["MADU", "Madu", "Honey", "Botol 1 kg", "1 kg bottle", "botol", 1, 3, "sirap"],
    ["SY-CARAMEL", "Sirap caramel", "Caramel syrup", "Botol 750 ml", "750 ml bottle", "botol", 1, 3, "sirap"],
    ["SY-HAZELNUT", "Sirap hazelnut", "Hazelnut syrup", "Botol 750 ml", "750 ml bottle", "botol", 1, 3, "sirap"],
    ["SY-VANILLA", "Sirap vanilla", "Vanilla syrup", "Botol 750 ml", "750 ml bottle", "botol", 1, 3, "sirap"],
    ["SOS-SCARAMEL", "Sos salted caramel", "Salted caramel sauce", "Botol 1 L", "1 L bottle", "botol", 1, 2, "sirap"],
    ["SY-CHERRY", "Sirap cherry", "Cherry syrup", "Botol 750 ml", "750 ml bottle", "botol", 1, 2, "sirap"],
    ["SERBUK-COKLAT", "Serbuk coklat premium", "Premium cocoa powder", "Pek 1 kg", "1 kg pack", "pek", 2, 6, "serbuk"],
    ["SERBUK-COKLAT-AU", "Serbuk coklat Australia", "Australian cocoa powder", "Pek 1 kg", "1 kg pack", "pek", 1, 4, "serbuk"],
    ["MATCHA", "Serbuk matcha", "Matcha powder", "Pek 100 g", "100 g pack", "pek", 3, 8, "serbuk"],
    ["PURI-STRAWBERI", "Puri strawberi", "Strawberry purée", "Botol 1 kg", "1 kg bottle", "botol", 1, 3, "sirap"],
    ["BASE-FRAPPE", "Serbuk asas frappe", "Frappe base powder", "Pek 1 kg", "1 kg pack", "pek", 1, 3, "serbuk"],
    ["KRIM-PUTAR", "Krim putar", "Whipped cream", "Kotak 1 kg", "1 kg box", "kotak", 1, 3, "susu"],
    ["AIR-SODA", "Air soda", "Soda water", "Botol 1.5 L", "1.5 L bottle", "botol", 4, 12, "sirap"],
    ["SY-YUZU", "Sirap yuzu", "Yuzu syrup", "Botol 750 ml", "750 ml bottle", "botol", 1, 2, "sirap"],
    ["SY-MANGO", "Sirap mangga", "Mango syrup", "Botol 750 ml", "750 ml bottle", "botol", 1, 2, "sirap"],
    ["SY-PEACH", "Sirap pic", "Peach syrup", "Botol 750 ml", "750 ml bottle", "botol", 1, 2, "sirap"],
    ["SY-STRAWBERI", "Sirap strawberi", "Strawberry syrup", "Botol 750 ml", "750 ml bottle", "botol", 1, 2, "sirap"],
    ["SY-LAICI", "Sirap laici", "Lychee syrup", "Botol 750 ml", "750 ml bottle", "botol", 1, 2, "sirap"],
    ["SY-KIWI", "Sirap kiwi", "Kiwi syrup", "Botol 750 ml", "750 ml bottle", "botol", 1, 2, "sirap"],
    ["CAWAN-16", "Cawan plastik 16 oz", "16 oz plastic cups", "Pek 50", "Pack of 50", "pek", 4, 12, "pek"],
    ["PENUTUP-RATA", "Penutup rata", "Flat lids", "Pek 50", "Pack of 50", "pek", 3, 8, "pek"],
    ["PENUTUP-KUBAH", "Penutup kubah", "Dome lids", "Pek 50", "Pack of 50", "pek", 2, 5, "pek"],
    ["STRAW", "Straw", "Straws", "Pek 100", "Pack of 100", "pek", 2, 6, "pek"]
  ].map(([code, name, en, pack, packEn, unit, alert, full, group]) => ({ code, name, en, pack, packEn, unit, alert, full, group }));

  const GROUPS = { kopi: "Kopi", susu: "Susu & krim", sirap: "Sirap & sos", serbuk: "Serbuk", pek: "Cawan & pembungkus" };

  // Drinks (same names, photos and prices as the app).
  const DRINKS = [
    ["signature-amber-latte", "Signature Amber Latte", 11.9, 15], ["spanish-latte", "Spanish Latte", 9.9, 11],
    ["honey-matcha-latte", "Honey Matcha Latte", 11.9, 9], ["strawberry-chocolate-frappe", "Strawberry Chocolate Frappe", 12.9, 7],
    ["flavoured-latte", "Caramel / Hazelnut / Vanilla Latte", 10.9, 8], ["mocha", "Mocha", 11.9, 6],
    ["salted-caramel-macchiato", "Salted Caramel Macchiato", 11.9, 6], ["matcha-latte", "Matcha Latte", 9.9, 6],
    ["chocolate", "Signature Chocolate", 7.9, 6], ["australian-chocolate", "Australian Chocolate", 6.9, 5],
    ["sparkling-strawberry-lychee", "Sparkling Strawberry Lychee", 6.9, 4], ["cafe-latte", "Cafe Latte", 8.9, 4],
    ["americano", "Americano", 5.9, 4], ["strawberry-matcha-latte", "Strawberry Matcha Latte", 11.9, 4],
    ["sparkling-mango", "Sparkling Mango", 6.9, 3], ["mocha-frappe", "Mocha Frappe", 11.9, 3]
  ].map(([img, name, price, w]) => ({ img, name, price, w }));

  // Shop hours (Malaysia time): every day 4:30pm, close 11pm, Sat/Sun 11:30pm.
  const HOURS = { open: 16.5, close: 23, closeWeekend: 23.5 };

  // ---------- SAMPLE generator (seeded, so numbers stay the same on every refresh) ----------
  const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  // Malaysia "now"
  const myNow = () => new Date(Date.now() + 8 * 3600e3); // read with getUTC*
  const dayKey = (d) => d.toISOString().slice(0, 10);

  // sales for one branch on one day: { rm, cups, app, appRm }
  const daySales = (b, d, frac = 1) => {
    const r = rng(hash(b.id + dayKey(d)));
    const wd = d.getUTCDay(); // 0 Sun
    const dowF = [0.78, 1.05, 1.0, 1.08, 1.12, 0.86, 0.74][wd];
    const trend = 1 + (d.getUTCDate() % 9) * 0.008;
    const cups = Math.round(b.base * dowF * trend * (0.86 + r() * 0.28) * frac);
    const avg = 9.4 + r() * 1.4;
    const app = Math.round(cups * (0.17 + r() * 0.09));
    return { rm: Math.round(cups * avg * 10) / 10, cups, app, appRm: Math.round(app * (avg + 1.6) * 10) / 10 };
  };

  // fraction of today's trading hours already passed
  const openFrac = (now = myNow()) => {
    const h = now.getUTCHours() + now.getUTCMinutes() / 60, wd = now.getUTCDay();
    const close = wd === 0 || wd === 6 ? HOURS.closeWeekend : HOURS.close;
    if (h < HOURS.open) return 0; if (h >= close) return 1;
    return (h - HOURS.open) / (close - HOURS.open);
  };

  // SAMPLE starting stock (packs) per branch: some items low on purpose so the alerts can be seen
  const sampleStock = () => {
    const out = {};
    BRANCHES.forEach(b => {
      const r = rng(hash("stock-" + b.id)); out[b.id] = {};
      ITEMS.forEach((it, i) => {
        const roll = r();
        let q;
        if (roll < 0.07) q = 0;
        else if (roll < 0.27) q = Math.max(0, Math.round((it.alert * (0.4 + r() * 0.6)) * 2) / 2);
        else q = Math.round((it.alert + 0.5 + r() * (it.full - it.alert)) * 2) / 2;
        out[b.id][it.code] = q;
      });
    });
    return out;
  };

  const NAMES = ["Aina", "Haziq", "Farah", "Danish", "Syafiq", "Nurul", "Irfan", "Balqis", "Hakim", "Sofea", "Amirah", "Luqman"];
  const sampleAppOrders = (now = myNow()) => {
    const r = rng(hash("orders" + dayKey(now)));
    const out = []; let t = now.getTime() - 8 * 3600e3 - 9 * 60e3;
    for (let i = 0; i < 9; i++) {
      const b = BRANCHES[Math.floor(r() * 3)], n = 1 + Math.floor(r() * 3), items = [];
      let total = 0;
      for (let k = 0; k < n; k++) { const d = DRINKS[Math.floor(r() * 8)], q = 1 + Math.floor(r() * 2); items.push([q, d.name]); total += q * d.price; }
      const pay = r() < 0.55 ? "Online" : r() < 0.7 ? "QR" : "Tunai";
      out.push({ id: "AMB-" + (48210 - i * 7 - Math.floor(r() * 5)), name: NAMES[Math.floor(r() * NAMES.length)], branch: b.id, items, total: Math.round((total + 2) * 10) / 10, pay, time: t, status: i < 2 ? "baru" : i < 4 ? "buat" : "siap" });
      t -= (14 + r() * 50) * 60e3;
    }
    return out;
  };

  window.AMBER_DATA = { BRANCHES, ITEMS, GROUPS, DRINKS, HOURS, myNow, dayKey, daySales, openFrac, sampleStock, sampleAppOrders, rng, hash };

  // English names for the ingredient + pack words (used by the BM/EN switch)
  const T = window.AMBER_T = window.AMBER_T || {};
  ITEMS.forEach(it => { T[it.name] = it.en; T[it.pack] = it.packEn; });
  Object.assign(T, { beg: "bags", kotak: "cartons", tin: "tins", botol: "bottles", pek: "packs" });
})();
