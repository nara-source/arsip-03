// Nara Store — Bot CS Otomatis (tanpa backend, murni JavaScript)
// Basis pengetahuan: pencocokan kata kunci atas pertanyaan seputar Nara Store.
// Bot ini JUJUR: di luar pengetahuannya ia mengatakan tidak tahu dan
// mengarahkan ke email CS. Hal SANGAT MENDESAK langsung diarahkan ke email
// support@sbmedia.my.id — jangan suruh user menunggu bot untuk hal mendesak.
var CS_BOT_EMAIL = "support@sbmedia.my.id";
var CS_BOT_QUICK_REPLIES = ["Cara membeli", "Cara menjual", "Metode pembayaran", "Refund", "Hubungi CS"];

var CS_BOT_URGENT_KEYWORDS = [
  "sudah bayar", "sudah membayar", "bayar tapi", "sudah transfer", "uang sudah",
  "tidak diterima", "tidak dikirim", "file tidak", "belum diterima", "belum dikirim",
  "diretas", "dicuri", "dibobol", "akun hilang", "akun diambil",
  "penipuan", "ditipu", "menipu", "scam",
  "malware", "virus", "berbahaya", "phishing", "kode berbahaya",
  "sengketa besar", "uang hilang", "dana tidak"
];

var CS_BOT_KNOWLEDGE = [
  {
    keys: ["cara membeli", "cara beli", "bagaimana membeli", "gimana beli", "beli website", "membeli"],
    answer: "Cara membeli di Nara Store — tanpa login pun bisa: sebagai pengunjung Anda bisa langsung buka Katalog, lihat detail, klik Tambah ke Keranjang atau Beli Sekarang, lalu di Checkout isi nama dan email pembeli dan pilih metode pembayaran. Tidak perlu login Google untuk membeli. 5) File dikirim maks. 1x24 jam setelah pembayaran terkonfirmasi. Panduan lengkap ada di Pusat Bantuan, bagian Cara Membeli.",
    link: { text: "Lihat Cara Membeli", href: "bantuan#cara-membeli" }
  },
  {
    keys: ["cara menjual", "cara jual", "gimana jual", "jual website", "menjadi penjual", "jadi penjual", "pasang listing"],
    answer: "Cara menjual di Nara Store: 1) Masuk dengan akun Google di halaman Masuk — menjual WAJIB login, karena data penjual disimpan di Forgebase. 2) Baca Aturan Penjual sampai selesai. 3) Buka Jual Website, isi nama, kategori, harga, deskripsi, teknologi, link demo (bebas, tidak diblokir) dan link tambahan, lalu unggah gambar produk (maks. 5 gambar, tiap gambar maks. 5 MB) — tunggu sampai upload 100% baru klik Pasang Listing. 4) Centang persetujuan Aturan Penjual, lalu pasang listing. Listing langsung tampil di katalog. Ingat: deskripsi harus jujur, karya harus asli milik Anda, dan file wajib dikirim maks. 1x24 jam.",
    link: { text: "Baca Aturan Penjual", href: "aturan-penjual" }
  },
  {
    keys: ["login google", "masuk google", "cara login", "cara masuk", "sign in", "daftar", "buat akun", "login"],
    answer: "Login Google di Nara Store: klik tombol Masuk dengan Google di header atau buka halaman Masuk, lalu pilih akun Google Anda. Nara Store tidak pernah meminta atau menyimpan kata sandi Google Anda — Google hanya membagikan nama, email, dan foto profil setelah Anda menyetujuinya. Login hanya wajib sebelum MENJUAL. Untuk membeli, Anda bisa lanjut sebagai pengunjung tanpa login.",
    link: { text: "Buka Halaman Masuk", href: "login" }
  },
  {
    keys: ["pengunjung", "mode pengunjung", "tanpa login", "lihat-lihat", "belanja tanpa login", "tanpa akun", "tidak login"],
    answer: "Ya, Anda bisa berbelanja tanpa login. Pilih \"Lanjutkan sebagai Pengunjung\" di halaman Masuk, lalu lihat-lihat katalog, buka detail website, masukkan ke keranjang, dan checkout — cukup isi nama dan email di form checkout. Tidak ada akun demo dan tidak ada data yang dibuat. Login Google hanya wajib kalau Anda mau MENJUAL, karena data penjual disimpan di Forgebase.",
    link: { text: "Buka Halaman Masuk", href: "login" }
  },
  {
    keys: ["biaya layanan", "komisi", "berapa biaya", "harga website", "harga web", "biaya"],
    answer: "Harga setiap website tercantum di katalog dan halaman detail, dalam Rupiah (mulai Rp 350.000). Biaya layanan Nara Store adalah 2% dari total belanja pembeli, ditambahkan saat checkout — sama di Keranjang dan Checkout, tidak ada biaya tersembunyi lain. Contoh: website Rp 1.000.000, biaya layanan Rp 20.000, total bayar Rp 1.020.000. Tidak ada biaya pasang listing bagi penjual.",
    link: { text: "Lihat Katalog", href: "katalog" }
  },
  {
    keys: ["metode pembayaran", "cara bayar", "pembayaran", "qris", "transfer", "tripay", "e-wallet", "gopay", "ovo", "dana", "bayar"],
    answer: "Metode pembayaran Nara Store: QRIS (scan dari semua aplikasi pembayaran), Transfer Bank (BCA, Mandiri, BRI, BNI), Tripay (virtual account dan gerai retail Alfamart/Indomaret), dan E-Wallet (GoPay, OVO, DANA, ShopeePay). Pilih salah satu saat checkout. Catatan: checkout di versi ini masih simulasi — pembayaran nyata diproses lewat penyedia pembayaran setelah integrasi aktif.",
    link: { text: "Lihat Checkout", href: "checkout" }
  },
  {
    keys: ["pengiriman", "kirim file", "berapa lama", "kapan dikirim", "file dikirim", "lama pengiriman"],
    answer: "File dikirim maks. 1x24 jam setelah pembayaran terkonfirmasi. Yang Anda terima: source code lengkap, panduan instalasi dan deployment, file desain dan aset. Jika lewat 1x24 jam dan file belum diterima, itu hal mendesak — segera email CS dengan nomor pesanan Anda.",
    link: { text: "Lacak Pesanan", href: "pesanan" }
  },
  {
    keys: ["garansi", "revisi", "jaminan"],
    answer: "Setiap pembelian disertai garansi revisi minor 7 hari sejak file diterima. Revisi minor mencakup perbaikan bug yang menghambat instalasi atau fungsi utama yang sudah dijanjikan di deskripsi. Revisi minor tidak mencakup penambahan fitur baru atau perubahan desain besar.",
    link: { text: "Baca Kebijakan Refund", href: "kebijakan-refund" }
  },
  {
    keys: ["aturan penjual", "syarat penjual", "ketentuan penjual", "larangan penjual"],
    answer: "Aturan Penjual Nara Store antara lain: deskripsi harus jujur, source code harus asli milik sendiri dan tidak melanggar hak cipta, dilarang menjual website bajakan/crack, phishing, malware, judi, dan konten ilegal, file dikirim maks. 1x24 jam, garansi revisi minor 7 hari, dan biaya layanan 2%. Pelanggaran bisa berujung peringatan, listing dihapus, akun dibekukan, sampai diblokir permanen.",
    link: { text: "Baca Aturan Penjual", href: "aturan-penjual" }
  },
  {
    keys: ["refund", "pengembalian dana", "minta refund", "sengketa", "uang kembali", "komplain"],
    answer: "Refund bisa diajukan jika file tidak dikirim dalam 1x24 jam, file tidak sesuai deskripsi, file rusak/tidak dapat dijalankan, atau terbukti melanggar hak cipta/mengandung malware. Caranya: hubungi penjual dulu (maks. 1x24 jam), lalu email CS di support@sbmedia.my.id dengan nomor pesanan, bukti pembayaran, dan bukti masalah. Nara Store memediasi dan menjawab maks. 3 hari kerja. Detail lengkap ada di Kebijakan Refund.",
    link: { text: "Baca Kebijakan Refund", href: "kebijakan-refund" }
  },
  {
    keys: ["lacak", "pesanan", "status pesanan", "nomor order", "nomor pesanan", "riwayat pesanan", "cek pesanan"],
    answer: "Lacak pesanan Anda di halaman Pesanan Saya: masukkan nomor pesanan (format NS-2026-XXXXXX) di kolom pencarian di sana. Status pesanan: Pesanan dibuat, Menunggu pembayaran, Pembayaran terkonfirmasi, File dikirim, lalu Selesai. Riwayat pesanan tersimpan di browser perangkat ini.",
    link: { text: "Buka Pesanan Saya", href: "pesanan" }
  },
  {
    keys: ["katalog", "kategori", "cari website", "daftar website", "produk"],
    answer: "Katalog Nara Store berisi website siap pakai dalam berbagai kategori: Toko Online, Landing Page, Company Profile, Blog dan Media, Pendidikan, dan Undangan Digital — dengan harga Rp 350.000 sampai Rp 4.900.000. Gunakan pencarian, filter kategori, filter harga, dan sorting (terlaris, rating, termurah, termahal) di halaman Katalog.",
    link: { text: "Buka Katalog", href: "katalog" }
  },
  {
    keys: ["akun", "keamanan", "kata sandi", "password", "privasi", "data pribadi"],
    answer: "Keamanan akun Anda: Nara Store memakai login Google (Google Identity Services) dan tidak pernah meminta atau menyimpan kata sandi Google Anda. Data login (nama, email, foto) hanya tersimpan di browser Anda. Jangan bagikan kode OTP atau kata sandi ke siapa pun — tim Nara Store tidak akan pernah memintanya. Jika Anda menduga akun diretas, itu hal mendesak: segera email CS.",
    link: { text: "Baca Kebijakan Privasi", href: "kebijakan-privasi" }
  },
  {
    keys: ["hubungi cs", "kontak", "customer service", "butuh bantuan", "email cs", "jam layanan", "bot cs", "tentang bot"],
    answer: "Anda bisa menghubungi CS Nara Store di support@sbmedia.my.id — layanan pelanggan Senin–Sabtu, 09.00–18.00 WIB, email dibalas maks. 1x24 jam. Saya sendiri adalah Bot CS otomatis yang menjawab pertanyaan umum 24 jam. Untuk hal mendesak (pembayaran tanpa file, akun diretas, penipuan, malware), jangan menunggu bot — langsung email CS.",
    link: { text: "Buka Pusat Bantuan", href: "bantuan" }
  },
  {
    keys: ["apa itu nara store", "tentang nara", "nara store itu apa"],
    answer: "Nara Store adalah marketplace jual beli website siap pakai di narastore.sbmedia.my.id — untuk toko online, landing page, company profile, blog, website sekolah, undangan digital, dan lainnya. Pembeli memilih, membayar aman, dan menerima file maks. 1x24 jam. Penjual memasang listing setelah login Google dan menyetujui Aturan Penjual.",
    link: { text: "Tentang Nara Store", href: "tentang" }
  }
];

