# Sambungan app Amber ke Odoo

Server kecil (Cloudflare Worker, percuma) yang duduk di tengah antara app dan Odoo.
App awam di GitHub Pages, jadi kunci API Odoo tak boleh disimpan dalam app. Kunci disimpan di Cloudflare sebagai *secret*.

Apa yang dia buat:
- `GET /menu`: harga dan air yang habis, dari Odoo (produk yang ditanda *Can be Sold*). Nama produk dalam Odoo kena sama dengan nama dalam app, contoh `Signature Amber Latte`, `Flavoured Latte` (perisa boleh jadi variant: Caramel, Hazelnut, Vanilla).
- `POST /order`: setiap order dari app masuk Odoo sebagai **Sales quotation** (atau Sales Order jika `CONFIRM_ORDERS=1`), dengan pelanggan (dicari ikut nombor telefon, dicipta jika baru), cawangan, cara ambil/hantar, masa, bayaran dan promo dalam nota. Nombor order app disimpan dalam *Customer Reference*, jadi order yang tertekan dua kali tak masuk dua kali.
- `GET /health`: semak login Odoo berjaya.

Kalau Odoo atau server ni rosak, app terus tawar hantar guna WhatsApp, jadi tiada order hilang.

## Perlu ada
1. Odoo dengan akses API: Odoo Online perlu plan **Custom** (plan Standard dan One App Free tiada API).
2. App **Sales** dipasang dalam Odoo.
3. Akaun Cloudflare percuma.

## Langkah setup
1. Odoo: klik gambar profil > **My Preferences** > **Account Security** > **New API Key**. Beri nama "App Amber". Salin kunci (cuma ditunjuk sekali). Kunci Odoo 19 tamat paling lama 3 bulan, jadi kena tukar baru setiap 3 bulan.
2. Cloudflare: **Workers & Pages** > **Create** > **Worker** > namakan `amber-odoo` > **Deploy** > **Edit code**, padam semua kod dan tampal isi `worker.js` > **Deploy**.
3. Worker > **Settings** > **Variables and Secrets** > **Add**:
   - `ODOO_URL` (Text): `https://amber-coffee4all.odoo.com` (semak alamat sebenar bila tekan Access)
   - `ODOO_DB` (Text): `amber-coffee4all`
   - `ODOO_LOGIN` (Text): emel login Odoo pemilik kunci (perlu untuk Odoo 18 ke bawah)
   - `ODOO_API_KEY` (**Secret**): kunci dari langkah 1
   - `ALLOWED_ORIGINS` (Text): `https://ambercoffee.github.io`
   - Pilihan: `BRANCH_TAGS` (Text) `{"0":"Shah Alam","1":"Tapah","2":"Puncak Alam"}` untuk tag cawangan pada setiap order
   - Pilihan: `BRANCH_TEAMS` (Text) `{"0":1,"1":2,"2":3}` id Sales Team setiap cawangan
4. Buka `https://amber-odoo.<akaun>.workers.dev/health`. Kalau nampak `"ok":true`, sambungan berjaya.
5. Dalam `app/index.html`, isi `const ODOO_API = "https://amber-odoo.<akaun>.workers.dev";` dan push.

## Uji tempatan (untuk developer)
`npx wrangler dev` dengan `.dev.vars` mengandungi `ODOO_API_KEY=...` (jangan commit fail ini).
