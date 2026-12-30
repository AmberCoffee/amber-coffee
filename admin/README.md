# Amber Admin

Laman admin untuk owner dan staf: `/admin/` (contoh: https://kentutayam123.github.io/amber-coffee/admin/).
HTML/CSS/JS biasa, tiada build. Bahasa BM/EN guna enjin yang sama dengan website (`lang.js`).

## Fail
- `config.js`: alamat Firebase dan worker Odoo.
- `login.js` (`AMBER_LOGIN`): log masuk melalui worker (`/staff/...`). PIN 6 digit disemak di server, pas 12 jam dibawa pada setiap bacaan/tulisan Firebase. `pins.js` hanya dipakai sebelum bos tekan **Hidupkan PIN baru**.
- `sales.js`: jualan sebenar dari POS Odoo (kod jualan, `/admin/sales`, `/admin/sold`).
- `data.js`: cawangan, bahan (dari `stok/resepi-dan-stok-amber.xlsx`, paras amaran/penuh masih draf), air, waktu buka, penjana data contoh.
- `admin.js`: skrin (dashboard, stok, order CoffeeHub, tetapan, halaman "akan datang").
- `lang.js`: kamus BM -> EN + enjin tukar bahasa. Tambah baris EN bila tambah teks BM.

## Jualan sebenar (28 Dis)
- Dashboard, Untung & kos dan Ringkasan malam guna jualan POS Odoo melalui worker. Tiada kod = tiada angka, dan tiada data contoh ditunjuk.
- Kod bos = Secret `SALES_KEY` dalam Cloudflare, dibuat di Dashboard (Buat kod baru). Kod cawangan ada di Tetapan > Sambungan Odoo dan nampak cawangan itu sahaja. Kod disimpan dalam `localStorage` peranti, jangan letak dalam repo.
- Hari jualan = 4 pagi ke 4 pagi waktu Malaysia, supaya malam yang habis lepas 12 kekal dalam satu hari.
- Jualan POS Event tidak masuk mana-mana cawangan (ditunjuk sebagai nota). Jualan tanpa resepi (roti, kek, tambahan) tidak masuk Untung & kos.

Kod cawangan: `sa` Shah Alam (Kolej Delima 3), `tp` Tapah, `pa` Puncak Alam.

## Staf (17 Dis)
- `hr.js`: data staf dikongsi admin dan portal: jadual kelas, minggu exam, syif (2 orang setiap syif Petang 5-8 / Malam 8-11, Sab/Ahd 8-12 tgh malam tukar syif, cuti/MC/tuntutan, kehadiran. Disimpan `localStorage` (`amber-hr-v1`) sehingga worker live.
- Peraturan: staf tak boleh diletak dalam syif kalau ada kelas (termasuk 30 minit perjalanan), minggu exam, cuti atau MC.
- `staf.html` + `staf.js` + `staf.css`: portal staf untuk telefon (syif saya, check-in QR, jadual kelas, minggu exam, minta tukar syif, cuti/MC/tuntutan).
- Check-in: QR di admin (Kehadiran) buka `staf.html?ci=<cawangan>&k=<kod hari ini>`. Kod tukar setiap hari. Worker nanti perlu sahkan kod dan masa di server.
- `vendor/qrcode.js`: qrcode-generator 1.4.4 (MIT, Kazuhiko Arase).

## Stok sebenar, kiraan & tally (17 Dis)
- `data.js` ITEMS = stock master Amber (sheet UiTM Tapah 17 Dis): 30 bahan + 18 barang am, min = paras amaran, max = paras penuh, kos/pek, isi satu pek (g/ml/pcs) untuk resepi. Tapah guna stok sebenar; Shah Alam & Puncak Alam masih contoh.
- `RECIPES` = ANGGARAN untuk 31 air (16 oz). Boleh ubah dalam Admin (#resepi), simpan dalam peranti (S.rcp). Bila disahkan, guna untuk Kit BoM Odoo.
- #kira: kiraan buta staf. Cara kira owner: penuh = 1, separuh = 0.5, bawah separuh = 0.
- #tally: kiraan asas + terima − (jualan × resepi) = jangkaan (dibundar ke bawah ikut 0.5), banding dengan kiraan staf. Tally = beza ≤ 0.5.
- Jualan untuk tempoh: masukkan dari laporan POS sehingga worker beri `/admin/sold?br=&from=&to=` → { "Nama air": cawan }.

## Data dikongsi antara telefon (26 Dis)
- `live.js` (`AMBER_LIVE`): SATU sambungan live ke Firebase `/amber` untuk setiap tab, dikongsi `sync.js`, `ops.js`, `hr.js`, `admin.js` dan `staf.js`. Jangan buat `EventSource` lain: browser hadkan 6 sambungan untuk semua tab, lebih dari tu semua laman beku.
- Tulis guna `AMBER_LIVE.put(path, nilai)`. Kalau tiada internet, ia disimpan dalam telefon dan dihantar bila talian kembali.
- Dikongsi: jadual syif, tukar syif, check-in, stok dan kiraan, pengumuman, checklist, tunai, sisa, menu, PIN.
- Cuti, MC dan tuntutan TIDAK dihantar ke database sebab ia tiada login; staf hantar melalui WhatsApp. Jadual kelas dan minggu exam masih dalam telefon masing-masing.
- Harga dalam halaman Menu & harga datang dari Odoo (`config.js` `WORKER`), ubah harga di Odoo.
- Bentuk data yang dibenarkan ada dalam `firebase/database.rules.json`. Tambah laluan baru di situ juga. Peraturan ini semak bentuk sahaja, bukan login.
- Naikkan nombor `?v=` dalam `index.html` dan `staf.html` bila fail `.js` berubah.

## Log masuk dan kunci database
Urutan ini penting. Rules baru menolak sesiapa yang tiada pas, jadi ia ditampal **paling akhir**.
1. Cloudflare > worker `amber-odoo`: tampal `odoo-worker/worker.js` yang baru, tambah Secret `FB_SECRET` (Firebase > Project settings > Service accounts > Database secrets) dan `SALES_KEY` (kod dari Admin > Dashboard).
2. Admin > Tetapan > **PIN baru dan kunci database**: buat PIN, salin untuk setiap cawangan, taip PIN bos yang baru, **Hidupkan**.
3. Pastikan bos dan sekurang-kurangnya seorang staf setiap cawangan boleh masuk.
4. Firebase > Realtime Database > Rules: tampal `firebase/database.rules.json`, **Publish**.

Kalau ada masalah lepas langkah 4, tampal semula rules lama (sejarah git) sementara dibaiki.

- Rekod PIN (hash bergaram) ada di `/amber_private`, yang hanya worker boleh baca. PIN tak boleh dilihat semula, hanya ditukar.
- Peranan dalam pas: `boss`, `bo` (owner cawangan), `sv`, `staff`. Laluan database baru mesti ditambah dalam rules dengan peranan yang betul.
- Orang yang dibuang atau ditukar PIN masih boleh guna pas lama sehingga 12 jam. Untuk putuskan semua orang serta-merta, buat Database secret baru dalam Firebase, tukar `FB_SECRET`, kemudian padam secret lama.
- Lupa PIN bos: skrin PIN bos > **Lupa PIN bos?** > kod `SALES_KEY`.
