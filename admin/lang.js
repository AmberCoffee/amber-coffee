/* English text for Amber Admin. Left: Malay exactly as on the page. Right: English.
   Ingredient and pack names come from data.js. When you add Malay text to the admin, add the English here too. */
window.AMBER_T = Object.assign({
  "Menu admin": "Admin menu", "Buka menu": "Open menu", "Cawangan": "Branch", "Bahasa": "Language", "Amaran stok": "Stock alerts", "Menu utama": "Main menu",
  "Owner · semua cawangan": "Owner · all branches", "Amber Admin: jualan, stok dan operasi Amber Coffee": "Amber Admin: sales, stock and operations for Amber Coffee",
  "Utama": "Main", "Operasi": "Operations", "Stok bahan": "Ingredient stock", "Kandungan": "Content", "Menu, harga & promo": "Menu, prices & promos", "Menu & harga": "Menu & prices",
  "Staf": "Staff", "Portal staf": "Staff portal", "Buka & tutup kedai": "Open & close shop", "Tunai harian": "Daily cash-up", "Rekod sisa": "Waste log",
  "Maklum balas": "Feedback", "Sistem": "System", "Tetapan": "Settings", "Semua cawangan": "All branches", "Stok": "Stock", "Lagi": "More",
  "Data contoh.": "Sample data.", "Nombor jualan dan order di sini belum sebenar. Ia akan jadi live bila Odoo disambung.": "Sales and order numbers here are not real yet. They go live once Odoo is connected.",
  "Live dari Odoo.": "Live from Odoo.", "Data dikemas kini terus dari sistem.": "Data comes straight from the system.",
  "Odoo tak dapat dihubungi.": "Can't reach Odoo.", "Sekarang tunjuk data contoh.": "Showing sample data for now.",
  // dashboard
  "Kedai belum buka sekarang. Ini ringkasan jualan, order app dan stok anda.": "The shops aren't open yet. Here's your summary of sales, app orders and stock.",
  "Semua cawangan sedang buka. Ini ringkasan jualan, order app dan stok.": "All branches are open. Here's your summary of sales, app orders and stock.",
  "Prestasi": "Performance", "Tempoh": "Period", "Hari ini": "Today", "7 hari": "7 days", "30 hari": "30 days", "Jualan": "Sales", "Cawan dijual": "Cups sold",
  "Order app": "App orders", "Stok perlu order": "Stock to order", "item": "items", "Lihat": "View", "Tiada yang habis": "Nothing out of stock",
  "berbanding semalam, masa yang sama": "vs yesterday, same time", "Jualan ikut cawangan": "Sales by branch", "Jadual": "Table", "Carta": "Chart",
  "Air paling laris": "Best-selling drinks", "cawan": "cups", "Tutup": "Closed", "Buka": "Open", "hari ini": "today", "order app": "app orders", "stok rendah": "low stock",
  "Kira stok": "Stock count", "Semak tally": "Tally check", "Resepi & kos": "Recipes & cost", "Sebenar": "Real", "Banding stok ikut sistem (resepi × jualan) dengan kiraan staf.": "Compare the system's stock (recipes × sales) with the staff count.",
  "Kira stok cawangan": "Count branch stock", "Penuh = 1, separuh = 0.5, bawah separuh = 0": "Full = 1, half = 0.5, below half = 0",
  "Kiraan asas": "Starting count", "Stok diterima": "Stock received", "Guna ikut resepi": "Used by recipe", "air dijual": "drinks sold", "Jangkaan sistem": "System expects", "automatik": "automatic", "Kiraan staf": "Staff count", "Dari kiraan": "From count", "Hingga kiraan": "To count",
  "Jualan tempoh ini": "Sales in this period", "Kira stok baru": "New stock count", "bahan ikut resepi": "recipe ingredients", "Kurang dari jangkaan": "Less than expected", "tiada": "none", "Lebih dari jangkaan": "More than expected", "resepi mungkin terlebih": "recipe may be too high", "Beza bersih": "Net difference", "bahan yang tak tally, ikut kos/pek": "items that don't tally, at pack cost",
  "Bahan (tolak ikut resepi)": "Ingredients (deducted by recipe)", "Jangkaan dibundar ikut cara kira staf (separuh = 0.5, bawah separuh = 0). Tally = beza 0.5 atau kurang.": "Expected stock is rounded the way staff count (half = 0.5, below half = 0). Tally = difference of 0.5 or less.",
  "Barang": "Item", "+ Terima": "+ Received", "− Guna ikut resepi": "− Used by recipe", "= Jangkaan sistem": "= System expects", "Beza": "Difference", "Nilai beza": "Value", "Status": "Status", "Tally": "Tally", "Kurang": "Short", "Lebih": "Over", "Tiada resepi": "No recipe", "Belum dikira": "Not counted",
  "Barang am": "General supplies", "Tiada resepi, jadi sistem kira berapa diguna: asas + terima − kiraan": "No recipe, so the system works out how much was used: start + received − count",
  "Kalau tak tally, semak ini": "If it doesn't tally, check these", "Jualan betul?": "Sales right?", "Nombor jualan mesti sama dengan laporan POS untuk tempoh yang sama.": "Sales numbers must match the POS report for the same period.", "Resepi betul?": "Recipes right?",
  "Kalau banyak bahan \"Lebih\", resepi mungkin letak terlalu banyak. Ubah di": "If many items show \"Over\", the recipe may use too much. Change it in", "Stok masuk direkod?": "Deliveries recorded?", "Barang sampai tapi tak tekan Terima stok akan nampak \"Lebih\".": "Stock that arrived without pressing Receive stock shows as \"Over\".",
  "Air dibuang / tumpah?": "Drinks thrown away or spilled?", "Akan nampak \"Kurang\". Rekod sisa datang 22 Dis.": "Shows as \"Short\". Waste log comes on 22 Dec.", "Sejarah kiraan": "Count history", "Stock master": "Stock master",
  "Yang dah buka": "Opened one", "item dikira": "items counted", "Cara kira": "How to count", "Kira yang belum buka dulu. Lepas tu tekan sekali untuk setiap satu yang dah buka (contoh 3 susu dibuka di 3 station = tekan 3 kali):": "Count the unopened ones first. Then tap once for each opened one (e.g. 3 milks open at 3 stations = tap 3 times):", "jumlah": "total", "Penuh": "Full", "Separuh": "Half", "Bawah separuh": "Below half",
  "Termasuk barang am (kebersihan, POS)": "Include general supplies (cleaning, POS)", "Kiraan buta: staf tak nampak angka sistem, supaya kiraan jujur. Kiraan lepas:": "Blind count: staff don't see the system's numbers, so the count stays honest. Last count:", "oleh": "by", "belum buka": "unopened",
  "Siapa yang kira?": "Who is counting?", "Kira barang yang ada di kedai sekarang.": "Count what is in the shop right now.", "Lepas simpan, sistem terus banding dengan jangkaan ikut resepi.": "After saving, the system compares it with the recipe-based expectation.",
  "Resepi & kos setiap cawan": "Recipes & cost per cup", "Sistem guna resepi ini untuk tolak stok bila air dijual.": "The system uses these recipes to deduct stock when drinks are sold.", "Sahkan": "Confirm", "Disahkan": "Confirmed", "untung kasar": "gross profit", "kos bahan": "ingredient cost", "Harga jual": "Price",
  "Kos": "Cost", "Kuantiti": "Quantity", "Bahan": "Item", "Tambah bahan": "Add ingredient", "Guna anggaran asal": "Use original estimate", "Buang": "Remove",
  "Kuantiti ini anggaran standard cawan 16 oz. Hantar SOP air sebenar, atau ubah sendiri di sini dan tekan": "These amounts are standard estimates for a 16 oz cup. Send the real drink SOPs, or change them here and press", "Penutup lid dan dome belum ada harga dalam stock master, jadi kosnya RM0.": "Flat and dome lids have no price in the stock master yet, so they cost RM0.",
  "Kos = kuantiti ÷ isi satu pek × harga pek (dari stock master). Contoh: 18 g kopi = 18 ÷ 1000 × RM60.50 = RM1.09.": "Cost = amount ÷ pack size × pack price (from the stock master). Example: 18 g coffee = 18 ÷ 1000 × RM60.50 = RM1.09.",
  "Air dijual: Shah Alam": "Drinks sold: Shah Alam", "Air dijual: Tapah": "Drinks sold: Tapah", "Air dijual: Puncak Alam": "Drinks sold: Puncak Alam", "Kosongkan": "Clear", "Simpan jualan": "Save sales", "Jualan disimpan": "Sales saved", "contoh": "sample", "sekarang": "now",
  "Cawangan ini guna data contoh. Stok sebenar setakat ini hanya Tapah.": "This branch uses sample data. So far only Tapah has real stock.", "Coklat": "Chocolate", "Kiraan disimpan. Ini perbandingan dengan sistem.": "Count saved. Here is the comparison with the system.",
  "Anda kerja di cawangan mana?": "Which branch do you work at?", "Tukar cawangan": "Change branch", "Tekan nama anda. Nanti anda log masuk dengan e-mel.": "Tap your name. Later you'll sign in with email.", "Cari nama...": "Search name...", "Nama staf ialah contoh sehingga senarai sebenar dimasukkan.": "Staff names are samples until the real list is added.", "Anda": "You", "Tiada": "None",
  "Perlu tindakan": "Needs action", "Cuti & MC": "Leave & MC", "Tukar syif": "Shift swap", "Tunggu kawan setuju": "Waiting for colleague", "Gambar surat MC": "MC letter photo", "Gambar resit": "Receipt photo", "Semua dah selesai. Tiada yang perlu tindakan.": "All done. Nothing needs action.", "Tiada permohonan": "No requests", "Tukar syif, cuti, MC dan tuntutan. Tiada yang berubah sehingga diluluskan. Pilih cawangan di atas untuk tapis.": "Shift swaps, leave, MC and claims. Nothing changes until approved. Pick a branch above to filter.",
  "Cari nama staf...": "Search staff name...", "jam minggu ini": "hours this week", "kelas seminggu": "classes a week", "Tiada exam": "No exams", "Tiada staf dijumpai": "No staff found", "supervisor": "supervisor",
  "Tunjuk semua nama": "Show all names", "Tunjuk yang belum baca sahaja": "Show unread only", "Semua dah baca": "Everyone has read it",
  "Aktif": "Active", "Tak aktif": "Off", "Hidupkan promo": "Turn promo on", "Padam promo": "Delete promo", "Promo dipadam": "Promo deleted", "Tekan sekali lagi untuk padam": "Tap again to delete",
  "Siapa boleh baca": "Who can read", "Semua staf": "All staff", "Supervisor sahaja": "Supervisors only", "Supervisor sahaja: untuk hal duit, disiplin atau perkara sulit.": "Supervisors only: for money, discipline or private matters.",
  "Order app terkini": "Latest app orders", "Order dari app Amber, terus ke cawangan": "Orders from the Amber app, straight to the branch", "Tiada order lagi": "No orders yet",
  "Baru": "New", "Sedang buat": "Making", "Siap": "Ready", "Stok rendah": "Low stock", "Sampai paras amaran setiap bahan": "At or below each ingredient's alert level",
  "Buat order": "Make order", "Semua stok cukup": "All stock is fine", "Tarikh": "Date", "Jumlah": "Total", "Jualan harian ikut cawangan": "Daily sales by branch",
  // stock
  "Cari bahan...": "Search ingredients...", "Kira stok": "Count stock", "Terima stok": "Receive stock", "Semua bahan": "All ingredients", "Semua (3 cawangan)": "All (3 branches)",
  "Cukup": "OK", "Rendah": "Low", "Habis": "Out", "Bahan": "Ingredient", "Paras stok": "Stock level", "Ada sekarang": "In stock", "Status": "Status", "Terima": "Receive",
  "Kopi": "Coffee", "Susu & krim": "Milk & cream", "Sirap & sos": "Syrups & sauces", "Serbuk": "Powders", "Cawan & pembungkus": "Cups & packaging",
  "Stok semua cawangan": "Stock at all branches", "Tekan satu cawangan untuk terima atau kira stok.": "Tap a branch to receive or count stock.",
  "Rekod stok terkini": "Latest stock records", "Stok masuk dan kiraan oleh staf": "Stock received and counts by staff", "Belum ada rekod": "No records yet",
  "Tiada bahan dijumpai": "No ingredients found", "Cara ia berfungsi": "How it works", "Terima stok:": "Receive stock:",
  "bila barang sampai, tekan Terima dan masukkan berapa (contoh +10 botol).": "when goods arrive, tap Receive and enter how many (e.g. +10 bottles).",
  "Amaran:": "Alert:", "setiap bahan ada paras sendiri. Bila stok sampai paras itu, ia masuk senarai order.": "each ingredient has its own level. When stock reaches it, the item goes on the order list.",
  "Tolak automatik:": "Auto-deduct:", "bila Odoo disambung, setiap air yang dijual akan tolak bahan ikut resepi.": "once Odoo is connected, every drink sold deducts its ingredients by recipe.",
  "Staf": "Staff", "Kurang": "Less", "Tambah": "Add", "Buang": "Remove", "Kuantiti": "Quantity", "Tutup ": "Close",
  "Ada sekarang:": "In stock now:", "Stok selepas ini:": "Stock after this:", "Nama staf": "Staff name", "Nota (pilihan)": "Note (optional)", "Batal": "Cancel", "Simpan": "Save",
  "contoh Amaan": "e.g. Amaan", "contoh 2 kotak rosak": "e.g. 2 cartons damaged",
  // supplier order
  "Senarai dibuat sendiri dari stok yang rendah. Ubah kuantiti, kemudian hantar terus ke WhatsApp pembekal.": "The list builds itself from low stock. Adjust the quantities, then send it straight to the supplier's WhatsApp.",
  "Kira semula cadangan": "Recalculate suggestions", "Kosongkan": "Clear", "+ Tambah bahan lain...": "+ Add another ingredient...", "Tambah bahan": "Add ingredient",
  "Tiada bahan rendah di cawangan ini.": "No low ingredients at this branch.", "Order yang sudah dihantar": "Orders sent", "Disimpan dalam peranti ini": "Saved on this device",
  "Belum ada order dihantar": "No orders sent yet", "Hantar semula": "Send again", "Nombor WhatsApp belum diisi": "WhatsApp number not set", "Isi nombor": "Add number", "Tukar": "Change",
  "Pratonton mesej WhatsApp": "WhatsApp message preview", "Senarai kosong": "List is empty",
  "WhatsApp akan buka dengan mesej ini. Tekan Hantar di WhatsApp untuk sahkan.": "WhatsApp opens with this message. Tap Send in WhatsApp to confirm.",
  "Nombor WhatsApp pembekal": "Supplier WhatsApp number", "Order stok akan dihantar ke nombor ini.": "Stock orders will be sent to this number.", "contoh 012-345 6789": "e.g. 012-345 6789",
  // settings
  "Pembekal": "Supplier", "Order stok dihantar ke nombor ini": "Stock orders go to this number", "Disimpan dalam peranti ini.": "Saved on this device.",
  "Nama anda (untuk rekod stok)": "Your name (for stock records)", "contoh Akmal": "e.g. Akmal", "Sambungan Odoo": "Odoo connection",
  "Sumber data jualan, order dan stok": "Where sales, order and stock data come from", "Belum disambung.": "Not connected yet.", "Disambung.": "Connected.",
  "Bila worker Cloudflare siap, admin ini akan guna data Odoo sebenar dan stok dikongsi antara semua staf.": "Once the Cloudflare worker is ready, this admin uses real Odoo data and stock is shared by all staff.",
  "Data datang terus dari Odoo.": "Data comes straight from Odoo.", "Semak worker Cloudflare.": "Check the Cloudflare worker.", "Log masuk:": "Sign-in:",
  "nanti hanya emel owner dan staf yang dibenarkan boleh buka admin ini (Cloudflare Access, kod ke emel).": "later, only approved owner and staff emails can open this admin (Cloudflare Access, code by email).",
  "Set semula data contoh": "Reset sample data",
  // coming soon
  "Apa yang ada": "What's inside",
  "Ubah menu sekali, website dan app terus ikut. Tak perlu sentuh kod.": "Change the menu once and the website and app follow. No code needed.",
  "Harga & air habis": "Prices & sold out", "Tukar harga atau tanda air habis untuk satu cawangan.": "Change prices or mark a drink sold out for one branch.",
  "Gambar air": "Drink photos", "Muat naik gambar baru, siap dipotong untuk app.": "Upload new photos, cut out ready for the app.",
  "Promo": "Promos", "Buat kod promo dan tarikh mula/tamat.": "Create promo codes with start and end dates.",
  "Cawangan & waktu buka": "Branches & opening hours", "Alamat, waktu buka, nombor WhatsApp.": "Address, opening hours, WhatsApp numbers.",
  "Staf mohon cuti, hantar MC dan tuntutan, tukar shift. Owner lulus dengan satu tekan.": "Staff apply for leave, send MCs and claims, swap shifts. The owner approves with one tap.",
  "Cuti": "Leave", "Mohon cuti, baki cuti dikira sendiri.": "Apply for leave, balance worked out automatically.", "MC": "MC", "Ambil gambar MC terus dari telefon.": "Snap the MC straight from the phone.",
  "Tuntutan": "Claims", "Resit belanja kecil, owner lulus.": "Small expense receipts, approved by the owner.", "Tukar shift": "Shift swap", "Staf tukar shift sesama sendiri, owner sahkan.": "Staff swap shifts with each other, the owner confirms.",
  "Senarai semak harian untuk setiap cawangan, dengan gambar dan masa.": "Daily checklist for each branch, with photos and times.",
  "Senarai buka kedai": "Opening checklist", "Mesin, peti sejuk, kebersihan, stok awal.": "Machine, fridge, cleanliness, opening stock.",
  "Senarai tutup kedai": "Closing checklist", "Cuci mesin, kunci, buang sampah.": "Clean the machine, lock up, take out the rubbish.",
  "Bukti gambar": "Photo proof", "Staf ambil gambar, owner nampak terus.": "Staff take a photo, the owner sees it right away.",
  "Kira duit laci setiap malam dan bandingkan dengan jualan POS.": "Count the cash drawer every night and compare it with POS sales.",
  "Kira tunai": "Count cash", "Masukkan jumlah duit kertas dan syiling.": "Enter the notes and coins.", "Beza dengan POS": "Difference vs POS",
  "Kurang atau lebih terus nampak.": "Shortages or overages show up right away.", "Sejarah": "History", "Semua kiraan disimpan ikut cawangan.": "Every count is kept by branch.",
  "Rekod air yang dibuang atau bahan rosak, supaya kos sebenar nampak.": "Log thrown-away drinks or spoiled ingredients, so the real cost shows.",
  "Air dibuang": "Drinks thrown away", "Pilih air dan sebab (salah buat, tumpah).": "Pick the drink and the reason (made wrong, spilled).",
  "Bahan rosak": "Spoiled ingredients", "Susu basi, bahan tamat tempoh: tolak dari stok.": "Spoiled milk, expired items: deducted from stock.",
  "Laporan bulanan": "Monthly report", "Kos sisa setiap cawangan.": "Waste cost per branch.",
  "Komen dan rating pelanggan dari app, ikut cawangan.": "Customer comments and ratings from the app, by branch.", "Rating": "Ratings",
  "Purata bintang setiap cawangan.": "Average stars per branch.", "Komen": "Comments", "Baca dan tanda sudah diselesaikan.": "Read them and mark them as resolved.",
  "Laporan": "Reports", "Untung & kos": "Profit & cost", "Akses & peranan": "Access & roles",
  "Berapa untung sebenar setiap cawan, setiap cawangan, setiap bulan.": "Your real profit per cup, per branch, per month.",
  "Kos setiap cawan": "Cost per cup", "Dikira dari resepi dan harga pek setiap bahan.": "Worked out from the recipes and each ingredient's pack price.",
  "Untung kasar": "Gross profit", "Jualan tolak kos bahan, ikut cawangan dan air.": "Sales minus ingredient cost, by branch and drink.",
  "Bulan ke bulan": "Month on month", "Bandingkan jualan, cawan dan untung dengan bulan lepas.": "Compare sales, cups and profit with last month.",
  "Air paling untung": "Most profitable drinks", "Bukan sahaja paling laris, tapi paling banyak untung.": "Not just the best sellers, but the ones that earn the most.",
  "Log masuk dengan e-mel dan kod sekali guna. Setiap orang nampak apa yang perlu sahaja.": "Sign in with email and a one-time code. Everyone sees only what they need.",
  "Boss": "Boss", "Nampak semua: jualan, laporan untung, order pembekal, tetapan.": "Sees everything: sales, profit reports, supplier orders, settings.",
  "Supervisor": "Supervisor", "Urus cawangan sendiri: stok, checklist, lulus syif.": "Runs their own branch: stock, checklists, shift approvals.",
  "Terima stok, checklist, mohon cuti dan MC.": "Receive stock, checklists, apply for leave and MC.",
  "Buang akses": "Remove access", "Staf berhenti? Buang e-mel, akses terus tamat.": "Staff member left? Remove their email and access ends at once.",
  "Pengumuman": "Announcements",
  "Pelanggan": "Customers",
  "Promo & kod": "Promos & codes",
  "Ringkasan malam": "Nightly summary",
  "Log aktiviti": "Activity log",
  "Semak kod game di kaunter dan urus promo.": "Check game codes at the counter and manage promos.",
  "Semak kod Musang Kejar": "Check a Musang Kejar code",
  "Pelanggan tunjuk kod dari app. Setiap kod hanya boleh guna sekali.": "The customer shows the code from the app. Each code works only once.",
  "Semak": "Check",
  "Sekarang senarai kod yang dah guna disimpan dalam peranti ini. Bila Odoo disambung, ia dikongsi semua cawangan supaya kod tak boleh guna dua kali di cawangan lain.": "For now the list of used codes is kept on this device. Once Odoo is connected it is shared by all branches, so a code can't be used twice at another branch.",
  "Kod terkini digunakan": "Latest codes used",
  "Promo aktif": "Active promos",
  "Hidupkan atau tutup promo": "Turn promos on or off",
  "Promo baru": "New promo",
  "kali digunakan · Semua cawangan": "times used · All branches",
  "kali digunakan ·": "times used ·",
  "Promo baru akan keluar dalam app bila menu dikongsi siap (20 Dis).": "New promos show in the app once the shared menu is ready (20 Dec).",
  "Kod sudah digunakan": "Code already used",
  "Format kod salah": "Wrong code format",
  "Kod betul nampak macam MUSANG-7KQ2.": "A real code looks like MUSANG-7KQ2.",
  "Kod sah. Diskaun 10% untuk harga air.": "Valid code. 10% off the drinks.",
  "Belum pernah digunakan.": "Never used before.",
  "Tanda sudah guna": "Mark as used",
  "Siap. Kod ditanda sudah guna.": "Done. Code marked as used.",
  "Beri diskaun 10% di POS.": "Give the 10% discount in the POS.",
  "Belum ada": "None yet",
  "contoh Diskaun Minggu Peperiksaan": "e.g. Exam Week Discount",
  "contoh EXAM10": "e.g. EXAM10",
  "contoh Tunjuk kad matrik": "e.g. Show student card",
  "Nama promo": "Promo name",
  "Kod (pilihan)": "Code (optional)",
  "Jenis": "Type",
  "Diskaun %": "% discount",
  "Diskaun RM": "RM discount",
  "Nilai": "Value",
  "Nota untuk staf": "Note for staff",
  "Siapa ubah stok, order, promo atau tetapan, dan bila.": "Who changed stock, orders, promos or settings, and when.",
  "Semua": "All",
  "Order": "Orders",
  "Log ini tak boleh dipadam oleh staf. Bila log masuk siap (19 Dis), setiap rekod ikut e-mel orang yang buat.": "Staff can't delete this log. Once sign-in is ready (19 Dec), every record carries the email of whoever made it.",
  "Belum ada aktiviti": "No activity yet",
  "Padam": "Delete",
  "contoh Mesyuarat Isnin 3 ptg": "e.g. Monday meeting 3 pm",
  "Pengumuman staf": "Staff announcements",
  "Hantar notis ke cawangan. Staf tekan \"Dah baca\", boss nampak siapa belum.": "Send notices to branches. Staff tap \"Read\" and the boss sees who hasn't.",
  "Disematkan": "Pinned",
  "Nyahsemat": "Unpin",
  "Semat": "Pin",
  "dah baca": "read",
  "Pengumuman baru": "New announcement",
  "Terus nampak di portal staf": "Shows straight away in the staff portal",
  "Tajuk": "Title",
  "Mesej": "Message",
  "Hantar ke": "Send to",
  "Sematkan di atas": "Pin to the top",
  "Hantar pengumuman": "Post announcement",
  "Tiada pengumuman": "No announcements",
  "Tulis notis untuk staf...": "Write a notice for staff...",
  "Contoh nama staf dipaparkan. Senarai sebenar masuk bila portal staf siap (21 Dis).": "Sample staff names shown. The real list comes with the staff portal (21 Dec).",
  "Setiap malam selepas kedai tutup, boss dapat ringkasan ini di telefon.": "Every night after closing, the boss gets this summary on the phone.",
  "Bila dan ke mana": "When and where",
  "Masa hantar": "Send time",
  "Saluran": "Channel",
  "Penerima": "Recipients",
  "Mula bila worker live (18 Dis)": "Starts when the worker is live (18 Dec)",
  "Apa yang ada dalam ringkasan": "What's in the summary",
  "Jualan setiap cawangan": "Sales per branch",
  "Jumlah RM dan cawan hari ini.": "Today's RM total and cups.",
  "Berapa order masuk dari app.": "How many orders came from the app.",
  "Air nombor satu hari ini.": "Today's number one drink.",
  "Bahan yang sampai paras amaran, ikut cawangan.": "Ingredients at their alert level, by branch.",
  "Checklist tutup kedai": "Closing checklist",
  "Cawangan mana belum tutup dengan betul (lepas 22 Dis).": "Which branches haven't closed properly (after 22 Dec).",
  "Salin teks": "Copy text",
  "Pratonton malam ini (data contoh)": "Tonight's preview (sample data)",
  "Boss": "Boss",
  "Portal staf Amber Coffee: syif, check-in, jadual kelas, cuti": "Amber Coffee staff portal: shifts, check-in, class timetable, leave",
  "Portal Staf": "Staff Portal",
  "Portal staf": "Staff portal",
  "Untuk telefon staf": "For staff phones",
  "Syif": "Shifts",
  "Kelas": "Classes",
  "Mohon": "Requests",
  "Check-in dibuka 1 jam sebelum syif.": "Check-in opens 1 hour before the shift.",
  "Hai,": "Hi,",
  "Syif seterusnya": "Next shift",
  "jam minggu ini": "hours this week",
  "syif minggu ini": "shifts this week",
  "minggu exam ditanda": "exam weeks marked",
  "Dah baca": "Read",
  "Syif saya": "My shifts",
  "Nak tukar? Minta di sini. Syif kekal nama anda sehingga supervisor lulus.": "Need to swap? Ask here. The shift stays in your name until the supervisor approves.",
  "Hadir": "Present",
  "Jadual kelas": "Class timetable",
  "Tiada kelas": "No classes",
  "Tambah kelas": "Add class",
  "Minggu exam": "Exam weeks",
  "Cuti, MC dan tuntutan belanja. Boss lulus dari admin.": "Leave, MC and expense claims. The boss approves from the admin.",
  "Permohonan saya": "My requests",
  "contoh CSC110": "e.g. CSC110",
  "Hari": "Day",
  "Mula": "Start",
  "Tamat": "End",
  "Kod subjek": "Subject code",
  "Hantar MC": "Send MC",
  "contoh Demam": "e.g. Fever",
  "Tarikh MC mula": "MC start date",
  "Hingga": "To",
  "Dari": "From",
  "Sebab": "Reason",
  "Gambar surat MC": "Photo of the MC",
  "Gambar resit": "Photo of the receipt",
  "Tekan untuk ambil gambar": "Tap to take a photo",
  "Hantar": "Send",
  "Minta tukar syif": "Ask to swap shift",
  "contoh Ada kuiz": "e.g. I have a quiz",
  "Siapa boleh ganti?": "Who can cover?",
  "Lapang": "Free",
  "Kawan perlu setuju dulu, kemudian supervisor lulus. Sehingga itu syif masih nama anda.": "Your colleague agrees first, then the supervisor approves. Until then the shift is still yours.",
  "Hantar permintaan": "Send request",
  "Selamat datang": "Welcome",
  "Pilih nama anda. Nanti anda log masuk dengan e-mel.": "Pick your name. Later you'll sign in with email.",
  "Nama di sini ialah contoh sehingga senarai staf sebenar dimasukkan.": "These names are samples until the real staff list is added.",
  "Tukar": "Change",
  "Tiada syif lagi": "No shifts yet",
  "Jadual minggu depan akan keluar di sini.": "Next week's roster will show here.",
  "Kawan minta tolong ganti": "A colleague asks you to cover",
  "Tak boleh": "Can't",
  "Boleh, saya ganti": "Yes, I'll cover",
  "Tanda minggu exam anda": "Mark your exam weeks",
  "Supaya jadual syif elak minggu exam.": "So the roster avoids your exam weeks.",
  "Tunggu kawan setuju": "Waiting for colleague",
  "Tunggu supervisor lulus": "Waiting for supervisor",
  "Diluluskan": "Approved",
  "Ditolak": "Rejected",
  "Tak datang": "No-show",
  "Tiada syif dalam 2 minggu ini": "No shifts in these 2 weeks",
  "Permintaan tukar saya": "My swap requests",
  "Isi sekali setiap semester. Syif tak akan diletak masa anda ada kelas (termasuk 30 minit perjalanan).": "Fill this in once a semester. You won't get shifts during classes (including 30 minutes to walk over).",
  "Tekan minggu yang anda ada peperiksaan. Boss akan cari pengganti awal.": "Tap the weeks you have exams. The boss will find cover early.",
  "Menunggu": "Pending",
  "Lulus": "Approved",
  "Belum ada permohonan": "No requests yet",
  "Mohon cuti": "Apply for leave",
  "Tuntut belanja": "Claim an expense",
  "Jumlah (RM)": "Amount (RM)",
  "contoh 12.50": "e.g. 12.50",
  "Beli apa?": "What did you buy?",
  "contoh Ais 2 beg": "e.g. 2 bags of ice",
  "contoh Balik kampung": "e.g. Going home",
  "Mohon sekurang-kurangnya 3 hari awal. Syif anda pada hari cuti akan dicari pengganti selepas lulus.": "Apply at least 3 days ahead. Cover for your shifts is arranged after approval.",
  "Kod QR tak sah": "QR code not valid",
  "Anda sedang bekerja": "You're on shift",
  "Syif selesai": "Shift done",
  "Check-in sekarang": "Check in now",
  "Tepat masa": "On time",
  "Batal": "Cancel",
  "Simpan": "Save",
  "Tiada staf lain di cawangan ini": "No other staff at this branch",
  "Jadual syif": "Shift roster",
  "Permohonan": "Requests",
  "Kehadiran": "Attendance",
  "Jam & gaji": "Hours & pay",
  "Senarai staf": "Staff list",
  "Staf yang ada kelas, exam atau cuti tak boleh dipilih untuk syif itu.": "Staff with a class, exam or leave can't be picked for that shift.",
  "Minggu ini": "This week",
  "Isi automatik": "Auto-fill",
  "Kongsi ke WhatsApp": "Share to WhatsApp",
  "syif kurang orang": "shifts short of staff",
  "Semua syif cukup orang": "Every shift is fully staffed",
  "staf di cawangan ini": "staff at this branch",
  "tiada staf exam minggu ini": "no staff in exams this week",
  "Lewat": "Late",
  "Kurang orang": "Short-staffed",
  "6 minggu akan datang": "Next 6 weeks",
  "Syif yang berisiko kurang orang sebab kelas, exam atau cuti": "Shifts at risk of being short because of classes, exams or leave",
  "Tiada exam": "No exams",
  "Selamat": "Safe",
  "Staf tanda minggu exam dalam portal. Cari pengganti awal untuk minggu merah.": "Staff mark exam weeks in the portal. Find cover early for red weeks.",
  "Jam minggu ini": "Hours this week",
  "Supaya syif dibahagi adil": "So shifts are shared fairly",
  "jam": "h",
  "staf dipilih": "staff picked",
  "Dipilih": "Picked",
  "(dipilih sebelum ini)": "(picked earlier)",
  "Siap": "Done",
  "Kunci = staf ada kelas (termasuk 30 minit perjalanan), minggu exam, cuti atau MC.": "Lock = the staff member has a class (incl. 30 min to walk), exams, leave or MC.",
  "Permohonan staf": "Staff requests",
  "Tukar syif, cuti, MC dan tuntutan. Tiada yang berubah sehingga diluluskan.": "Shift swaps, leave, MC and claims. Nothing changes until approved.",
  "Tukar syif": "Shift swaps",
  "Staf ganti setuju dulu, kemudian supervisor atau boss lulus": "The covering staff agrees first, then a supervisor or the boss approves",
  "Tiada permintaan tukar syif": "No swap requests",
  "Cuti, MC & tuntutan": "Leave, MC & claims",
  "Gambar MC dan resit dimuat naik oleh staf": "MC and receipt photos are uploaded by staff",
  "Gambar surat MC dilampirkan": "MC photo attached",
  "Gambar resit dilampirkan": "Receipt photo attached",
  "Tunggu kelulusan": "Awaiting approval",
  "Tunggu staf ganti setuju": "Waiting for cover to agree",
  "Tolak": "Reject",
  "Staf imbas kod QR di kaunter bila sampai. Lewat dan tak datang terus nampak.": "Staff scan the QR code at the counter on arrival. Late and no-shows show up at once.",
  "Hari ini": "Today",
  "Belum check-in": "Not checked in",
  "Tiada staf dijadualkan": "No staff scheduled",
  "Rekod kehadiran setiap staf": "Attendance for each staff member",
  "Check-in staf": "Staff check-in",
  "Imbas dengan kamera telefon bila sampai di kaunter.": "Scan with the phone camera on arrival at the counter.",
  "Kod hari ini": "Today's code",
  "Cetak QR": "Print QR",
  "Kod tukar setiap hari, jadi gambar QR semalam tak boleh guna. Paparkan di tablet kaunter atau cetak setiap pagi.": "The code changes daily, so yesterday's QR photo won't work. Show it on the counter tablet or print it each morning.",
  "Jam kerja & gaji": "Hours & pay",
  "Jam dikira dari check-in dan check-out. Kadar sejam boleh diubah.": "Hours come from check-in and check-out. Hourly rates can be changed.",
  "Muat turun CSV": "Download CSV",
  "jam bekerja": "hours worked",
  "anggaran gaji": "estimated pay",
  "staf bekerja bulan ini": "staff worked this month",
  "Jam": "Hours",
  "Kadar sejam": "Hourly rate",
  "Gaji": "Pay",
  "RM / jam": "RM / h",
  "Kadar asal RM6.50 sejam (owner, 21 Dis). Boleh tukar untuk setiap staf. Kadar minimum ikut jam ditetapkan kerajaan, semak sebelum bayar.": "Default rate RM6.50 an hour (owner, 21 Dec). You can change it for each person. The government sets the hourly minimum, so check before paying.",
  "Jadual kelas dan minggu exam diisi oleh staf sendiri dalam portal.": "Staff fill in their own class timetable and exam weeks in the portal.",
  "Buka portal staf": "Open staff portal",
  "Syif minggu ini": "Shifts this week",
  "Exam:": "Exams:",
  "Minggu lepas": "Last week",
  "Minggu depan": "Next week",
  "Semalam": "Yesterday",
  "Esok": "Tomorrow",
  "Bulan lepas": "Last month",
  "Bulan depan": "Next month",
  "Nama staf ialah contoh sehingga senarai sebenar dimasukkan.": "Staff names are samples until the real list is added.",
  // toasts and short words
  "baru tadi": "just now"
}, window.AMBER_T || {});
window.AMBER_R = [
  [/^Hari ini di (.+)$/, "Today at $1"], [/^(\d+) staf$/, "$1 staff"], [/^(\d+) supervisor$/, "$1 supervisors"], [/^(\d+) ada exam$/, "$1 have exams"], [/^(\d+) belum baca$/, "$1 not read"],
  [/^(\d+) staf di (\d+) cawangan\. Jadual kelas dan minggu exam diisi oleh staf sendiri dalam portal\.$/, "$1 staff at $2 branches. Staff fill in their own class timetable and exam weeks in the portal."],
  [/^(\d+) staf · ([\d.,]+) jam ·\s*$/, "$1 staff · $2 h · "], [/^Staf ·$/, "Staff ·"],
  [/^Tambah satu yang dah buka: (.+)$/, "Add one opened: $1"], [/^Kurang satu (.+)$/, "One less $1"],
  [/^Semak stok (.+)$/, "Stock check $1"], [/^Kira stok (Shah Alam|Tapah|Puncak Alam)$/, "Stock count $1"], [/^Simpan kiraan \((\d+)\/(\d+)\)$/, "Save count ($1/$2)"], [/^(\d+) item belum dikira\. Isi 0 kalau habis\.$/, "$1 items not counted yet. Enter 0 if empty."],
  [/^(\d+) kiraan$/, "$1 counts"], [/^guna ([\d.,]+)$/, "used $1"], [/^Anggaran · (\d+)\/(\d+) disahkan$/, "Estimate · $1/$2 confirmed"], [/^(.+) hilang \/ terlebih guna$/, "$1 missing / overused"],
  [/^Dari (.+) hingga (.+)\. Salin dari laporan jualan POS.*$/, "From $1 to $2. Copy from the POS sales report (Odoo: Point of Sale → Reporting → Sales by product). Once Odoo is connected, this fills in by itself."],
  [/^Ini jangkaan sistem sekarang sejak kiraan (.+)\. Minta staf$/, "This is what the system expects now since the count on $1. Ask staff to"], [/^(\d+) item$/, "$1 items"],
  [/^Jadual syif (Shah Alam|Tapah|Puncak Alam)$/, "$1 shift roster"], [/^Kehadiran (Shah Alam|Tapah|Puncak Alam)$/, "$1 attendance"],
  [/^(\d+) syif$/, "$1 shifts"], [/^minggu exam: (.+)$/, "exam week: $1"], [/^Syif anda di (.+)$/, "$1"],
  [/^Tiada syif anda di (.+) sekarang$/, "You have no shift at $1 now"], [/^Imbas QR hari ini di kaunter (.+)\.$/, "Scan today's QR at the $1 counter."],
  [/^Semak tab Syif\. Kalau ganti kawan, minta supervisor kemas kini jadual\.$/, "Check the Shifts tab. If you're covering for someone, ask the supervisor to update the roster."],
  [/^Selamat (pagi|tengah hari|petang|malam), (.+)$/, (m, a, n) => ({ "pagi": "Good morning", "tengah hari": "Good afternoon", "petang": "Good afternoon", "malam": "Good evening" }[a] + ", " + n)],
  [/^(.+) · (Tutup|Buka)$/, (m, a, b) => a + " · " + (b === "Buka" ? "Open" : "Closed")],
  [/^(.+) · kiraan dalam pek \/ botol \/ kotak$/, "$1 · counted in packs / bottles / cartons"],
  [/^Penuh ([\d.,]+)$/, "Full $1"], [/^(\d+) item$/, "$1 items"], [/^(\d+) habis$/, "$1 out"],
  [/^berbanding (\d+) hari sebelumnya$/, "vs the $1 days before"], [/^(\d+) hari terakhir, RM sehari, sampai semalam\.$/, "Last $1 days, RM per day, up to yesterday."],
  [/^(\d+) hari terakhir$/, "Last $1 days"], [/^(\d+) hari$/, "$1 days"], [/^Siap (\d+) Dis$/, "Ready $1 Dec"], [/^(\d+) Dis$/, "$1 Dec"], [/^\+(\d+) lagi$/, "+$1 more"],
  [/^Order stok ke (.+)$/, "Stock order to $1"], [/^Hantar ke WhatsApp (.+)$/, "Send to $1 on WhatsApp"], [/^Nombor WhatsApp (.+)$/, "$1 WhatsApp number"], [/^Nombor (.+)$/, "$1 number"],
  [/^Berapa (\w+) sampai\?$/, (m, u) => `How many ${window.AMBER_T[u] || u} arrived?`], [/^Berapa (\w+) ada sekarang\?$/, (m, u) => `How many ${window.AMBER_T[u] || u} are there now?`],
  [/^Kira: ([\d.,]+) (\w+)$/, (m, q, u) => `Count: ${q} ${window.AMBER_T[u] || u}`], [/^([+-][\d.,]+) (beg|kotak|tin|botol|pek)$/, (m, q, u) => `${q} ${window.AMBER_T[u]}`],
  [/^Stok (Shah Alam|Tapah|Puncak Alam)$/, "$1 stock"], [/^Kuantiti (.+)$/, (m, n) => "Quantity " + (window.AMBER_T[n] || n)]
];
window.AMBER_P = (() => { // phrase pieces for mixed lines, e.g. "Madu · Botol 1 kg" or "botol · amaran 1"
  const D = window.AMBER_DATA, out = [];
  const q = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (D) {
    [...D.ITEMS].sort((a, b) => b.name.length - a.name.length).forEach(it => out.push([new RegExp("(^|[^\\w])" + q(it.name) + "(?![\\w])", "g"), "$1" + it.en]));
    [...new Map(D.ITEMS.map(it => [it.pack, it.packEn]))].sort((a, b) => b[0].length - a[0].length).forEach(([p, e]) => out.push([new RegExp(q(p) + "(?![\\w])", "g"), e]));
  }
  [["tinggal", "left"], ["amaran", "alert"], ["penuh", "full"], ["ada", "have"], ["beg", "bags"], ["kotak", "cartons"], ["botol", "bottles"], ["pek", "packs"], ["tin", "tins"], ["Cukup", "OK"], ["Rendah", "Low"], ["Habis", "Out"]]
    .forEach(([a, b]) => out.push([new RegExp("\\b" + a + "\\b", "g"), b]));
  return out;
})();
/* Amber Coffee: Bahasa Melayu / English switch.
   The page is written in Malay. In English mode this swaps every visible text (and placeholders, labels, alt text)
   for its English version, including text that the page's own scripts add later. Choice is kept in localStorage.
   To add a translation: put "Malay text": "English text" in T below (exact text, spaces don't matter).
   Text with numbers or names that change goes in R (patterns). Anything inside translate="no" stays as it is
   (for example the WhatsApp order message, which our staff read in Malay). */
