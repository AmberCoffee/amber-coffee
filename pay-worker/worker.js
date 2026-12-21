// Amber Coffee online payment (Cloudflare Worker + toyyibPay).
// The app is public, so the toyyibPay secret key lives here as a Cloudflare secret, never in the app.
//   POST /bill    -> works out the amount from the drink list (prices below, not from the phone) and makes a toyyibPay bill
//   GET  /status  -> ?billcode=...  asks toyyibPay if that bill is really paid (the app trusts only this answer)
//   POST /callback-> toyyibPay tells us about a payment (logged; the app re-checks with /status)
//   POST /proof   -> keeps a payment screenshot (JPEG, max 1.5 MB) in R2 and returns a private link for the WhatsApp message
//   GET  /p/<id>  -> shows that screenshot (random 20-letter id; set an R2 lifecycle rule to delete after 30 days)
//   GET  /health  -> shows whether the settings are filled in (no secrets returned)
//
// Settings (Cloudflare dashboard > Workers > amber-pay > Settings > Variables and Secrets):
//   TOYYIB_KEY       userSecretKey from toyyibPay                     (SECRET)
//   TOYYIB_CATEGORY  Category Code from toyyibPay                     (plain variable)
//   TOYYIB_BASE      https://toyyibpay.com  (live) or https://dev.toyyibpay.com (test)
//   APP_URL          https://ambercoffee.github.io/amber-coffee/app/  (where customers come back after paying)
//   ALLOWED_ORIGINS  https://ambercoffee.github.io
//   PRICES           JSON, RM per drink name: {"Mocha": 8.5, "Signature Amber Latte": 9.9, ...}
//   DELIVERY_FEE     flat delivery fee in RM (default 2)
//   SHOT_PRICE       extra espresso shot in RM (default 2)
//   FEES             optional JSON, per-college override: {"Kolej Delima": 2}
//   PROOFS           R2 bucket binding for payment screenshots (see wrangler.toml)
//   CHARGE_CUSTOMER  "1" if the customer pays the toyyibPay fee, "" if Amber pays it

const MAX_QTY = 60;

const json = (data, status, cors) => new Response(JSON.stringify(data), { status: status || 200, headers: { "Content-Type": "application/json", ...cors } });
const corsFor = (req, env) => {
  const o = req.headers.get("Origin") || "", ok = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  return ok.includes(o) ? { "Access-Control-Allow-Origin": o, "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" } : {};
};
const base = (env) => (env.TOYYIB_BASE || "https://dev.toyyibpay.com").replace(/\/+$/, "");
const parseJSON = (s, d) => { try { return JSON.parse(s || ""); } catch { return d; } };

// No per-order free cup any more: the free drink now comes from the phone stamp card (10 stamps), which staff
// redeem at the counter, so an online bill is always the full price; 10% off the drinks if a game code is used.
function priceOrder(items, prices, code) {
  const cups = [];
  for (const it of items) {
    const p = prices[it.name];
    if (typeof p !== "number") throw new Error(`Tiada harga untuk ${it.name}`);
    const q = Math.max(0, Math.min(MAX_QTY, Math.floor(+it.qty || 0)));
    for (let k = 0; k < q; k++) cups.push(p);
  }
  if (!cups.length || cups.length > MAX_QTY) throw new Error("Bilangan cawan tak sah");
  cups.sort((a, b) => a - b);
  const sub = cups.reduce((a, b) => a + b, 0), free = 0;
  const disc = code && !free ? Math.round((sub - free) * 10) / 100 : 0;
  return Math.round((sub - free - disc) * 100) / 100;
}

