// Nara Store — Bot CS Otomatis
// Basis pengetahuan: pencocokan kata kunci atas pertanyaan seputar Nara Store.
// Bot ini JUJUR: di luar pengetahuannya ia mengatakan tidak tahu dan
// mengarahkan ke email CS. Hal SANGAT MENDESAK langsung diarahkan ke email
// support@sbmedia.my.id — jangan suruh user menunggu bot untuk hal mendesak.
var CS_BOT_EMAIL = "support@sbmedia.my.id";
var CS_BOT_QUICK_REPLIES = ["Cara membeli", "Cara menjual", "Biaya pendaftaran", "Rekber", "Cara membayar", "Refund", "Pesanan Masuk", "Nama Toko", "Hubungi CS"];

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
    answer: "Cara membeli di Nara Store: 1) Buka Katalog, lihat detail website yang Anda mau — melihat-lihat bisa tanpa login. 2) Klik Tambah ke Keranjang atau Beli Sekarang. 3) Untuk checkout, masuk dulu dengan Google. Setelah masuk, Anda kembali ke halaman terakhir dan bisa lanjut checkout. 4) Di Checkout, isi nomor WhatsApp dan kota (nama dan email mengikuti akun Google Anda), lalu klik Buat Pesanan. 5) Pembayaran dan pengiriman file diatur langsung antara Anda dan penjual — hubungi penjual untuk pembayaran, file dikirim maks. 1x24 jam setelah pembayaran. Panduan lengkap ada di Pusat Bantuan, bagian Cara Membeli.",
    link: { text: "Lihat Cara Membeli", href: "bantuan#cara-membeli" }
  },
  {
    keys: ["cara menjual", "cara jual", "gimana jual", "jual website", "menjadi penjual", "jadi penjual", "pasang listing"],
    answer: "Cara menjual di Nara Store: 1) Masuk dengan akun Google di halaman Masuk — menjual WAJIB login. 2) Daftar sebagai penjual di halaman Jual Website: biaya pendaftaran Rp15.000 untuk 1 tahun, bayar via transfer SeaBank, lalu pendaftaran Anda aktif maks. 1x24 jam. 3) Baca Aturan Penjual sampai selesai. 4) Setelah pendaftaran aktif, isi nama, kategori, harga, deskripsi, teknologi, link demo (bebas, tidak diblokir) dan link tambahan, lalu unggah gambar produk (maks. 5 gambar, tiap gambar maks. 5 MB) — tunggu sampai upload 100% baru klik Pasang Listing. 5) Centang persetujuan Aturan Penjual, lalu pasang listing. Listing langsung tampil di katalog. 6) Saat ada pembeli, Anda diberitahu lewat lonceng notifikasi dan Pesanan Masuk di Akun Saya — konfirmasi pembayaran di sana, lalu kirim file maks. 1x24 jam setelah pembayaran dan klik \"Kirim File\". Ingat: deskripsi harus jujur, karya harus asli milik Anda, dan file wajib dikirim maks. 1x24 jam setelah pembayaran.",
    link: { text: "Baca Aturan Penjual", href: "aturan-penjual" }
  },
  {
    keys: ["biaya pendaftaran", "pendaftaran penjual", "daftar jual", "biaya daftar", "berapa biaya pendaftaran", "biaya jual"],
    answer: "Biaya pendaftaran penjual Nara Store adalah Rp15.000 untuk 1 tahun. Setelah pendaftaran aktif, Anda bisa memasang listing selama 1 tahun. Kalau masa pendaftaran habis, perpanjang lagi dengan biaya yang sama. Pembayaran hanya via transfer SeaBank — nomor rekening tercantum di halaman Jual Website setelah Anda login.",
    link: { text: "Buka Jual Website", href: "jual" }
  },
  {
    keys: ["cara membayar biaya pendaftaran", "bayar pendaftaran", "cara bayar pendaftaran", "seabank", "transfer pendaftaran", "nomor rekening", "rekening seabank", "bayar daftar"],
    answer: "Cara membayar biaya pendaftaran penjual (Rp15.000/tahun): transfer ke SeaBank 901368201602 a/n Fikri. Cantumkan kode unik penjual Anda di berita/keterangan transfer — kode itu tampil di halaman Akun Saya dan di halaman Jual Website setelah Anda login. Setelah transfer, klik \"Saya Sudah Transfer\" di halaman Jual Website.",
    link: { text: "Buka Jual Website", href: "jual" }
  },
  {
    keys: ["kode unik", "kode penjual", "kode saya", "kode pendaftaran"],
    answer: "Kode unik penjual adalah kode identitas Anda sebagai penjual, formatnya NS-XXXXXX. Kode ini tampil di halaman Akun Saya — lengkap dengan tombol Salin Kode — dan di halaman Jual Website setelah Anda login. Cantumkan kode ini di berita transfer saat membayar biaya pendaftaran.",
    link: { text: "Buka Jual Website", href: "jual" }
  },
  {
    keys: ["sudah transfer biaya pendaftaran", "berapa lama pendaftaran aktif", "status pending", "menunggu pendaftaran", "sudah transfer", "pendaftaran aktif"],
    answer: "Pendaftaran penjual aktif maks. 1x24 jam setelah Anda klik \"Saya Sudah Transfer\" di halaman Jual Website. Selama menunggu, status Anda \"pending\" dan form jual masih terkunci. Setelah pendaftaran aktif, form terbuka dan Anda bisa memasang listing.",
    link: { text: "Buka Jual Website", href: "jual" }
  },
  {
    keys: ["listing pending", "listing belum tampil", "kenapa listing", "belum tampil", "listing saya", "listing tidak tampil"],
    answer: "Listing belum tampil biasanya karena pendaftaran penjual Anda belum aktif. Cek status Anda di halaman Akun Saya atau Jual Website: kalau masih \"pending\", tunggu maks. 1x24 jam. Kalau belum bayar, selesaikan dulu biaya pendaftaran Rp15.000 via transfer SeaBank. Butuh bantuan? Hubungi support@sbmedia.my.id.",
    link: { text: "Buka Jual Website", href: "jual" }
  },
  {
    keys: ["apa itu rekber", "rekber", "rekening bersama", "perantara", "tidak percaya"],
    answer: "Rekber (rekening bersama) adalah layanan perantara dari admin Nara Store. Kalau pembeli atau penjual tidak percaya dengan transaksi langsung, admin bisa menjadi perantara yang memegang pembayaran sampai file diterima pembeli. Fee rekber hanya Rp5.000 untuk setiap transaksi.",
    link: { text: "Baca FAQ Rekber", href: "bantuan" }
  },
  {
    keys: ["fee rekber", "biaya rekber", "berapa fee rekber", "berapa biaya rekber"],
    answer: "Fee rekber hanya Rp5.000 untuk setiap transaksi.",
    link: { text: "Baca FAQ Rekber", href: "bantuan" }
  },
  {
    keys: ["cara pakai rekber", "pakai rekber", "cara menggunakan rekber", "mau rekber", "minta rekber", "transaksi aman"],
    answer: "Untuk memakai rekber, hubungi admin lewat support@sbmedia.my.id, sebutkan nomor pesanan dan kode unik Anda, lalu ikuti arahan admin.",
    link: { text: "Baca FAQ Rekber", href: "bantuan" }
  },
  {
    keys: ["login google", "masuk google", "cara login", "cara masuk", "sign in", "daftar", "buat akun", "login"],
    answer: "Login Google di Nara Store: klik tombol Masuk dengan Google di header atau buka halaman Masuk, lalu pilih akun Google Anda. Nara Store tidak pernah meminta atau menyimpan kata sandi Google Anda — Google hanya membagikan nama, email, dan foto profil setelah Anda menyetujuinya. Login wajib sebelum MEMBELI dan MENJUAL. Melihat-lihat katalog dan detail website tetap bisa tanpa login. Setelah masuk, Anda kembali ke halaman terakhir yang Anda lihat.",
    link: { text: "Buka Halaman Masuk", href: "login" }
  },
  {
    keys: ["lihat-lihat", "tanpa login", "tanpa akun", "tidak login"],
    answer: "Melihat-lihat katalog dan detail website di Nara Store bisa tanpa login — semua orang bisa cek website yang dijual. Tapi untuk MEMBELI dan MENJUAL, Anda wajib masuk dengan Google.",
    link: { text: "Buka Halaman Masuk", href: "login" }
  },
  {
    keys: ["biaya layanan", "komisi", "berapa biaya", "harga website", "harga web", "biaya"],
    answer: "Harga setiap website tercantum di katalog dan halaman detail, dalam Rupiah (mulai Rp 350.000). Harga yang Anda bayar adalah harga listing itu saja — tidak ada biaya layanan atau biaya tambahan untuk pembeli. Yang berbayar hanya biaya pendaftaran penjual Rp15.000 untuk 1 tahun, dan fee rekber Rp5.000 per transaksi kalau Anda memakai rekber.",
    link: { text: "Lihat Katalog", href: "katalog" }
  },
  {
    keys: ["metode pembayaran", "cara bayar", "pembayaran", "qris", "transfer", "tripay", "e-wallet", "gopay", "ovo", "dana", "bayar"],
    answer: "Pembayaran di Nara Store diatur langsung antara pembeli dan penjual — tidak ada metode pembayaran marketplace. Setelah pesanan dibuat di checkout, hubungi penjual untuk pembayaran (kontak penjual tampil di halaman pesanan berhasil dibuat). Kalau tidak percaya transaksi langsung, Anda bisa memakai rekber: admin menjadi perantara dengan fee Rp5.000 per transaksi.",
    link: { text: "Baca FAQ Rekber", href: "bantuan" }
  },
  {
    keys: ["pengiriman", "kirim file", "berapa lama", "kapan dikirim", "file dikirim", "lama pengiriman"],
    answer: "File dikirim maks. 1x24 jam setelah pembayaran. Yang Anda terima: source code lengkap, panduan instalasi dan deployment, file desain dan aset. Pembayaran dan pengiriman file diatur langsung antara Anda dan penjual. Jika lewat 1x24 jam dan file belum diterima, itu hal mendesak — segera email CS dengan nomor pesanan Anda.",
    link: { text: "Lacak Pesanan", href: "pesanan" }
  },
  {
    keys: ["garansi", "revisi", "jaminan"],
    answer: "Setiap pembelian disertai garansi revisi minor 7 hari sejak file diterima. Revisi minor mencakup perbaikan bug yang menghambat instalasi atau fungsi utama yang sudah dijanjikan di deskripsi. Revisi minor tidak mencakup penambahan fitur baru atau perubahan desain besar.",
    link: { text: "Baca Kebijakan Refund", href: "kebijakan-refund" }
  },
  {
    keys: ["aturan penjual", "syarat penjual", "ketentuan penjual", "larangan penjual"],
    answer: "Aturan Penjual Nara Store antara lain: deskripsi harus jujur, source code harus asli milik sendiri dan tidak melanggar hak cipta, dilarang menjual website bajakan/crack, phishing, malware, judi, dan konten ilegal, file dikirim maks. 1x24 jam, garansi revisi minor 7 hari, dan biaya pendaftaran penjual Rp15.000 untuk 1 tahun. Pelanggaran bisa berujung peringatan, listing dihapus, akun dibekukan, sampai diblokir permanen.",
    link: { text: "Baca Aturan Penjual", href: "aturan-penjual" }
  },
  {
    keys: ["refund", "pengembalian dana", "minta refund", "sengketa", "uang kembali", "komplain"],
    answer: "Refund bisa diajukan jika file tidak dikirim dalam 1x24 jam, file tidak sesuai deskripsi, file rusak/tidak dapat dijalankan, atau terbukti melanggar hak cipta/mengandung malware. Caranya: hubungi penjual dulu (maks. 1x24 jam), lalu email CS di support@sbmedia.my.id dengan nomor pesanan, bukti pembayaran, dan bukti masalah. CS akan membantu menyelesaikannya dan menjawab maks. 3 hari kerja. Detail lengkap ada di Kebijakan Refund.",
    link: { text: "Baca Kebijakan Refund", href: "kebijakan-refund" }
  },
  {
    keys: ["pesanan masuk", "ada yang beli", "pembeli baru", "order masuk", "cek pesanan masuk", "jualan laku", "ada pembeli"],
    answer: "Penjual bisa melihat pesanan yang masuk di halaman Akun Saya, bagian Pesanan Masuk. Di sana tampil nama, email, dan nomor WhatsApp pembeli, website yang dibeli, total, dan nomor pesanan. Kalau ada pesanan baru, lonceng notifikasi di atas (di samping ikon keranjang) juga menampilkan pemberitahuan. Setelah pembeli membayar, klik \"Konfirmasi Pembayaran\", lalu kirim file maks. 1x24 jam dan klik \"Kirim File\". Kalau pembeli sudah mengonfirmasi file diterima, pesanan jadi Selesai.",
    link: { text: "Buka Pesanan Masuk", href: "akun#pesanan-masuk" }
  },
  {
    keys: ["nama toko", "ganti nama toko", "ubah nama toko", "nama penjual", "nama toko saya", "nama toko di listing"],
    answer: "Nama toko adalah nama yang tampil sebagai penjual di listing Anda — Anda yang menentukannya, bukan nama akun Google. Ubah di halaman Akun Saya, bagian Nama Toko: isi nama yang Anda mau (maks. 50 karakter) lalu klik Simpan Nama Toko. Nama toko bisa diubah kapan saja. Nama akun Google Anda tetap dipakai untuk login dan tidak berubah.",
    link: { text: "Buka Akun Saya", href: "akun" }
  },
  {
    keys: ["notifikasi", "lonceng", "pemberitahuan", "tidak ada notif", "cara tahu ada pesanan"],
    answer: "Notifikasi ada di lonceng di atas halaman (di samping ikon keranjang) dan di menu Notifikasi. Penjual diberitahu saat ada pesanan baru untuk website-nya, pembeli diberitahu saat status pesanannya berubah. Klik lonceng untuk melihat daftar notifikasi, klik salah satu untuk membuka pesanan terkait. Notifikasi yang sudah dibaca tidak muncul lagi sebagai belum dibaca.",
    link: { text: "Buka Akun Saya", href: "akun" }
  },
  {
    keys: ["konfirmasi pembayaran", "pembayaran diterima", "sudah dibayar pembeli", "pembeli sudah bayar"],
    answer: "Penjual mengonfirmasi pembayaran di halaman Akun Saya, bagian Pesanan Masuk: buka pesanan yang statusnya \"Menunggu pembayaran\", lalu klik \"Konfirmasi Pembayaran\". Status berubah jadi \"Pembayaran diterima\" dan pembeli langsung melihat perubahan itu di Pesanan Saya. Setelah itu kirim file maks. 1x24 jam dan klik \"Kirim File\".",
    link: { text: "Buka Pesanan Masuk", href: "akun#pesanan-masuk" }
  },
  {
    keys: ["batalkan pesanan", "batal pesanan", "cancel order", "tidak jadi beli", "batal beli"],
    answer: "Pembeli bisa membatalkan pesanan yang masih \"Menunggu pembayaran\" di halaman Pesanan Saya — klik \"Batalkan Pesanan\" pada pesanan itu. Pesanan yang sudah dikonfirmasi pembayarannya tidak bisa dibatalkan dari halaman itu; hubungi penjual atau email CS di support@sbmedia.my.id dengan nomor pesanan Anda. Penjual juga bisa menolak/membatalkan pesanan dari Pesanan Masuk di Akun Saya.",
    link: { text: "Buka Pesanan Saya", href: "pesanan" }
  },
  {
    keys: ["file diterima", "konfirmasi file", "sudah terima file", "file sudah diterima", "terima file"],
    answer: "Kalau status pesanan Anda \"File dikirim\" dan file sudah diterima serta sesuai, klik \"File Sudah Diterima\" di halaman Pesanan Saya. Pesanan berubah jadi Selesai dan garansi revisi minor 7 hari mulai berjalan. Kalau file belum diterima padahal status sudah \"File dikirim\", segera hubungi penjual atau email CS — itu hal mendesak.",
    link: { text: "Buka Pesanan Saya", href: "pesanan" }
  },
  {
    keys: ["lacak", "pesanan", "status pesanan", "nomor order", "nomor pesanan", "riwayat pesanan", "cek pesanan"],
    answer: "Lacak pesanan Anda di halaman Pesanan Saya: masukkan nomor pesanan (format NS-2026-XXXXXX) di kolom pencarian di sana. Status pesanan: Menunggu pembayaran, Pembayaran diterima, File dikirim, lalu Selesai — atau Dibatalkan. Pesanan yang masih Menunggu pembayaran bisa Anda batalkan sendiri; kalau status sudah File dikirim, klik \"File Sudah Diterima\" setelah file sampai. Penjual melihat pesanan yang masuk di Akun Saya, bagian Pesanan Masuk. Riwayat pesanan tersimpan di akun Anda.",
    link: { text: "Buka Pesanan Saya", href: "pesanan" }
  },
  {
    keys: ["katalog", "kategori", "cari website", "daftar website", "produk"],
    answer: "Katalog Nara Store berisi website siap pakai dalam berbagai kategori: Toko Online, Landing Page, Company Profile, Blog dan Media, Pendidikan, dan Undangan Digital — dengan harga Rp 350.000 sampai Rp 4.900.000. Gunakan pencarian, filter kategori, filter harga, dan sorting (terlaris, rating, termurah, termahal) di halaman Katalog.",
    link: { text: "Buka Katalog", href: "katalog" }
  },
  {
    keys: ["akun", "keamanan", "kata sandi", "password", "privasi", "data pribadi"],
    answer: "Keamanan akun Anda: Nara Store memakai login Google dan tidak pernah meminta atau menyimpan kata sandi Google Anda. Nara Store hanya menerima nama, email, dan foto profil dari Google setelah Anda menyetujuinya. Jangan bagikan kode OTP atau kata sandi ke siapa pun — tim Nara Store tidak akan pernah memintanya. Jika Anda menduga akun diretas, itu hal mendesak: segera email CS.",
    link: { text: "Baca Kebijakan Privasi", href: "kebijakan-privasi" }
  },
  {
    keys: ["hubungi cs", "kontak", "customer service", "butuh bantuan", "email cs", "jam layanan", "bot cs", "tentang bot"],
    answer: "Anda bisa menghubungi CS Nara Store di support@sbmedia.my.id — layanan pelanggan Senin–Sabtu, 09.00–18.00 WIB, email dibalas maks. 1x24 jam. Saya sendiri adalah Bot CS otomatis yang menjawab pertanyaan umum 24 jam. Untuk hal mendesak (pembayaran tanpa file, akun diretas, penipuan, malware), jangan menunggu bot — langsung email CS.",
    link: { text: "Buka Pusat Bantuan", href: "bantuan" }
  },
  {
    keys: ["apa itu nara store", "tentang nara", "nara store itu apa"],
    answer: "Nara Store adalah marketplace jual beli website siap pakai di narastore.sbmedia.my.id — untuk toko online, landing page, company profile, blog, website sekolah, undangan digital, dan lainnya. Pembeli memilih, membayar langsung ke penjual, dan menerima file maks. 1x24 jam. Penjual memasang listing setelah login Google, menyelesaikan pendaftaran penjual (Rp15.000/tahun), dan menyetujui Aturan Penjual.",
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
  if (!t) { return { urgent: false, text: "Silakan tulis pertanyaan Anda, misalnya: cara membeli, cara menjual, biaya pendaftaran, cara membayar, atau refund." }; }
  // Pertanyaan soal pendaftaran penjual bukan hal mendesak — jawab
  // langsung, jangan lempar ke email CS.
  var isSellerFee = t.indexOf("pendaftaran") !== -1 || t.indexOf("kode unik") !== -1
    || t.indexOf("seabank") !== -1 || t.indexOf("kode penjual") !== -1
    || t.indexOf("listing pending") !== -1 || t.indexOf("listing belum tampil") !== -1;
  if (!isSellerFee && csBotIsUrgent(raw)) {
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
    text: "Maaf, saya belum tahu jawaban untuk pertanyaan itu. Bot CS ini hanya bisa menjawab seputar Nara Store: cara membeli, cara menjual, biaya pendaftaran penjual, rekber, login Google, harga dan pembayaran langsung, pengiriman file, garansi, aturan penjual, refund, lacak pesanan, pesanan masuk dan notifikasi, katalog, dan keamanan akun. Untuk pertanyaan di luar itu, silakan email CS di support@sbmedia.my.id — tim manusia akan membantu Anda."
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
  csBotAddMessage("Halo! Saya Bot CS Nara Store. Saya bisa menjawab seputar cara membeli, cara menjual, biaya pendaftaran penjual, rekber, login Google, pembayaran, pengiriman file, garansi, aturan penjual, refund, dan lacak pesanan. Silakan pilih balasan cepat di bawah atau tulis pertanyaan Anda.", "bot");
}
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", csBotInitWidget);
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { findBotReply: findBotReply, csBotIsUrgent: csBotIsUrgent, CS_BOT_QUICK_REPLIES: CS_BOT_QUICK_REPLIES };
}