(() => {
  const KEY = "amber-lang";
  const T = window.AMBER_T || {}, R = window.AMBER_R || [], P = window.AMBER_P || [];
  const ATTRS = ["placeholder", "aria-label", "title", "alt"];
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  let lang = "en"; // English is the main language (owner, 23 Dec 2026); BM only when the person picked it
  try { lang = localStorage.getItem(KEY) === "ms" ? "ms" : "en"; } catch (e) {}
  const miss = window.__amberMiss = new Set();
  const tr = (s) => { // Malay -> English for one piece of text; returns s itself when nothing fits
    const k = norm(s);
    if (!k || !/[a-z]/i.test(k)) return s;
    if (Object.prototype.hasOwnProperty.call(T, k)) return T[k];
    for (const [re, to] of R) { re.lastIndex = 0; if (re.test(k)) { re.lastIndex = 0; return k.replace(re, typeof to === "function" ? (...a) => to(...a) : to); } }
    const lead = k.match(/^([·•\-–—]\s*)(.+)$/);
    if (lead) { const r = tr(lead[2]); if (r !== lead[2]) return lead[1] + r; }
    let out = k, hit = false;
    for (const [re, to] of P) { re.lastIndex = 0; if (re.test(out)) { hit = true; re.lastIndex = 0; out = out.replace(re, to); } }
    if (hit) return out;
    miss.add(k);
    return s;
  };
  const keepSpace = (orig, en) => { const a = orig.match(/^\s*/)[0], b = orig.match(/\s*$/)[0]; return a + en + b; };
  const textMem = new WeakMap(), attrMem = new WeakMap(), htmlMem = new WeakMap();
  const skip = (el) => !el || el.closest("script,style,textarea,svg,[translate=no],[data-en]") !== null;
  const doText = (n) => {
    if (skip(n.parentElement)) return;
    const cur = n.nodeValue, m = textMem.get(n);
    if (lang === "en") {
      if (m && cur === m.en) return;
      const en = tr(cur);
      if (en === cur || norm(en) === norm(cur)) { textMem.delete(n); return; }
      const out = keepSpace(cur, en);
      const p = n.parentElement;
      if (p.tagName === "OPTION" && !p.hasAttribute("value")) p.setAttribute("value", norm(cur)); // keep what the form sends
      textMem.set(n, { bm: cur, en: out }); n.nodeValue = out;
    } else if (m) { if (cur === m.en) n.nodeValue = m.bm; textMem.delete(n); }
  };
  const doAttrs = (el) => {
    if (skip(el)) return;
    let mem = attrMem.get(el);
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const cur = el.getAttribute(a), m = mem && mem[a];
      if (lang === "en") {
        if (m && cur === m.en) continue;
        const en = tr(cur);
        if (en === cur) { if (m) delete mem[a]; continue; }
        if (!mem) attrMem.set(el, mem = {});
        mem[a] = { bm: cur, en }; el.setAttribute(a, en);
      } else if (m) { if (cur === m.en) el.setAttribute(a, m.bm); delete mem[a]; }
    }
  };
  const doHtml = (el) => { // whole blocks whose English needs a different word order: <h1 data-en="...">
    const m = htmlMem.get(el);
    if (lang === "en") { if (!m) { htmlMem.set(el, el.innerHTML); el.innerHTML = el.getAttribute("data-en"); if (booted) el.setAttribute("data-swapped", ""); } }
    else if (m !== undefined) { el.innerHTML = m; htmlMem.delete(el); el.setAttribute("data-swapped", ""); }
  };
  const walk = (root) => {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    if (root.hasAttribute("data-en")) return doHtml(root);
    root.querySelectorAll("[data-en]").forEach(doHtml);
    doAttrs(root);
    root.querySelectorAll("[" + ATTRS.join("],[") + "]").forEach(doAttrs);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) doText(n);
  };
  const meta = () => {
    document.documentElement.lang = lang === "en" ? "en" : "ms";
    const d = document.querySelector('meta[name="description"]');
    if (d) { if (!d.dataset.bm) d.dataset.bm = d.content; d.content = lang === "en" ? tr(d.dataset.bm) : d.dataset.bm; }
    document.querySelectorAll("[data-lang]").forEach(b => {
      if (b.dataset.lang === "toggle") { b.textContent = lang === "en" ? "BM" : "EN"; b.setAttribute("aria-label", lang === "en" ? "Tukar ke Bahasa Melayu" : "Switch to English"); }
      else b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
  };
  let queue = new Set(), busy = false;
  const flush = () => { busy = false; const q = queue; queue = new Set(); q.forEach(x => { if (x.isConnected) walk(x); }); };
  const mo = new MutationObserver((list) => {
    if (lang !== "en") return;
    for (const r of list) {
      if (r.type === "characterData") queue.add(r.target);
      else if (r.type === "attributes") queue.add(r.target);
      else r.addedNodes.forEach(x => queue.add(x));
    }
    if (!busy) { busy = true; queueMicrotask(flush); }
  });
  const set = (l) => {
    lang = l === "en" ? "en" : "ms";
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    walk(document.body); meta();
    document.dispatchEvent(new CustomEvent("amber-lang", { detail: lang }));
  };
  window.AmberLang = { get lang() { return lang; }, set, t: (s) => lang === "en" ? tr(s) : s };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-lang]"); if (b) { e.preventDefault(); set(b.dataset.lang === "toggle" ? (lang === "en" ? "ms" : "en") : b.dataset.lang); } });
  let booted = false;
  const start = () => {
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    if (lang === "en") walk(document.body);
    meta(); booted = true;
  };
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
