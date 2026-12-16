# amber-pay: bayaran online (toyyibPay) untuk app Amber

Pelayan kecil (Cloudflare Worker) yang simpan kunci rahsia toyyibPay, supaya kunci tak pernah ada dalam app.

- `POST /bill` kira jumlah dari senarai air (guna harga dalam `PRICES`, bukan dari telefon), buat bil toyyibPay.
- `GET /status?billcode=...` semak dengan toyyibPay sama ada bil betul-betul dah dibayar. App hanya percaya jawapan ni.
- `POST /callback` toyyibPay beritahu ada bayaran (direkod dalam log).
- `GET /health` tunjuk tetapan dah lengkap atau belum (tiada rahsia ditunjuk).

Screenshot bayaran: `POST /proof` simpan gambar dalam R2 (bucket `amber-proofs`, binding `PROOFS`) dan bagi pautan rahsia untuk mesej WhatsApp. Letak peraturan R2 untuk padam selepas 30 hari.

Peraturan harga sama macam app: setiap 4 cawan, yang paling murah percuma; kod 10% hanya bila tiada cawan percuma; tambah caj hantar RM2 (tetap, semua kolej).

## Tetapan (Cloudflare > Workers > amber-pay > Settings > Variables and Secrets)

| Nama | Jenis | Contoh |
|---|---|---|
| `TOYYIB_KEY` | **Secret** | kunci rahsia dari toyyibPay (Settings) |
| `TOYYIB_CATEGORY` | Text | Category Code dari toyyibPay |
| `TOYYIB_BASE` | Text | `https://dev.toyyibpay.com` (ujian) atau `https://toyyibpay.com` (betul) |
| `APP_URL` | Text | `https://ambercoffee.github.io/amber-coffee/app/` |
| `ALLOWED_ORIGINS` | Text | `https://ambercoffee.github.io` |
| `PRICES` | Text | `{"Mocha": 8.5, "Signature Amber Latte": 9.9}` |
| `DELIVERY_FEE` | Text | `2` (boleh biar kosong, default RM2) |
| `CHARGE_CUSTOMER` | Text | `1` kalau pelanggan tanggung caj toyyibPay, kosong kalau Amber tanggung |

Lepas worker hidup, letak alamat worker dalam `app/index.html` pada `const PAY_API = "https://amber-pay.NAMA.workers.dev";`. Butang "Online (FPX)" akan keluar dalam bakul.
