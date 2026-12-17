/* Amber Admin settings.
   ODOO_API: the address of the Odoo worker (Cloudflare), for example "https://amber-odoo.<name>.workers.dev".
   Leave it "" until the worker is live: the admin then shows SAMPLE data and keeps stock entries on this device only. */
window.AMBER_ADMIN = {
  ODOO_API: "",
  // CoffeeHub WhatsApp number (60...). Can also be set inside the admin (Order CoffeeHub > Tukar nombor).
  SUPPLIER_WA: "",
  SUPPLIER_NAME: "CoffeeHub"
};
