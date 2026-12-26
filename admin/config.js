/* Amber Admin settings.
   ODOO_API: the address of the Odoo worker (Cloudflare), for example "https://amber-odoo.<name>.workers.dev".
   Leave it "" until the worker is live: the admin then shows SAMPLE data and keeps stock entries on this device only. */
window.AMBER_ADMIN = {
  ODOO_API: "",
  // Shared live roster (Firebase Realtime Database URL, e.g. "https://amber-coffee-xxxx-default-rtdb.asia-southeast1.firebasedatabase.app").
  // Empty = each phone keeps its own shifts (not shared).
  FIREBASE_DB: "https://amber-coffee-3b6f7-default-rtdb.asia-southeast1.firebasedatabase.app",
  // Public address of the Odoo worker: only its /menu (drink prices) is read, for the Menu & prices page.
  WORKER: "https://amber-odoo.zkz5r4z944.workers.dev",
  // CoffeeHub WhatsApp number (60...). Can also be set inside the admin (Order CoffeeHub > Tukar nombor).
  SUPPLIER_WA: "",
  SUPPLIER_NAME: "CoffeeHub"
};
