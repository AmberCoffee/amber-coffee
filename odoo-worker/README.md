# Sambungan app Amber ke Odoo

Server kecil (Cloudflare Worker, percuma) yang duduk di tengah antara app dan Odoo.
App awam di GitHub Pages, jadi kunci API Odoo tak boleh disimpan dalam app. Kunci disimpan di Cloudflare sebagai *secret*.

Apa yang dia buat:
- `GET /menu`: harga dan air yang habis, dari Odoo (produk yang ditanda *Can be Sold*). Nama produk dalam Odoo kena sama dengan nama dalam app, contoh `Signature Amber Latte`, `Flavoured Latte` (perisa boleh jadi variant: Caramel, Hazelnut, Vanilla).
- `POST /order`: setiap order dari app masuk Odoo sebagai **Sales quotation** (atau Sales Order jika `CONFIRM_ORDERS=1`), dengan pelanggan (dicari ikut nombor telefon, dicipta jika baru), cawangan, cara ambil/hantar, masa, bayaran dan promo dalam nota. Nombor order app disimpan dalam *Customer Reference*, jadi order yang tertekan dua kali tak masuk dua kali.
- `POST /order` ke **POS**: bila POS cawangan tu ada sesi yang dibuka, order masuk sebagai order terbuka (belum bayar) dalam POS cawangan tu, dengan nama `APP AMB-xxxxx Nama`, nota manis/ais pada setiap baris, dan nota order. Staf buka senarai **Orders** dalam POS, pilih order, terima bayaran macam biasa. Kalau POS tutup (contoh pra-order) atau order pukal/event, order disimpan sebagai Sales quotation supaya tak hilang. POS dicari ikut nama (Shah Alam / Tapah / Puncak Alam), atau set `POS_CONFIGS` contoh `{"0":1,"1":2,"2":3}`. `ORDER_TARGET=sale` untuk guna Sales sahaja.
- **Extra shot:** buat produk POS bernama `Extra Shot` (RM2, Available in POS). Setiap extra shot masuk sebagai baris sendiri. Kalau produk tu tiada, `Extra Double Shot` digunakan dengan harga RM2 setiap shot.
- **Hantar ke kolej:** RM2 masuk sebagai baris sendiri (produk `Delivery Fee (Self-order)`). Tukar jumlah dengan `DELIVERY_FEE`; app guna `DFEE` dalam `app/index.html`, kena sama.
- **Order masa POS tutup:** disimpan dulu sebagai Sales quotation. Bila register cawangan tu dibuka, order dipindah sendiri ke POS (quotation dibatalkan). Semakan berlaku setiap kali pelanggan buka app, dan setiap minit kalau Cron Trigger `* * * * *` ditambah (Worker > Settings > Triggers). `GET /flush` buat semakan serta-merta. Order yang lebih 2 hari tak dipindah lagi, supaya order lama tak tiba-tiba keluar dalam POS.
- `POST /cancel`: batal order (POS yang belum dibayar, atau quotation).
- `POST /apply`: permohonan kerja dari laman web (borang multipart: job_id, name, email, phone, linkedin, intro, resume) masuk **Recruitment** sebagai applicant, resume dilampirkan.
- **Notifikasi dalam Odoo:** setiap order baru (dan permohonan kerja) dihantar sebagai mesej ke channel Discuss **Order App Amber** (dicipta sendiri kali pertama). Staf yang join channel tu dapat loceng dalam Odoo dan notifikasi telefon dari app Odoo. Mesej dihantar atas nama pemilik API key, jadi pemilik key itu sendiri tak dapat ping (Odoo tak ping penulis mesej). `NOTIFY_CHANNEL=off` untuk matikan.
- `GET /health`: semak login Odoo berjaya.
- `GET /check`: banding tetapan 3 cawangan dalam Odoo (company, POS, register buka atau tidak, preset, cara bayar, air yang jumpa, beza harga) dan senaraikan masalah. Baca sahaja, tak ubah apa-apa. Buka lepas setiap kali `worker.js` ditampal semula.
- `GET /admin/sales`, `/admin/sold`, `/admin/codes`: jualan POS sebenar untuk Amber Admin. Perlu Secret `SALES_KEY` (20+ aksara, dibuat dalam Admin) dan header `Authorization: Bearer <kod>`. Tanpa `SALES_KEY` laluan ni tutup.
- `/staff/...`: log masuk staf untuk Amber Admin dan portal (perlu Secret `FB_SECRET`; langkah penuh dalam `admin/README.md`). Tanpa `FB_SECRET`, log masuk lama kekal.

Kalau Odoo atau server ni rosak, app terus tawar hantar guna WhatsApp, jadi tiada order hilang.

## Perlu ada
1. Odoo dengan akses API: Odoo Online perlu plan **Custom** (plan Standard dan One App Free tiada API).
2. App **Sales** dipasang dalam Odoo.
3. Akaun Cloudflare percuma.

## Langkah setup
1. Odoo: klik gambar profil > **My Preferences** > **Account Security** > **New API Key**. Beri nama "App Amber". Salin kunci (cuma ditunjuk sekali). Kunci Odoo 19 tamat paling lama 3 bulan, jadi kena tukar baru setiap 3 bulan.
2. Cloudflare: **Workers & Pages** > **Create** > **Worker** > namakan `amber-odoo` > **Deploy** > **Edit code**, padam semua kod dan tampal isi `worker.js` > **Deploy**.
3. Worker > **Settings** > **Variables and Secrets** > **Add**:
   - `ODOO_URL` (Text): `https://amber-coffee4all.odoo.com`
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
