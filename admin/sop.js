/* Amber drink SOPs (owner's SOP sheets, 18 Dec 2026): Iced Coffee, Iced Chocolate, Iced Matcha, Frappe, Refresher + cup guide.
   One source for two things: the staff step-by-step guide (portal) and the stock recipes (admin tally).
   Step: [qty, unit, ingredient, note]  unit: ml | g | pump (note = ml per pump) | shot | ice | half | act (ingredient = action key) */
window.AMBER_SOP = (() => {
  // ingredient: [BM, EN, stock code or null, stock units per 1 unit used, colour for the cup picture]
  const ING = {
    milk: ["Susu full cream", "Full cream milk", "MILK", 1, "#F6F1E7"],
    water: ["Air panas", "Hot water", null, 0, "#D9E8EE"],
    mineral: ["Air mineral", "Mineral water", "SPRITZER", 1, "#DCEBF2"],
    shot: ["Espresso shot (36 g)", "Espresso shot (36 g)", "BEAN", 18, "#4A2A1C"], // 36 g shot pulled from ~18 g beans (double shot): confirm with owner
    honey: ["Madu", "Honey", "HONEY", 1, "#E8A33A"],
    cham: ["Susu cham", "Cham milk", "CONDENSED", 0.5, "#EBD9B8", ["EVAP", 0.5]], // 1 can condensed : 1 can evaporated
    caramel: ["Sirap caramel", "Caramel syrup", "SY-CARAMEL", 1, "#C27A2C"],
    flav: ["Sirap perisa pilihan", "Chosen flavour syrup", "FLAV", 1, "#C98B3E"],
    chocsauce: ["Sos coklat", "Chocolate sauce", "SAUCE-CH", 1, "#3E2116"],
    scsauce: ["Sos salted caramel", "Salted caramel sauce", "SAUCE-SC", 1, "#B4651F"],
    chocb: ["Serbuk coklat Bellagio", "Bellagio chocolate powder", "CHOC-B", 1, "#5A3424"],
    chocc: ["Serbuk coklat creme", "Creme chocolate powder", "CHOC-C", 1, "#6B4030"],
    matchac: ["Serbuk matcha Catcher", "Catcher matcha powder", "MATCHA-P", 1, "#7FA04A"],
    matchab: ["Matcha base", "Matcha base", "MBASE", 1, "#6E9A3C"],
    matchap: ["Serbuk matcha tulen", "Pure matcha powder", "MATCHA-Y", 1, "#6E9A3C"],
    sugar: ["Gula cair (Tian)", "Concentrated sugar (Tian)", "SUGAR", 1, "#F3EBDD"],
    straw: ["Fruit mix strawberi", "Strawberry fruit mix", "FD-STRAW", 1, "#D9364A"],
    berry: ["Fruit mix mixed berries", "Mixed berries fruit mix", "FD-BERRY", 1, "#7A2346"],
    mango: ["Fruit mix mangga", "Mango fruit mix", "FD-MANGO", 1, "#F2A71B"],
    kiwi: ["Fruit mix kiwi", "Kiwi fruit mix", "FM-KIWI", 1, "#7DB534"],
    yuzu: ["Fruit mix yuzu lemon", "Yuzu lemon fruit mix", "FM-YUZU", 1, "#F2D14A"],
    peach: ["Fruit mix pic", "Peach fruit mix", "FM-PEACH", 1, "#F5A27A"],
    apple: ["Sirap green apple", "Green apple syrup", "SY-APPLE", 1, "#9CCB4B"],
    lychee: ["Sirap laici", "Lychee syrup", "SY-LYCHEE", 1, "#F4D6DA"],
    menta: ["Sirap menta cubano", "Menta cubano syrup", "SY-MENTA", 1, "#62B38C"],
    soda: ["Soda", "Soda", "FN-SPARK", 1, "#E4F3F7"],
    lemon: ["Hirisan lemon", "Lemon slice", null, 0, "#F2E24A"],
    ice: ["Ais", "Ice", null, 0, "#EAF4F8"],
    foam: ["Buih susu", "Milk foam", "MILK", 1, "#FFFDF8"]
  };
  // actions: [BM, EN, icon]
  const ACT = {
    stir: ["Kacau sampai sebati", "Stir well", "stir"], blend: ["Kisar 40 saat", "Blend for 40 seconds", "blend"],
    wall: ["Lukis sos di dinding cawan", "Drizzle sauce around the cup wall", "drizzle"], top: ["Lukis sos di atas buih", "Drizzle sauce on top of the foam", "drizzle"],
    crush: ["Tumbuk hirisan lemon", "Crush a slice of lemon", "crush"], mix: ["Tuang campuran espresso", "Pour in the espresso mix", "pour"], half: ["Bahagi dua untuk separuh adunan", "Divide by two for a half portion", "info"]
  };
  // stages: ukur = measurement cup, hidang = serving cup, blender
  const ST = { ukur: ["Dalam cawan sukat", "In the measurement cup"], hidang: ["Dalam cawan hidang", "In the serving cup"], blender: ["Dalam blender", "In the blender"] };
  const CATS = [
    { id: "kopi", bm: "Iced Coffee", en: "Iced Coffee", c: "#4F86C6" }, { id: "coklat", bm: "Iced Chocolate", en: "Iced Chocolate", c: "#7A2B2B" },
    { id: "matcha", bm: "Iced Matcha", en: "Iced Matcha", c: "#1FA463" }, { id: "frappe", bm: "Frappe", en: "Frappe", c: "#3D6FB6" }, { id: "refresher", bm: "Refresher", en: "Refresher", c: "#F28A3C" }
  ];
  const DRINKS = [
    // ---- Iced coffee
    { n: "Americano", c: "kopi", img: "americano", st: [["hidang", [[1, "ice"], [175, "ml", "mineral"], [1, "shot", "shot"]]]] },
    { n: "Cafe Latte", c: "kopi", img: "cafe-latte", st: [["hidang", [[1, "ice"], [170, "ml", "milk"], [1, "shot", "shot"]]]] },
    { n: "Spanish Latte", c: "kopi", img: "spanish-latte", st: [["hidang", [[3, "pump", "cham", 10], [1, "ice"], [140, "ml", "milk"], [1, "shot", "shot"]]]] },
    { n: "Hazelnut / Vanilla / Caramel Latte", c: "kopi", img: "flavoured-latte", v: ["Hazelnut Latte", "Vanilla Latte", "Caramel Latte"], st: [["ukur", [[1.5, "pump", "flav", 10], [1, "shot", "shot"]]], ["hidang", [[1, "ice"], [170, "ml", "milk"]]]] },
    { n: "Salted Caramel Macchiato", c: "kopi", img: "salted-caramel-macchiato", st: [["ukur", [[2, "pump", "caramel", 7.5], [1, "shot", "shot"], [0, "act", "stir"]]], ["hidang", [[10, "act", "wall", "scsauce"], [1, "ice"], [150, "ml", "milk"], [0, "act", "mix"], [20, "ml", "foam"], [0, "act", "top"]]]], est: "Sos salted caramel: kira 10 ml (SOP tak tulis jumlah)" },
    { n: "Signature Amber Latte", c: "kopi", img: "signature-amber-latte", st: [["ukur", [[15, "ml", "honey"], [1, "shot", "shot"], [0, "act", "stir"]]], ["hidang", [[1, "ice"], [170, "ml", "milk"]]]] },
    { n: "Mocha", c: "kopi", img: "mocha", st: [["ukur", [[2, "pump", "chocsauce", 15], [1, "shot", "shot"], [0, "act", "stir"]]], ["hidang", [[1, "ice"], [170, "ml", "milk"]]]] },
    // ---- Iced chocolate
    { n: "Australian Chocolate", c: "coklat", img: "australian-chocolate", st: [["ukur", [[40, "g", "chocb"], [50, "ml", "water"], [0, "act", "stir"]]], ["hidang", [[1, "ice"], [100, "half", "milk"]]]] },
    { n: "Signature Chocolate", c: "coklat", img: "chocolate", st: [["ukur", [[40, "g", "chocc"], [50, "ml", "water"], [0, "act", "stir"]]], ["hidang", [[1, "ice"], [100, "half", "milk"]]]] },
    { n: "Hazelnut / Vanilla / Caramel Chocolate", c: "coklat", img: "flavoured-chocolate", v: ["Hazelnut Chocolate", "Vanilla Chocolate", "Caramel Chocolate"], st: [["ukur", [[40, "g", "chocc"], [50, "ml", "water"], [1.5, "pump", "flav", 10], [0, "act", "stir"]]], ["hidang", [[1, "ice"], [100, "half", "milk"]]]] },
    { n: "Blackforest Chocolate", c: "coklat", img: "black-forest-choc", st: [["ukur", [[40, "g", "chocc"], [50, "ml", "water"], [0, "act", "stir"]]], ["hidang", [[30, "g", "berry"], [20, "ml", "milk"], [0, "act", "stir"], [1, "ice"], [100, "half", "milk"]]]] },
    { n: "Strawberry Chocolate", c: "coklat", img: "strawberry-chocolate", st: [["ukur", [[40, "g", "chocc"], [50, "ml", "water"], [0, "act", "stir"]]], ["hidang", [[30, "g", "straw"], [20, "ml", "milk"], [0, "act", "stir"], [1, "ice"], [100, "half", "milk"]]]] },
    // ---- Iced matcha
    { n: "Matcha Latte", c: "matcha", img: "matcha-latte", st: [["hidang", [[1.5, "pump", "cham", 10], [130, "ml", "milk"], [1, "ice"], [50, "ml", "matchab"]]]] },
    { n: "Strawberry Matcha Latte", c: "matcha", img: "strawberry-matcha-latte", st: [["hidang", [[30, "g", "straw"], [20, "ml", "milk"], [0, "act", "stir"], [1, "ice"], [100, "ml", "milk"], [50, "ml", "matchab"]]]] },
    { n: "Honey Matcha Latte", c: "matcha", img: "honey-matcha-latte", label: "Signature Honey Matcha Latte", st: [["hidang", [[15, "g", "honey"], [20, "ml", "milk"], [0, "act", "stir"], [1, "ice"], [100, "ml", "milk"], [50, "ml", "matchab"]]]] },
    // ---- Frappe (all blended 40 s, dome lid)
    { n: "Double Chocolate Frappe", c: "frappe", img: "double-chocolate-frappe", dome: 1, st: [["blender", [[160, "ml", "milk"], [20, "g", "chocc"], [30, "g", "chocb"], [1, "ice"], [0, "act", "blend"]]], ["hidang", [[10, "act", "wall", "chocsauce"]]]], est: "Sos coklat di dinding: kira 10 ml (SOP tak tulis jumlah)" },
    { n: "Strawberry Chocolate Frappe", c: "frappe", img: "strawberry-chocolate-frappe", dome: 1, st: [["blender", [[160, "ml", "milk"], [50, "g", "chocc"], [30, "g", "straw"], [1, "ice"], [0, "act", "blend"]]]] },
    { n: "Blackforest Chocolate Frappe", c: "frappe", img: "black-forest-choc", dome: 1, off: 1, st: [["blender", [[160, "ml", "milk"], [50, "g", "chocc"], [30, "g", "berry"], [1, "ice"], [0, "act", "blend"]]]] },
    { n: "Matcha Frappe", c: "frappe", img: "matcha-frappe", dome: 1, st: [["blender", [[160, "ml", "milk"], [50, "g", "matchac"], [1, "ice"], [0, "act", "blend"]]]] },
    { n: "Strawberry Matcha Frappe", c: "frappe", img: "strawberry-matcha-frappe", dome: 1, st: [["blender", [[160, "ml", "milk"], [30, "g", "straw"], [50, "g", "matchac"], [1, "ice"], [10, "g", "straw", "drizzle"], [0, "act", "blend"]]]] },
    { n: "Mocha Frappe", c: "frappe", img: "mocha-frappe", dome: 1, st: [["blender", [[160, "ml", "milk"], [50, "g", "chocb"], [1, "ice"], [1, "shot", "shot"], [0, "act", "blend"]]]] },
    // ---- Refresher
    { n: "Sparkling Kiwi", c: "refresher", img: "sparkling-kiwi", st: [["hidang", [[40, "g", "kiwi"], [10, "ml", "apple"], [50, "ml", "soda"], [0, "act", "stir"], [1, "ice"], [100, "ml", "soda"]]]] },
    { n: "Sparkling Strawberry Lychee", c: "refresher", img: "sparkling-strawberry-lychee", label: "Sparkling Lychee Strawberry", st: [["hidang", [[40, "g", "straw"], [10, "ml", "lychee"], [50, "ml", "soda"], [0, "act", "stir"], [1, "ice"], [100, "ml", "soda"]]]] },
    { n: "Sparkling Honey Yuzu", c: "refresher", img: "sparkling-honey-yuzu", st: [["hidang", [[0, "act", "crush"], [15, "g", "yuzu"], [15, "ml", "honey"], [50, "ml", "soda"], [0, "act", "stir"], [1, "ice"], [100, "ml", "soda"]]]] },
    { n: "Sparkling Mango", c: "refresher", img: "sparkling-mango", st: [["hidang", [[40, "g", "mango"], [10, "ml", "menta"], [50, "ml", "soda"], [0, "act", "stir"], [1, "ice"], [100, "ml", "soda"]]]] },
    { n: "Sparkling Peach", c: "refresher", img: "sparkling-peach", st: [["hidang", [[40, "g", "peach"], [50, "ml", "soda"], [0, "act", "stir"], [1, "ice"], [100, "ml", "soda"]]]] }
  ];
  // preparations made in batches
  const PREP = [
    { n: "Matcha base", c: "matcha", st: [["blender", [[600, "ml", "water"], [60, "g", "matchap"], [5, "pump", "sugar", 10], [0, "act", "blend"]]]], tip: ["Bahagi dua untuk separuh adunan (300 ml air, 30 g matcha, 2.5 pam gula).", "Divide by two for a half portion (300 ml water, 30 g matcha, 2.5 pumps sugar)."] },
    { n: "Susu cham", en: "Cham milk", c: "kopi", st: [], tip: ["1 tin susu pekat : 1 tin susu cair. Campur sampai sebati.", "1 can condensed milk : 1 can evaporated milk. Mix well."] }
  ];
  // cup lines on the 16 oz cup (from the bottom, % of height) for the guide picture
  const LINES = [["top", "Garis atas", "Top line", 92, "#E53935"], ["first", "Garis pertama", "First line", 80, "#4F86C6"], ["half", "Separuh cawan", "Half cup", 50, "#F5B041"], ["bottom", "Garis bawah / 30 ml", "Bottom line / 30 ml", 6, "#2ECC71"]];

  // ---- stock recipe per drink, derived from the SOP (recipe units: g / ml / pcs) ----
  const FLAV = { "Hazelnut": "SY-HAZELNUT", "Vanilla": "SY-VANILLA", "Caramel": "SY-CARAMEL" };
  const MB = 650; // one matcha base batch ≈ 600 ml water + powder + syrup
  const recipeOf = (d, variant) => {
    const add = {}, put = (c, q) => { if (!c || !q) return; add[c] = Math.round(((add[c] || 0) + q) * 100) / 100; };
    d.st.forEach(([, steps]) => steps.forEach(([q, u, k, x]) => {
      if (u === "ice") return;
      if (u === "act") { if (x && ING[x]) put(ING[x][2], q); return; }
      const ing = ING[k]; if (!ing || !ing[2]) return;
      const amount = u === "pump" ? q * x * ing[3] : q * ing[3];
      if (ing[2] === "FLAV") put(FLAV[variant.split(" ")[0]], amount);
      else if (ing[2] === "MBASE") { put("MATCHA-Y", amount * 60 / MB); put("SUGAR", amount * 50 / MB); }
      else { put(ing[2], amount); if (ing[5]) put(ing[5][0], amount / ing[3] * ing[5][1]); }
    }));
    const out = Object.entries(add).map(([c, q]) => [c, q]);
    out.push(["CUP-PL", 1], [d.dome ? "LID-D" : "LID-F", 1], ["STRAW", 1]);
    return out;
  };
  const RECIPES = {}; DRINKS.filter(d => !d.off).forEach(d => (d.v || [d.n]).forEach(n => { RECIPES[n] = recipeOf(d, n); }));
  const byName = (n) => DRINKS.find(d => d.n === n || (d.v || []).includes(n));
  return { ING, ACT, ST, CATS, DRINKS, PREP, LINES, RECIPES, byName };
})();