async function toyyib(env, path, fields) {
  const body = new URLSearchParams({ userSecretKey: env.TOYYIB_KEY, ...fields });
  const r = await fetch(`${base(env)}/index.php/api/${path}`, { method: "POST", body });
  const t = await r.text();
  const data = parseJSON(t, null);
  if (!r.ok || data === null) throw new Error(`toyyibPay: ${t.slice(0, 120)}`);
  return data;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), cors = corsFor(req, env);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    try {
      if (url.pathname === "/health") return json({ ok: true, key: !!env.TOYYIB_KEY, category: !!env.TOYYIB_CATEGORY, live: base(env) === "https://toyyibpay.com", prices: Object.keys(parseJSON(env.PRICES, {})).length }, 200, cors);

      if (url.pathname === "/bill" && req.method === "POST") {
        if (!cors["Access-Control-Allow-Origin"]) return json({ error: "origin" }, 403, cors);
        const o = await req.json();
        const id = String(o.id || "").replace(/[^A-Z0-9-]/gi, "").slice(0, 20);
        const phone = String(o.phone || "").replace(/[^0-9+]/g, "").slice(0, 15);
        const name = String(o.name || "").slice(0, 60);
        if (!id || phone.replace(/\D/g, "").length < 9 || !name) return json({ error: "Maklumat order tak lengkap" }, 400, cors);
        let amount = priceOrder(Array.isArray(o.items) ? o.items.slice(0, 40) : [], parseJSON(env.PRICES, {}), !!o.code);
        const shots = Math.max(0, Math.min(MAX_QTY * 9, Math.floor(+o.shots || 0))); // extra espresso shots, always paid
        amount += shots * Number(env.SHOT_PRICE || 2);
        const fees = parseJSON(env.FEES, {}), fee = o.mode ? (typeof fees[o.college] === "number" ? fees[o.college] : Number(env.DELIVERY_FEE || 2)) : 0; // flat RM2 unless a college is listed in FEES
        if (fee === null && o.mode) return json({ error: "Caj hantar kolej ni belum ditetapkan. Pilih QR atau tunai." }, 400, cors);
        amount = Math.round((amount + fee) * 100) / 100;
        if (amount < 1) return json({ error: "Jumlah terlalu kecil" }, 400, cors);
        const app = env.APP_URL || "https://ambercoffee.github.io/amber-coffee/app/";
        const out = await toyyib(env, "createBill", {
          categoryCode: env.TOYYIB_CATEGORY, billName: `Amber ${id}`.slice(0, 30), billDescription: `Order ${id} Amber Coffee`.slice(0, 100),
          billPriceSetting: "1", billPayorInfo: "1", billAmount: String(Math.round(amount * 100)), // sen
          billReturnUrl: `${app}?paid=1`, billCallbackUrl: `${url.origin}/callback`, billExternalReferenceNo: id,
          billTo: name, billEmail: "noreply@ambercoffee.my", billPhone: phone, billPaymentChannel: "0",
          billChargeToCustomer: env.CHARGE_CUSTOMER === "1" ? "" : "2",
        });
        const code = out && out[0] && out[0].BillCode;
        if (!code) return json({ error: "toyyibPay tak bagi bil" }, 502, cors);
        return json({ billcode: code, url: `${base(env)}/${code}`, amount }, 200, cors);
      }

      if (url.pathname === "/proof" && req.method === "POST") {
        if (!cors["Access-Control-Allow-Origin"]) return json({ error: "origin" }, 403, cors);
        if (!env.PROOFS) return json({ error: "Storan screenshot belum dipasang" }, 503, cors);
        const ct = req.headers.get("Content-Type") || "";
        if (!/^image\/(jpeg|png|webp)$/.test(ct)) return json({ error: "Gambar sahaja" }, 400, cors);
        const buf = await req.arrayBuffer();
        if (buf.byteLength < 1000 || buf.byteLength > 1.5e6) return json({ error: "Saiz gambar tak sah" }, 400, cors);
        const a = new Uint8Array(15); crypto.getRandomValues(a);
        const id = btoa(String.fromCharCode(...a)).replace(/[+/=]/g, "").slice(0, 20);
        const order = (url.searchParams.get("order") || "").replace(/[^A-Z0-9-]/gi, "").slice(0, 20);
        await env.PROOFS.put(id, buf, { httpMetadata: { contentType: ct }, customMetadata: { order } });
        return json({ url: `${url.origin}/p/${id}` }, 200, cors);
      }

      if (url.pathname.startsWith("/p/")) {
        const id = url.pathname.slice(3).replace(/[^A-Za-z0-9]/g, "");
        const obj = env.PROOFS && id.length === 20 ? await env.PROOFS.get(id) : null;
        if (!obj) return new Response("Tiada", { status: 404 });
        return new Response(obj.body, { headers: { "Content-Type": obj.httpMetadata && obj.httpMetadata.contentType || "image/jpeg", "Cache-Control": "private, max-age=86400", "X-Robots-Tag": "noindex" } });
      }

      if (url.pathname === "/status") {
        const code = (url.searchParams.get("billcode") || "").replace(/[^a-z0-9]/gi, "");
        if (!code) return json({ error: "billcode" }, 400, cors);
        const tx = await toyyib(env, "getBillTransactions", { billCode: code });
        const paid = Array.isArray(tx) ? tx.find(t => String(t.billpaymentStatus) === "1") : null;
        return json(paid ? { paid: true, amount: +paid.billpaymentAmount, ref: paid.billpaymentInvoiceNo || "", order: paid.billExternalReferenceNo || "" } : { paid: false }, 200, cors);
      }

      if (url.pathname === "/callback" && req.method === "POST") {
        const f = await req.formData().catch(() => null);
        console.log("toyyibPay callback", f && f.get("billcode"), f && f.get("status_id"), f && f.get("order_id"));
        return new Response("OK");
      }
      return json({ error: "not found" }, 404, cors);
    } catch (e) {
      return json({ error: String(e.message || e) }, 500, cors);
    }
  },
};
