# Amber Admin

Laman admin untuk owner dan staf: `/admin/` (contoh: https://kentutayam123.github.io/amber-coffee/admin/).
HTML/CSS/JS biasa, tiada build. Bahasa BM/EN guna enjin yang sama dengan website (`lang.js`).

## Fail
- `config.js`: `ODOO_API` (alamat worker Odoo). Kosong = data contoh, stok disimpan dalam peranti sahaja.
- `data.js`: cawangan, bahan (dari `stok/resepi-dan-stok-amber.xlsx`, paras amaran/penuh masih draf), air, waktu buka, penjana data contoh.
- `admin.js`: skrin (dashboard, stok, order CoffeeHub, tetapan, halaman "akan datang").
- `lang.js`: kamus BM -> EN + enjin tukar bahasa. Tambah baris EN bila tambah teks BM.

## Bila worker Odoo live
Set `ODOO_API` dalam `config.js`. Admin akan panggil (worker perlu sediakan, semua di belakang Cloudflare Access):
- `GET /admin/sales?days=61` -> `{ "sa": [{ "date": "2026-12-17", "rm": 0, "cups": 0, "app": 0, "appRm": 0 }], "tp": [...], "pa": [...] }` (hari terakhir = hari ini setakat ini)
- `GET /admin/stock` -> `{ "sa": { "SUSU-SEGAR": 12.5, ... }, ... }` (dalam pek)
- `GET /admin/orders?limit=12` -> `[{ id, name, branch, items: [[qty, name]], total, pay, time (ms), status: "baru"|"buat"|"siap" }]`
- `POST /admin/stock/receive` dan `/admin/stock/count` dengan `{ branch, code, qty, by, note }`

Kod cawangan: `sa` Shah Alam (Kolej Delima 3), `tp` Tapah, `pa` Puncak Alam.
