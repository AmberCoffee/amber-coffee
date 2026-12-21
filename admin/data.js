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

  // STOCK MASTER (owner's sheet, UiTM Tapah, 17 Dec 2026): same item list for every branch.
  // [code, name, category, pack as written in the sheet, min (packs), max (packs), cost per pack RM, Tapah stock 17 Dec,
  //  recipe units in one pack, recipe unit]  -> min = alert level, max = full level ("isi sampai")
  const CATS = [ // key, label, tone (icon colour), general expense?
    ["cp", "Coffee & Powder", "kopi"], ["pk", "Packaging", "pek"], ["ds", "Dairy & Sweetener", "susu"], ["rtd", "Ready to Drink", "susu"],
    ["sc", "Sauce", "sirap"], ["sy", "Syrup", "sirap"], ["fd", "Fruit Mix - Davinci", "serbuk"], ["fm", "Fruit Mix - Monin", "serbuk"],
    ["hs", "Hygiene & Safety", "pek", 1], ["kb", "Kebersihan", "pek", 1], ["pa", "Packaging (am)", "pek", 1], ["ps", "POS & Stationary", "pek", 1]
  ];
  // tp = Tapah count from the owner's latest stock sheet (21 Dec); cost = sheet value / count where count > 0, else the earlier price
  const ITEMS = [
    ["BEAN", "Coffee Bean, Butter Creamy", "cp", "1 kg", 5, 20, 60.5, 1.5, 1000, "g"],
    ["MATCHA-Y", "Matcha Yamama", "cp", "500 g", 2, 4, 148, 1, 500, "g"],
    ["CHOC-B", "Chocolate Belagio Powder", "cp", "1 kg", 7, 15, 39.95, 1.5, 1000, "g"],
    ["CHOC-C", "Chocolate Creme Powder", "cp", "1 kg", 5, 15, 39.95, 4, 1000, "g"],
    ["MATCHA-P", "Matcha Powder", "cp", "1 kg", 5, 10, 41.65, 13, 1000, "g"],
    ["CUP-PP", "Paper Cup Printing", "pk", "1000 pcs", 0, 1, 330, 1, 1000, "pcs"],
    ["CUP-PL", "Plastic Cup Printing", "pk", "1000 pcs", 1, 3, 330, 0, 1000, "pcs"],
    ["STRAW", "Straw B (besar)", "pk", "100 pcs", 5, 15, 4.6, 0, 100, "pcs"],
    ["LID-F", "Penutup Lid", "pk", "50 pcs", 10, 30, 5, 0, 50, "pcs"],
    ["LID-D", "Penutup Dome", "pk", "50 pcs", 10, 30, 7, 0, 50, "pcs"],
    ["MILK", "Fresh Milk (1Lx12)", "ds", "1 ctn", 2, 10, 67.5, 1, 12000, "ml"],
    ["CONDENSED", "Condensed Milk - Gold Coin", "ds", "1 tin", 3, 10, 3.1, 5, 390, "ml"],
    ["EVAP", "Evaporated Milk - Gold Coin", "ds", "1 tin", 3, 10, 2.93, 0, 390, "ml"], // added 18 Dec for susu cham; owner price 21 Dec RM2.93
    ["HONEY", "Honey CED", "ds", "500 ml", 5, 10, 12.5, 2, 500, "ml"], // owner 21 Dec: RM17.50 per 1 kg jar (~700 ml), so ~RM12.50 per 500 ml
    ["SUGAR", "Tian Sugar", "ds", "3 L", 1, 3, 19.9, 0.5, 3000, "ml"],
    ["FN-SPARK", "F&N Sparkling (325ml x24)", "rtd", "1 ctn", 3, 6, 35, 3.5, 7800, "ml"],
    ["SPRITZER", "Mineral Spritzer (1Lx12)", "rtd", "1 ctn", 2, 3, 29.8, 2, 12000, "ml"],
    ["SAUCE-SC", "Salted Caramel Drizzle", "sc", "2 L", 1, 2, 65, 0.5, 2000, "ml"],
    ["SAUCE-CH", "Chocolate Sauce Cather", "sc", "2 L", 1, 3, 61.8, 1.5, 2000, "ml"],
    ["SY-VANILLA", "Vanilla", "sy", "750 ml", 4, 8, 39, 2, 750, "ml"],
    ["SY-CARAMEL", "Caramel", "sy", "750 ml", 3, 6, 39, 0, 750, "ml"],
    ["SY-HAZELNUT", "Hazelnut", "sy", "750 ml", 3, 6, 39, 0, 750, "ml"],
    ["SY-APPLE", "Green Apple", "sy", "750 ml", 3, 6, 39, 2, 750, "ml"],
    ["SY-LYCHEE", "Lychee", "sy", "750 ml", 3, 6, 39, 1, 750, "ml"],
    ["SY-MENTA", "Menta Cobana", "sy", "750 ml", 2, 4, 39, 1, 750, "ml"],
    ["FD-STRAW", "Strawberry", "fd", "1 L", 12, 18, 53.3, 2, 1000, "ml"],
    ["FD-MANGO", "Mango", "fd", "1 L", 6, 12, 53.3, 1, 1000, "ml"],
    ["FD-BERRY", "Mixed Berry", "fd", "1 L", 1, 3, 53.3, 2, 1000, "ml"],
    ["FM-KIWI", "Kiwi", "fm", "1 L", 2, 4, 57, 1, 1000, "ml"],
    ["FM-YUZU", "Yuzu", "fm", "1 L", 2, 4, 71, 2, 1000, "ml"],
    ["FM-PEACH", "Peach", "fm", "1 L", 2, 4, 57, 1, 1000, "ml"],
    ["AM-MASK", "Face Mask - 50 pcs", "hs", "1 kotak", 2, 5, 9.3, 1],
    ["AM-GLOVE", "Sarung Tangan - 100pcs", "hs", "1 kotak", 2, 5, 13.8, 1.5],
    ["AM-SPONGE", "Sponge Pencuci", "kb", "1", 1, 2, 2, 5],
    ["AM-SANI", "Hand Sanitizer", "kb", "1 botol", 2, 4, 0, 0],
    ["AM-DISH", "Sabun basuh Pinggan Cecair - 800ml", "kb", "1 botol", 2, 4, 6.1, 0.5],
    ["AM-HAND", "Sabun basuh Tangan - 500ml", "kb", "1 botol", 2, 4, 4.2, 2],
    ["AM-BAGL", "Plastik Sampah Besar", "kb", "1 pack", 3, 6, 5.8, 7],
    ["AM-BAGB", "Plastik Sampah Bean", "kb", "1 pack", 3, 6, 2.2, 3],
    ["AM-SPRAYT", "Spray Meja", "kb", "2 botol", 2, 4, 14.9, 0.5],
    ["AM-SPRAYS", "Spray Serai", "kb", "1 botol", 2, 3, 9.9, 1],
    ["AM-FLOOR", "Sabun Lantai 3L", "kb", "1 botol", 2, 3, 18, 2],
    ["AM-TISC", "Tissue customer premier", "kb", "4 kotak", 3, 6, 6.1, 1],
    ["AM-TISS", "Tissue staff royal gold 500s", "kb", "1", 3, 6, 9.9, 0],
    ["AM-CARRY", "Plastic Carrier", "pa", "160pcs", 6, 10, 3.9, 6],
    ["AM-PDEL", "Paper Delivery", "pa", "500pcs", 2, 5, 8.1, 2],
    ["AM-MARK", "Marker Pen Permanent", "ps", "1", 3, 5, 3.8, 2],
    ["AM-TAPE", "Transparent Tape", "ps", "1", 1, 2, 0, 1],
    ["AM-RUBBER", "Rubber Band", "ps", "1 set", 1, 2, 0, 1],
    // 21 Dec: items seen on the Shah Alam (17/12) and Puncak Alam sheets that Tapah's master did not have (Tapah count 0 = unknown). alert 0 until the owner sets levels
    ["TEA888", "888 Tea & Coffee - Thai Coffee", "cp", "650 g", 0, 2, 23.9, 0, 650, "g"],
    ["SAUCE-HZ", "Hazelnut Sauce Catcher", "sc", "1 L", 0, 2, 39, 0, 1000, "ml"],
    ["SAUCE-PI", "Pistachio Sauce Catcher", "sc", "1 L", 0, 2, 90, 0, 1000, "ml"],
    ["FD-BANANA", "Banana Puree", "fd", "750 ml", 0, 3, 31.2, 0, 750, "ml"],
    ["WHIP", "Whipped Cream Anchor", "ds", "1 L", 0, 3, 26.5, 0, 1000, "ml"],
    ["CREAM-CH", "Cream Charger MOSA", "ds", "1 kotak", 0, 12, 0, 0],
    ["STRAW-S", "Straw S (kecil)", "pk", "100 pcs", 0, 10, 3, 0, 100, "pcs"],
    ["LID-H", "Penutup Hot Cup", "pk", "50 pcs", 0, 20, 6, 0, 50, "pcs"], // ESTIMATE ~RM0.12 each (owner 21 Dec: ask Mirul; use wholesale market price)
    ["AM-BAGM", "Plastik Sampah Sederhana (25 pcs)", "kb", "1 roll", 0, 4, 2.95, 0]
  ].map(([code, name, cat, pack, min, max, cost, tp, size, ru]) => {
    const c = CATS.find(x => x[0] === cat);
    const unit = /ctn|kotak/.test(pack) ? "kotak" : /tin/.test(pack) ? "tin" : /ml|L$|botol/.test(pack) ? "botol" : /set/.test(pack) ? "set" : pack === "1" ? "unit" : "pek";
    return { code, name, en: name, cat, group: cat, tone: c[2], am: !!c[3], pack, packEn: pack, unit, alert: min, full: max, cost, tp, size: size || 0, ru: ru || "" };
  });
  const GROUPS = Object.fromEntries(CATS.map(c => [c[0], c[1]]));
  const CATINFO = Object.fromEntries(CATS.map(c => [c[0], { label: c[1], tone: c[2], am: !!c[3] }]));

  // RECIPES: ANGGARAN (estimates) for a 16 oz cup until the owner sends the drink SOPs. Editable in Admin (Resepi).
  // drink -> [[item code, quantity in recipe units (g / ml / pcs)]]
  const CUP = [["CUP-PL", 1], ["LID-F", 1], ["STRAW", 1]], CUPD = [["CUP-PL", 1], ["LID-D", 1], ["STRAW", 1]];
  const EST = {
    "Signature Amber Latte": [["BEAN", 18], ["MILK", 200], ["HONEY", 15], ...CUP],
    "Caramel Latte": [["BEAN", 18], ["MILK", 200], ["SY-CARAMEL", 20], ...CUP],
    "Hazelnut Latte": [["BEAN", 18], ["MILK", 200], ["SY-HAZELNUT", 20], ...CUP],
    "Vanilla Latte": [["BEAN", 18], ["MILK", 200], ["SY-VANILLA", 20], ...CUP],
    "Mocha": [["BEAN", 18], ["CHOC-B", 20], ["MILK", 180], ...CUP],
    "Salted Caramel Macchiato": [["BEAN", 18], ["MILK", 200], ["SAUCE-SC", 20], ...CUP],
    "Spanish Latte": [["BEAN", 18], ["MILK", 170], ["CONDENSED", 30], ...CUP],
    "Cappuccino": [["BEAN", 18], ["MILK", 180], ...CUP],
    "Cafe Latte": [["BEAN", 18], ["MILK", 200], ...CUP],
    "Americano": [["BEAN", 18], ["SPRITZER", 200], ...CUP],
    "Honey Matcha Latte": [["MATCHA-Y", 4], ["MILK", 200], ["HONEY", 15], ...CUP],
    "Matcha Latte": [["MATCHA-P", 20], ["MILK", 200], ...CUP],
    "Strawberry Matcha Latte": [["MATCHA-P", 20], ["MILK", 180], ["FD-STRAW", 30], ...CUP],
    "Signature Chocolate": [["CHOC-B", 30], ["MILK", 200], ...CUP],
    "Australian Chocolate": [["CHOC-C", 30], ["MILK", 200], ...CUP],
    "Hazelnut Chocolate": [["CHOC-B", 30], ["MILK", 180], ["SY-HAZELNUT", 20], ...CUP],
    "Caramel Chocolate": [["CHOC-B", 30], ["MILK", 180], ["SY-CARAMEL", 20], ...CUP],
    "Vanilla Chocolate": [["CHOC-B", 30], ["MILK", 180], ["SY-VANILLA", 20], ...CUP],
    "Blackforest Chocolate": [["CHOC-B", 30], ["MILK", 180], ["FD-BERRY", 25], ...CUP],
    "Strawberry Chocolate": [["CHOC-B", 30], ["MILK", 180], ["FD-STRAW", 30], ...CUP],
    "Mocha Frappe": [["BEAN", 18], ["CHOC-B", 25], ["MILK", 150], ["SAUCE-CH", 10], ...CUPD],
    "Matcha Frappe": [["MATCHA-P", 25], ["MILK", 150], ["SUGAR", 15], ...CUPD],
    "Hazelnut Choc Frappe": [["CHOC-B", 25], ["SY-HAZELNUT", 20], ["MILK", 150], ["SAUCE-CH", 10], ...CUPD],
    "Strawberry Chocolate Frappe": [["CHOC-B", 25], ["FD-STRAW", 30], ["MILK", 150], ["SAUCE-CH", 10], ...CUPD],
    "Double Chocolate Frappe": [["CHOC-B", 25], ["CHOC-C", 15], ["MILK", 150], ["SAUCE-CH", 15], ...CUPD],
    "Strawberry Matcha Frappe": [["MATCHA-P", 25], ["FD-STRAW", 30], ["MILK", 150], ...CUPD],
    "Sparkling Honey Yuzu": [["FM-YUZU", 30], ["HONEY", 10], ["FN-SPARK", 200], ...CUP],
    "Sparkling Mango": [["FD-MANGO", 35], ["FN-SPARK", 200], ...CUP],
    "Sparkling Peach": [["FM-PEACH", 35], ["FN-SPARK", 200], ...CUP],
    "Sparkling Strawberry Lychee": [["FD-STRAW", 20], ["SY-LYCHEE", 15], ["FN-SPARK", 200], ...CUP],
    "Sparkling Kiwi": [["FM-KIWI", 35], ["FN-SPARK", 200], ...CUP]
  };
  // 18 Dec: owner's SOP sheets (sop.js) replace the estimates; drinks without an SOP keep the estimate.
  const SOPR = (window.AMBER_SOP || {}).RECIPES || {};
  const RECIPES = Object.assign({}, EST, SOPR);
  const FROM_SOP = Object.keys(SOPR).filter(n => n in EST);
  const RCAT = { Kopi: ["Signature Amber Latte", "Caramel Latte", "Hazelnut Latte", "Vanilla Latte", "Mocha", "Salted Caramel Macchiato", "Spanish Latte", "Cappuccino", "Cafe Latte", "Americano"],
    Matcha: ["Honey Matcha Latte", "Matcha Latte", "Strawberry Matcha Latte"],
    Coklat: ["Signature Chocolate", "Australian Chocolate", "Hazelnut Chocolate", "Caramel Chocolate", "Vanilla Chocolate", "Blackforest Chocolate", "Strawberry Chocolate"],
    Frappe: ["Mocha Frappe", "Matcha Frappe", "Hazelnut Choc Frappe", "Strawberry Chocolate Frappe", "Double Chocolate Frappe", "Strawberry Matcha Frappe"],
    Sparkling: ["Sparkling Honey Yuzu", "Sparkling Mango", "Sparkling Peach", "Sparkling Strawberry Lychee", "Sparkling Kiwi"] };
  const RW = { "Signature Amber Latte": 15, "Spanish Latte": 11, "Honey Matcha Latte": 9, "Strawberry Chocolate Frappe": 7, "Caramel Latte": 4, "Hazelnut Latte": 3, "Vanilla Latte": 2, "Mocha": 6, "Salted Caramel Macchiato": 6, "Matcha Latte": 6, "Signature Chocolate": 6, "Australian Chocolate": 5, "Sparkling Strawberry Lychee": 4, "Cafe Latte": 4, "Americano": 4, "Strawberry Matcha Latte": 4, "Sparkling Mango": 3, "Mocha Frappe": 3 };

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

  // Pack prices that are market ESTIMATES (owner 19 Dec: "tak pasti, tengok harga market pemborong"):
  // 95mm flat lid ~RM0.10 each (RM99.99 / 1000 online), dome lid ~RM0.14 each, Gold Coin evaporated ~RM3.50 / 390 g tin.
  const EST_COST = { "LID-F": 1, "LID-D": 1, "LID-H": 1 };

  // App menu as customers see it (same names, photos and prices as app/index.html MENU + PRICE). Used by the menu editor.
  const APP_MENU = [["signature-amber-latte","Signature Amber Latte","Kopi",11.9],["flavoured-latte","Caramel / Hazelnut / Vanilla Latte","Kopi",10.9],["mocha","Mocha","Kopi",11.9],["salted-caramel-macchiato","Salted Caramel Macchiato","Kopi",11.9],["spanish-latte","Spanish Latte","Kopi",9.9],["cappuccino","Cappuccino","Kopi",8.9],["cafe-latte","Cafe Latte","Kopi",8.9],["americano","Americano","Kopi",5.9],
    ["honey-matcha-latte","Honey Matcha Latte","Matcha",11.9],["strawberry-matcha-latte","Strawberry Matcha Latte","Matcha",11.9],["matcha-latte","Matcha Latte","Matcha",9.9],
    ["black-forest-choc","Blackforest Chocolate","Coklat",11.9],["strawberry-chocolate","Strawberry Chocolate","Coklat",11.9],["flavoured-chocolate","Hazelnut / Caramel / Vanilla Chocolate","Coklat",8.9],["chocolate","Signature Chocolate","Coklat",7.9],["australian-chocolate","Australian Chocolate","Coklat",6.9],
    ["strawberry-chocolate-frappe","Strawberry Chocolate Frappe","Frappe",12.9],["double-chocolate-frappe","Double Chocolate Frappe","Frappe",11.9],["mocha-frappe","Mocha Frappe","Frappe",11.9],["matcha-frappe","Matcha Frappe","Frappe",11.9],["hazelnut-choc-frappe","Hazelnut Choc Frappe","Frappe",11.9],["strawberry-matcha-frappe","Strawberry Matcha Frappe","Frappe",12.9],
    ["sparkling-honey-yuzu","Sparkling Honey Yuzu","Sparkling",6.9],["sparkling-mango","Sparkling Mango","Sparkling",6.9],["sparkling-peach","Sparkling Peach","Sparkling",6.9],["sparkling-strawberry-lychee","Sparkling Strawberry Lychee","Sparkling",6.9],["sparkling-kiwi","Sparkling Kiwi","Sparkling",6.9]].map(([img, name, cat, price]) => ({ img, name, cat, price }));

  // Menu prices per recipe drink (RM, printed menu Dec 2026, same as the app's PRICE map). Used by the profit report.
  const RPRICE = { "Signature Amber Latte": 11.9, "Caramel Latte": 10.9, "Hazelnut Latte": 10.9, "Vanilla Latte": 10.9, "Mocha": 11.9, "Salted Caramel Macchiato": 11.9, "Spanish Latte": 9.9, "Cappuccino": 8.9, "Cafe Latte": 8.9, "Americano": 5.9,
    "Honey Matcha Latte": 11.9, "Matcha Latte": 9.9, "Strawberry Matcha Latte": 11.9,
    "Signature Chocolate": 7.9, "Australian Chocolate": 6.9, "Hazelnut Chocolate": 8.9, "Caramel Chocolate": 8.9, "Vanilla Chocolate": 8.9, "Blackforest Chocolate": 11.9, "Strawberry Chocolate": 11.9,
    "Mocha Frappe": 11.9, "Matcha Frappe": 11.9, "Hazelnut Choc Frappe": 11.9, "Strawberry Chocolate Frappe": 12.9, "Double Chocolate Frappe": 11.9, "Strawberry Matcha Frappe": 12.9,
    "Sparkling Honey Yuzu": 6.9, "Sparkling Mango": 6.9, "Sparkling Peach": 6.9, "Sparkling Strawberry Lychee": 6.9, "Sparkling Kiwi": 6.9 };

  // Shop hours (Malaysia time): every day 5pm, close 11pm, Sat/Sun 12 midnight (owner 18 Dec).
  const HOURS = { open: 17, close: 23, closeWeekend: 24 };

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

  // REAL counts (owner 21 Dec), in the master's pack units. Shah Alam = handwritten sheet 17/12; Puncak Alam = typed sheet.
  // Owner's rule: full = 1, half = 0.5, below half = 0, so .25/.75 round down to the half. Sheet packs converted where they differ
  // (beans 500 g -> 1 kg master, honey 1 kg -> 500 ml master, hot cup / PET cup 50 pcs -> 1000 pcs master, UHT milk 1 L boxes -> 12 L carton).
  // Items not on a branch's sheet = 0 (not counted yet).
  const SA_REAL = { BEAN: 0.75, "MATCHA-Y": 0, "CHOC-B": 5, "CHOC-C": 0, "MATCHA-P": 6, "CUP-PP": 0.7, "CUP-PL": 0.25, STRAW: 2, "LID-F": 0, "LID-D": 19, MILK: 1.33, CONDENSED: 0, EVAP: 0, HONEY: 1, SUGAR: 2, "FN-SPARK": 0, SPRITZER: 0, "SAUCE-SC": 0.5, "SAUCE-CH": 0.5, "SY-VANILLA": 1, "SY-CARAMEL": 0, "SY-HAZELNUT": 1, "SY-APPLE": 2, "SY-LYCHEE": 0.5, "SY-MENTA": 3, "FD-STRAW": 1.5, "FD-MANGO": 0.5, "FD-BERRY": 5.5, "FM-KIWI": 2.5, "FM-YUZU": 2.5, "FM-PEACH": 0.5, "AM-TISC": 0, "AM-BAGL": 1, TEA888: 0, "SAUCE-HZ": 1, "SAUCE-PI": 0, "FD-BANANA": 2.5, "STRAW-S": 3, "LID-H": 18, "AM-BAGM": 2 };
  const PA_REAL = { BEAN: 5, "MATCHA-Y": 0.5, "CHOC-B": 2, "CHOC-C": 3, "MATCHA-P": 2, STRAW: 4.5, MILK: 0.58, CONDENSED: 10, EVAP: 12, HONEY: 1, SUGAR: 1.5, "FN-SPARK": 10, "SAUCE-SC": 0.5, "SAUCE-CH": 0.5, "SY-VANILLA": 1.5, "SY-CARAMEL": 0.5, "SY-HAZELNUT": 1.5, "SY-APPLE": 3, "SY-LYCHEE": 0.5, "SY-MENTA": 1.5, "FD-STRAW": 0, "FD-MANGO": 0, "FD-BERRY": 1, "FM-KIWI": 1.5, "FM-YUZU": 1.5, "FM-PEACH": 0.5, TEA888: 1.5, "SAUCE-HZ": 0.5, WHIP: 2.5, "CREAM-CH": 12, "STRAW-S": 23 };
  const REAL = { sa: SA_REAL, pa: PA_REAL };
  // Starting stock (packs) per branch: Tapah is REAL (17 Dec sheet); others SAMPLE, some low on purpose: some items low on purpose so the alerts can be seen
  const sampleStock = () => {
    const out = {};
    BRANCHES.forEach(b => {
      const r = rng(hash("stock-" + b.id)); out[b.id] = {};
      ITEMS.forEach((it, i) => {
        if (b.id === "tp") { out[b.id][it.code] = it.tp; return; }
        if (REAL[b.id]) { out[b.id][it.code] = REAL[b.id][it.code] || 0; return; } // REAL: Shah Alam / Puncak Alam sheets (21 Dec) // REAL: Tapah stock master (latest sheet from owner 21 Dec)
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

  // SAMPLE cups sold per recipe drink in a period, split from daySales by popularity
  const sampleSold = (b, fromMs, toMs) => {
    const r = rng(hash("sold" + b.id + fromMs)); let cups = 0;
    for (let t = fromMs; t < toMs; t += 864e5) cups += daySales(b, new Date(t + 8 * 3600e3), Math.min(1, (toMs - t) / 864e5)).cups;
    const names = Object.keys(RECIPES), w = names.map(n => (RW[n] || 1.5) * (0.7 + r() * 0.6)), tw = w.reduce((a, x) => a + x, 0);
    return Object.fromEntries(names.map((n, i) => [n, Math.round(cups * w[i] / tw)]));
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

  window.AMBER_DATA = { REAL, APP_MENU, RPRICE, EST_COST, BRANCHES, ITEMS, GROUPS, CATINFO, RECIPES, FROM_SOP, RCAT, sampleSold, DRINKS, HOURS, myNow, dayKey, daySales, openFrac, sampleStock, sampleAppOrders, rng, hash };

  // English names for item / category / unit words (used by the BM/EN switch)
  const T = window.AMBER_T = window.AMBER_T || {};
  Object.assign(T, { beg: "bags", kotak: "boxes", tin: "tins", botol: "bottles", pek: "packs", set: "sets", unit: "units",
    "Kebersihan": "Cleaning", "Packaging (am)": "Packaging (general)", "Penutup Lid": "Flat lid", "Penutup Dome": "Dome lid",
    "Sarung Tangan - 100pcs": "Gloves - 100 pcs", "Sponge Pencuci": "Cleaning sponge", "Sabun basuh Pinggan Cecair - 800ml": "Dish soap - 800 ml",
    "Sabun basuh Tangan - 500ml": "Hand soap - 500 ml", "Plastik Sampah Besar": "Large trash bags", "Plastik Sampah Bean": "Small trash bags",
    "Spray Meja": "Table spray", "Spray Serai": "Lemongrass spray", "Sabun Lantai 3L": "Floor soap 3 L", "1 kotak": "1 box", "4 kotak": "4 boxes", "2 botol": "2 bottles", "1 botol": "1 bottle" });
})();
