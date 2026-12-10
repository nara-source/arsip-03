// Data listing Nara Store — marketplace jual beli website
// 12 produk ASLI (bukan contoh): harga jual baru + harga coret lama,
// gambar = screenshot desktop asli produk, minimal 3 per produk.
// TIDAK ada angka rating/terjual — produk baru belum punya ulasan/penjualan.
const LISTINGS = [
  {
    id: "toko-fashion",
    penjual: "Nara Store",
    penjualEmail: "fikriduri333@gmail.com",
    nama: "Toko Online Fashion — Velora",
    kategori: "Toko Online",
    harga: 1295000,
    hargaCoret: 1850000,
    teknologi: ["Next.js", "Tailwind CSS", "Stripe"],
    deskripsi: "Toko online fashion lengkap dengan 16 produk, katalog dengan filter ukuran & warna, keranjang, checkout, dan dashboard admin untuk mengelola pesanan.",
    fitur: ["Katalog 16 produk + filter lengkap", "Detail produk (ukuran, warna, jumlah)", "Keranjang + gratis ongkir min. Rp500.000", "Checkout (promo VELORA10, Stripe/transfer/COD)", "Dashboard admin + Lacak Pesanan"],
    badge: "Promo",
    warna: "#7c3aed",
    gambar: ["assets/products/toko-fashion/01.jpg", "assets/products/toko-fashion/02.jpg", "assets/products/toko-fashion/03.jpg", "assets/products/toko-fashion/04.jpg", "assets/products/toko-fashion/05.jpg"]
  },
  {
    id: "landing-kopi",
    penjual: "Nara Store",
    penjualEmail: "fikriduri333@gmail.com",
    nama: "Landing Page Kopi — Senja Roastery",
    kategori: "Landing Page",
    harga: 315000,
    hargaCoret: 450000,
    teknologi: ["HTML", "CSS", "JavaScript"],
    deskripsi: "Landing page kopi yang hangat dan elegan untuk Senja Roastery: hero full-screen, menu interaktif 15 item, jualan biji kopi, dan pemesanan via WhatsApp.",
    fitur: ["Hero full-screen + tombol pesan WhatsApp", "Menu interaktif 15 item + filter & pencarian", "Biji kopi 3 kemasan + jadwal sangrai", "Form Pesan Cepat (pesan WhatsApp + total harga)", "Galeri, testimoni, FAQ, peta lokasi"],
    badge: "Promo",
    warna: "#92400e",
    gambar: ["assets/products/landing-kopi/01.jpg", "assets/products/landing-kopi/02.jpg", "assets/products/landing-kopi/03.jpg", "assets/products/landing-kopi/04.jpg"]
  },
  {
    id: "company-konsultan",
    penjual: "Nara Store",
    penjualEmail: "fikriduri333@gmail.com",
    nama: "Company Profile — Arkana Consulting",
    kategori: "Company Profile",
    harga: 875000,
    hargaCoret: 1250000,
    teknologi: ["WordPress", "Elementor", "HTML", "CSS", "JavaScript"],
    deskripsi: "Company profile konsultan bisnis yang kredibel: 6 layanan, tim 5 orang, 3 studi kasus dengan hasil terukur, 6 testimoni, dan formulir konsultasi gratis. Termasuk demo HTML siap tayang + tema WordPress lengkap.",
    fitur: ["Multi-halaman: layanan, tim, studi kasus, testimoni", "Form konsultasi + nomor permintaan & halaman admin", "Pencarian layanan + tombol diskusikan layanan", "Bentuk kerja sama 3 tingkat + FAQ", "SEO dasar + responsif mobile"],
    badge: "Promo",
    warna: "#1e40af",
    gambar: ["assets/products/company-konsultan/01.jpg", "assets/products/company-konsultan/02.jpg", "assets/products/company-konsultan/03.jpg", "assets/products/company-konsultan/04.jpg", "assets/products/company-konsultan/05.jpg"]
  },
  {
    id: "blog-travel",
    penjual: "Nara Store",
    penjualEmail: "fikriduri333@gmail.com",
    nama: "Blog Travel — Jelajah Nusantara",
    kategori: "Blog & Media",
    harga: 525000,
    hargaCoret: 750000,
    teknologi: ["WordPress", "PHP"],
    deskripsi: "Tema blog travel Indonesia yang modern dan siap monetisasi: 6 artikel panduan destinasi lengkap, peta perjalanan, galeri, newsletter, dan slot iklan.",
    fitur: ["6 artikel bawaan lengkap + file impor WXR", "Filter kategori, pencarian, artikel terkait", "Halaman Peta Destinasi + komentar", "4 slot iklan AdSense via Customizer", "Newsletter + form kontak (tersimpan di database)"],
    badge: "Promo",
    warna: "#0f766e",
    gambar: ["assets/products/blog-travel/01.jpg", "assets/products/blog-travel/02.jpg", "assets/products/blog-travel/03.jpg", "assets/products/blog-travel/04.jpg"]
  },
  {
    id: "website-sekolah",
    penjual: "Nara Store",
    penjualEmail: "fikriduri333@gmail.com",
    nama: "Website Sekolah — SMP Cendekia Bangsa",
    kategori: "Pendidikan",
    harga: 1050000,
    hargaCoret: 1500000,
    teknologi: ["Laravel", "MySQL", "Bootstrap"],
    deskripsi: "Aplikasi web sekolah sungguhan (bukan halaman statis): PPDB online, pengumuman, jadwal pelajaran, galeri kegiatan, portal guru-siswa, dan panel admin lengkap — semua tersimpan di MySQL.",
    fitur: ["PPDB online + nomor otomatis + cek status + ekspor CSV", "Panel admin lengkap (PPDB, pengumuman, jadwal, galeri, guru)", "Portal login per peran: admin, guru, siswa", "7 pengumuman + jadwal 120 baris (6 kelas x 5 hari)", "Galeri 9 kegiatan + upload foto"],
    badge: "",
    warna: "#166534",
    gambar: ["assets/products/website-sekolah/01.jpg", "assets/products/website-sekolah/02.jpg", "assets/products/website-sekolah/03.jpg", "assets/products/website-sekolah/04.jpg", "assets/products/website-sekolah/05.jpg"]
  },
  {
    id: "undangan-digital",
    penjual: "Nara Store",
    penjualEmail: "fikriduri333@gmail.com",
    nama: "Undangan Digital Pernikahan — Kirana & Bima",
    kategori: "Undangan Digital",
    harga: 245000,
    hargaCoret: 350000,
    teknologi: ["HTML", "CSS", "JavaScript"],
    deskripsi: "Undangan digital pernikahan romantis Kirana Ayu & Bima Pratama (Sabtu, 19 Juni 2027, The Royal Ambarrukmo Yogyakarta): countdown, galeri foto, RSVP, amplop digital, dan musik latar.",
    fitur: ["Cover \"Buka Undangan\" + nama tamu personal via URL", "Countdown + tombol Simpan Tanggal (.ics)", "RSVP online + unduh rekap CSV", "Amplop digital: 2 rekening + QRIS, tombol Salin Nomor", "Galeri 6 foto + lightbox, Kisah Cinta, lokasi Maps"],
    badge: "Promo",
    warna: "#be185d",
    gambar: ["assets/products/undangan-digital/01.jpg", "assets/products/undangan-digital/02.jpg", "assets/products/undangan-digital/03.jpg", "assets/products/undangan-digital/04.jpg", "assets/products/undangan-digital/05.jpg"]
  },
  {
    id: "website-klinik",
    penjual: "Nara Store",
    penjualEmail: "fikriduri333@gmail.com",
    nama: "Website Klinik — Sehat Bersama",
    kategori: "Kesehatan",
    harga: 1470000,
    hargaCoret: 2100000,
    teknologi: ["Laravel", "MySQL"],
    deskripsi: "Website klinik lengkap: booking janji dokter online, daftar layanan & tarif, profil dokter dengan jadwal praktik, artikel kesehatan, dan panel admin — semua data di MySQL.",
    fitur: ["Booking janji dokter online + kode pendaftaran", "Profil 6 dokter + jadwal praktik per hari", "9 layanan & tarif + filter kategori", "7 artikel kesehatan + artikel terkait", "Admin: kelola booking & pesan, ekspor CSV"],
    badge: "Promo",
    warna: "#0369a1",
    gambar: ["assets/products/website-klinik/01.jpg", "assets/products/website-klinik/02.jpg", "assets/products/website-klinik/03.jpg", "assets/products/website-klinik/04.jpg", "assets/products/website-klinik/05.jpg"]
  },
  {
    id: "saas-dashboard",
    penjual: "Nara Store",
    penjualEmail: "fikriduri333@gmail.com",
    nama: "SaaS Dashboard — FinTrack Analytics",
    kategori: "SaaS & Dashboard",
    harga: 3430000,
    hargaCoret: 4900000,
    teknologi: ["Next.js", "React", "Supabase"],
    deskripsi: "Dashboard SaaS analitik keuangan: grafik interaktif, laporan, manajemen pengguna, billing langganan, dan mode gelap. Aplikasi Next.js asli dengan auth dan data di Supabase.",
    fitur: ["Ringkasan 4 KPI + grafik pemasukan vs pengeluaran", "Laporan + filter + ekspor CSV/PDF", "Manajemen pengguna (CRUD, peran, status)", "Billing 3 paket + riwayat invoice PDF", "Login Supabase Auth + mode gelap"],
    badge: "Promo",
    warna: "#4c1d95",
    gambar: ["assets/products/saas-dashboard/02.jpg", "assets/products/saas-dashboard/01.jpg", "assets/products/saas-dashboard/03.jpg", "assets/products/saas-dashboard/04.jpg", "assets/products/saas-dashboard/05.jpg"]
  },
  {
    id: "portofolio-fotografer",
    penjual: "Nara Store",
    penjualEmail: "fikriduri333@gmail.com",
    nama: "Portofolio Fotografer — Lensa Arunika",
    kategori: "Portofolio",
    harga: 455000,
    hargaCoret: 650000,
    teknologi: ["HTML", "CSS", "JavaScript"],
    deskripsi: "Website portofolio fotografer wedding/prewedding minimalis berbasis di Yogyakarta: galeri 16 foto, paket harga transparan, dan form booking yang tersimpan dan dikirim via WhatsApp.",
    fitur: ["7 halaman: beranda, galeri, tentang, paket, testimoni, booking, kontak", "Galeri 16 foto + filter + lightbox fullscreen", "Paket harga transparan + isi otomatis form booking", "Form booking lengkap + kirim via WhatsApp", "Testimoni + kontak + FAQ"],
    badge: "Promo",
    warna: "#334155",
    gambar: ["assets/products/portofolio-fotografer/01.jpg", "assets/products/portofolio-fotografer/02.jpg", "assets/products/portofolio-fotografer/03.jpg", "assets/products/portofolio-fotografer/04.jpg", "assets/products/portofolio-fotografer/05.jpg"]
  },
  {
    id: "website-restoran",
    penjual: "Nara Store",
    penjualEmail: "fikriduri333@gmail.com",
    nama: "Website Restoran — Dapur Nusantara",
    kategori: "Kuliner",
    harga: 686000,
    hargaCoret: 980000,
    teknologi: ["HTML", "CSS", "JavaScript"],
    deskripsi: "Website restoran multi-halaman untuk Dapur Nusantara: menu digital 17 menu, reservasi meja, pesan antar via WhatsApp, ulasan pelanggan, dan area pemilik.",
    fitur: ["Menu digital 17 menu + filter & pencarian", "Reservasi meja + nomor reservasi + konfirmasi WhatsApp", "Pesan antar: keranjang + checkout, ongkir flat", "Ulasan pelanggan + form ulasan berbintang", "Area pemilik: KPI, pesanan & reservasi, ekspor CSV"],
    badge: "Promo",
    warna: "#b45309",
    gambar: ["assets/products/website-restoran/01.jpg", "assets/products/website-restoran/02.jpg", "assets/products/website-restoran/03.jpg", "assets/products/website-restoran/04.jpg"]
  },
  {
    id: "marketplace-umkm",
    penjual: "Nara Store",
    penjualEmail: "fikriduri333@gmail.com",
    nama: "Marketplace UMKM — PasarKita",
    kategori: "Toko Online",
    harga: 2625000,
    hargaCoret: 3750000,
    teknologi: ["Laravel", "Vue.js", "MySQL"],
    deskripsi: "Marketplace multi-toko untuk UMKM dengan 4 toko dan 16 produk awal: katalog, keranjang, checkout + ongkir, dashboard penjual, komisi, dan chat penjual-pembeli — semua data di database MySQL.",
    fitur: ["Multi-toko + halaman toko masing-masing", "Katalog + filter live (Vue) dan server", "Keranjang di database + gabung saat login", "Checkout + ongkir otomatis + nomor pesanan", "Dashboard penjual + komisi + chat penjual-pembeli"],
    badge: "Promo",
    warna: "#065f46",
    gambar: ["assets/products/marketplace-umkm/01.jpg", "assets/products/marketplace-umkm/02.jpg", "assets/products/marketplace-umkm/03.jpg", "assets/products/marketplace-umkm/04.jpg", "assets/products/marketplace-umkm/05.jpg"]
  },
  {
    id: "website-properti",
    penjual: "Nara Store",
    penjualEmail: "fikriduri333@gmail.com",
    nama: "Website Properti — Griya Asri",
    kategori: "Properti",
    harga: 1925000,
    hargaCoret: 2750000,
    teknologi: ["Next.js", "Tailwind CSS"],
    deskripsi: "Website agen properti dengan 12 listing awal (rumah, apartemen, villa, tanah): pencarian + filter detail, detail properti dengan galeri dan tur virtual, serta kalkulator KPR yang menghitung sungguhan.",
    fitur: ["Pencarian + filter lengkap + \"KPR mulai Rp X/bln\"", "Detail properti: galeri, tur virtual, form hubungi agen", "Kalkulator KPR (anuitas) + cek kesehatan cicilan", "Form hubungi agen tersimpan di server", "Admin: kotak masuk, tambah/hapus properti"],
    badge: "Promo",
    warna: "#7c2d12",
    gambar: ["assets/products/website-properti/01.jpg", "assets/products/website-properti/02.jpg", "assets/products/website-properti/03.jpg", "assets/products/website-properti/04.jpg", "assets/products/website-properti/05.jpg"]
  }
];

const KATEGORI = ["Semua", "Toko Online", "Landing Page", "Company Profile", "Blog & Media", "Pendidikan", "Undangan Digital", "Kesehatan", "SaaS & Dashboard", "Portofolio", "Kuliner", "Properti"];

// Listing tambahan dari form Jual digabung saat halaman dimuat.
// Listing yang masih menunggu persetujuan (status "pending") TIDAK
// tampil di katalog publik.
// Listing custom yang id/namanya SAMA dengan produk katalog TIDAK
// ditampilkan lagi (hindari duplikat) — produk katalog diutamakan.
function getAllListings() {
  let tambahan = [];
  try { tambahan = JSON.parse(localStorage.getItem("nara_custom_listings") || "[]"); } catch (e) {}
  tambahan = tambahan.filter(function (l) { return !l.status || l.status !== "pending"; });
  tambahan = tambahan.filter(function (l) {
    const nama = (l.nama || "").trim().toLowerCase();
    return !LISTINGS.some(function (p) {
      return p.id === l.id || (nama && p.nama.trim().toLowerCase() === nama);
    });
  });
  return [...tambahan, ...LISTINGS];
}
function getListingById(id) {
  return getAllListings().find(l => l.id === id);
}
