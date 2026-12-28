/* Amber Admin settings. */
window.AMBER_ADMIN = {
  // Shared live roster (Firebase Realtime Database URL, e.g. "https://amber-coffee-xxxx-default-rtdb.asia-southeast1.firebasedatabase.app").
  // Empty = each phone keeps its own shifts (not shared).
  FIREBASE_DB: "https://amber-coffee-3b6f7-default-rtdb.asia-southeast1.firebasedatabase.app",
  // Public address of the Odoo worker: /menu (drink prices) is open; real sales (/admin/...) need the sales code, see sales.js.
  WORKER: "https://amber-odoo.zkz5r4z944.workers.dev",
  // CoffeeHub WhatsApp number (60...). Can also be set inside the admin (Order CoffeeHub > Tukar nombor).
  SUPPLIER_WA: "",
  SUPPLIER_NAME: "CoffeeHub"
};