function csBotNormalize(text) {
  return String(text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
function csBotIsUrgent(text) {
  var t = csBotNormalize(text);
  return CS_BOT_URGENT_KEYWORDS.some(function (k) { return t.indexOf(k) !== -1; });
}
function findBotReply(input) {
  var raw = String(input || "").trim();
  var t = csBotNormalize(raw);
  if (!t) { return { urgent: false, text: "Silakan tulis pertanyaan Anda, misalnya: cara membeli, metode pembayaran, atau refund." }; }
  if (csBotIsUrgent(raw)) {
    return {
      urgent: true,
      text: "Ini hal mendesak — jangan menunggu bot. Segera email CS Nara Store di support@sbmedia.my.id dan sertakan nomor order Anda (format NS-2026-XXXXXX), bukti pembayaran, dan bukti masalah (screenshot atau pesan terkait). Tim CS memprioritaskan kasus seperti ini: pembayaran sudah dilakukan tapi file tidak diterima, akun diretas/dicuri, penipuan, website berbahaya/malware, atau sengketa besar.",
      mailto: "mailto:" + CS_BOT_EMAIL + "?subject=" + encodeURIComponent("Mendesak — Butuh Bantuan Nara Store") + "&body=" + encodeURIComponent("Halo CS Nara Store,\n\nSaya butuh bantuan mendesak.\nNomor pesanan: \nMasalah: " + raw + "\n\nBukti terlampir/deskripsi bukti: \n")
    };
  }
  var best = null;
  var bestScore = 0;
  CS_BOT_KNOWLEDGE.forEach(function (item) {
    var score = 0;
    item.keys.forEach(function (k) { if (t.indexOf(k) !== -1) { score = Math.max(score, k.length); } });
    if (score > bestScore) { bestScore = score; best = item; }
  });
  if (best) { return { urgent: false, text: best.answer, link: best.link }; }
  return {
    urgent: false,
    text: "Maaf, saya belum tahu jawaban untuk pertanyaan itu. Bot CS ini hanya bisa menjawab seputar Nara Store: cara membeli, mode pengunjung tanpa login, cara menjual, login Google, harga dan biaya layanan 2%, metode pembayaran, pengiriman file, garansi, aturan penjual, refund, lacak pesanan, katalog, dan keamanan akun. Untuk pertanyaan di luar itu, silakan email CS di support@sbmedia.my.id — tim manusia akan membantu Anda."
  };
}

// ---------- Widget (DOM) ----------
function csBotAddMessage(text, who, extra) {
  var box = document.getElementById("cs-bot-messages");
  if (!box) { return; }
  var div = document.createElement("div");
  div.className = "cs-msg cs-msg-" + who;
  var p = document.createElement("p");
  p.textContent = text;
  div.appendChild(p);
  if (extra && extra.mailto) {
    var a = document.createElement("a");
    a.href = extra.mailto; a.className = "btn btn-amber btn-sm"; a.textContent = "Email CS: " + CS_BOT_EMAIL;
    a.style.marginTop = "8px"; a.style.display = "inline-block";
    div.appendChild(a);
  }
  if (extra && extra.link) {
    var l = document.createElement("a");
    l.href = extra.link.href; l.className = "cs-link"; l.textContent = extra.link.text + " \u2192";
    div.appendChild(l);
  }
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}
function csBotAsk(text) {
  var input = document.getElementById("cs-bot-input");
  csBotAddMessage(text, "user");
  if (input) { input.value = ""; }
  var typing = document.createElement("div");
  typing.className = "cs-msg cs-msg-bot cs-typing"; typing.id = "cs-bot-typing";
  var tp = document.createElement("p"); tp.textContent = "Bot CS sedang mengetik..."; typing.appendChild(tp);
  var box = document.getElementById("cs-bot-messages");
  if (box) { box.appendChild(typing); box.scrollTop = box.scrollHeight; }
  setTimeout(function () {
    var t = document.getElementById("cs-bot-typing");
    if (t) { t.remove(); }
    var reply = findBotReply(text);
    csBotAddMessage(reply.text, "bot", reply);
  }, 500);
}
function csBotInitWidget() {
  if (document.getElementById("cs-bot-widget") || typeof document === "undefined") { return; }
  var widget = document.createElement("div");
  widget.id = "cs-bot-widget";
  widget.innerHTML =
    '<button type="button" id="cs-bot-toggle" aria-label="Buka chat Bot CS" aria-expanded="false">'
    + '<svg class="cs-icon-chat" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>'
    + '<svg class="cs-icon-close" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none"><path d="M18 6L6 18M6 6l12 12"/></svg>'
    + '<span class="cs-bot-label">Butuh bantuan?</span></button>'
    + '<div id="cs-bot-panel" style="display:none" role="dialog" aria-label="Chat Bot CS Nara Store">'
    + '<div class="cs-bot-head"><div><b>Bot CS Nara Store</b><span>Online — menjawab otomatis 24 jam</span></div>'
    + '<button type="button" id="cs-bot-close" aria-label="Tutup chat"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg></button></div>'
    + '<div id="cs-bot-messages"></div>'
    + '<div class="cs-quick" id="cs-bot-quick"></div>'
    + '<form id="cs-bot-form"><input type="text" id="cs-bot-input" placeholder="Tulis pertanyaan Anda..." aria-label="Tulis pertanyaan Anda" autocomplete="off"><button type="submit" aria-label="Kirim pesan"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg></button></form>'
    + '<p class="cs-bot-foot">Hal mendesak? Email langsung <a href="mailto:' + CS_BOT_EMAIL + '">' + CS_BOT_EMAIL + "</a></p>"
    + "</div>";
  document.body.appendChild(widget);
  var panel = document.getElementById("cs-bot-panel");
  var toggle = document.getElementById("cs-bot-toggle");
  function setOpen(open) {
    panel.style.display = open ? "flex" : "none";
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.querySelector(".cs-icon-chat").style.display = open ? "none" : "block";
    toggle.querySelector(".cs-icon-close").style.display = open ? "block" : "none";
    if (open) { var inp = document.getElementById("cs-bot-input"); if (inp) { inp.focus(); } }
  }
  toggle.addEventListener("click", function () { setOpen(panel.style.display === "none"); });
  document.getElementById("cs-bot-close").addEventListener("click", function () { setOpen(false); });
  var quick = document.getElementById("cs-bot-quick");
  CS_BOT_QUICK_REPLIES.forEach(function (q) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "cs-quick-btn"; b.textContent = q;
    b.addEventListener("click", function () { csBotAsk(q); });
    quick.appendChild(b);
  });
  document.getElementById("cs-bot-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var inp = document.getElementById("cs-bot-input");
    var v = inp.value.trim();
    if (v) { csBotAsk(v); }
  });
  csBotAddMessage("Halo! Saya Bot CS Nara Store. Saya bisa menjawab seputar cara membeli, cara menjual, login Google, pembayaran, pengiriman file, garansi, aturan penjual, refund, dan lacak pesanan. Silakan pilih balasan cepat di bawah atau tulis pertanyaan Anda.", "bot");
}
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", csBotInitWidget);
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { findBotReply: findBotReply, csBotIsUrgent: csBotIsUrgent, CS_BOT_QUICK_REPLIES: CS_BOT_QUICK_REPLIES };
}
