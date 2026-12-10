// Data listing Nara Store — marketplace jual beli website
const LISTINGS = [
  {
    id: "toko-fashion",
    nama: "Toko Online Fashion — Velora",
    kategori: "Toko Online",
    harga: 1850000,
    hargaCoret: 2400000,
    rating: 4.9,
    terjual: 87,
    teknologi: ["Next.js", "Tailwind CSS", "Stripe"],
    deskripsi: "Toko online fashion lengkap dengan katalog produk, filter ukuran & warna, keranjang, checkout, dan dashboard admin untuk mengelola pesanan.",
    fitur: ["Katalog produk + filter", "Keranjang & checkout", "Dashboard admin", "Pembayaran QRIS & transfer", "Responsif mobile"],
    badge: "Terlaris",
    warna: "#7c3aed"
  },
  {
    id: "landing-kopi",
    nama: "Landing Page Kopi — Senja Roastery",
    kategori: "Landing Page",
    harga: 450000,
    hargaCoret: 0,
    rating: 4.8,
    terjual: 64,
    teknologi: ["HTML", "CSS", "JavaScript"],
    deskripsi: "Landing page kopi yang hangat dan elegan: hero full-screen, menu interaktif, cerita brand, lokasi, dan tombol WhatsApp mengambang.",
    fitur: ["Desain hangat & elegan", "Menu kopi interaktif", "Tombol WhatsApp", "Galeri foto", "SEO dasar"],
    badge: "Promo",
    warna: "#92400e"
  },
  {
    id: "company-konsultan",
    nama: "Company Profile Konsultan — Arkana Consulting",
    kategori: "Company Profile",
    harga: 1250000,
    hargaCoret: 0,
    rating: 4.9,
    terjual: 41,
    teknologi: ["WordPress", "Elementor"],
    deskripsi: "Company profile konsultan bisnis yang kredibel: layanan, tim, studi kasus, testimoni klien, dan formulir konsultasi gratis.",
    fitur: ["Halaman layanan lengkap", "Profil tim", "Studi kasus", "Form konsultasi", "Mudah diedit via WordPress"],
    badge: "Terlaris",
    warna: "#1e40af"
  },
  {
    id: "blog-travel",
    nama: "Blog Travel — Jelajah Nusantara",
    kategori: "Blog & Media",
    harga: 750000,
    hargaCoret: 950000,
    rating: 4.7,
    terjual: 53,
    teknologi: ["WordPress", "PHP"],
    deskripsi: "Blog travel siap monetisasi: artikel destinasi, peta perjalanan, galeri, newsletter, dan slot iklan yang sudah disiapkan.",
    fitur: ["Template artikel menarik", "Peta destinasi", "Newsletter", "Slot iklan AdSense-ready", "Kategori & pencarian"],
    badge: "Promo",
    warna: "#0f766e"
  },
  {
    id: "website-sekolah",
    nama: "Website Sekolah — SMP Cendekia Bangsa",
    kategori: "Pendidikan",
    harga: 1500000,
    hargaCoret: 0,
    rating: 4.8,
    terjual: 29,
    teknologi: ["Laravel", "MySQL", "Bootstrap"],
    deskripsi: "Website sekolah lengkap: profil, PPDB online, jadwal pelajaran, pengumuman, galeri kegiatan, dan portal guru-siswa.",
    fitur: ["PPDB online", "Pengumuman & berita", "Galeri kegiatan", "Portal guru & siswa", "Jadwal pelajaran"],
    badge: "",
    warna: "#166534"
  },
  {
    id: "undangan-digital",
    nama: "Undangan Digital Pernikahan — Kirana & Bima",
    kategori: "Undangan Digital",
    harga: 350000,
    hargaCoret: 0,
    rating: 5.0,
    terjual: 132,
    teknologi: ["HTML", "CSS", "JavaScript"],
    deskripsi: "Undangan digital pernikahan yang romantis: countdown, galeri foto, RSVP, amplop digital, dan musik latar.",
    fitur: ["Countdown acara", "RSVP online", "Amplop digital", "Galeri foto", "Musik latar"],
    badge: "Terlaris",
    warna: "#be185d"
  },
  {
    id: "website-klinik",
    nama: "Website Klinik — Sehat Bersama",
    kategori: "Kesehatan",
    harga: 2100000,
    hargaCoret: 0,
    rating: 4.9,
    terjual: 18,
    teknologi: ["Laravel", "MySQL"],
    deskripsi: "Website klinik dengan booking janji dokter online, daftar layanan & tarif, profil dokter, dan artikel kesehatan.",
    fitur: ["Booking janji online", "Profil dokter", "Daftar layanan & tarif", "Artikel kesehatan", "Peta lokasi"],
    badge: "Baru",
    warna: "#0369a1"
  },
  {
    id: "saas-dashboard",
    nama: "SaaS Dashboard — FinTrack Analytics",
    kategori: "SaaS & Dashboard",
    harga: 4900000,
    hargaCoret: 5900000,
    rating: 4.8,
    terjual: 12,
    teknologi: ["Next.js", "React", "Supabase"],
    deskripsi: "Dashboard SaaS analitik keuangan: grafik interaktif, laporan, manajemen pengguna, billing langganan, dan mode gelap.",
    fitur: ["Grafik & laporan interaktif", "Manajemen pengguna", "Billing langganan", "Mode gelap", "Ekspor CSV/PDF"],
    badge: "Baru",
    warna: "#4c1d95"
  },
  {
    id: "portofolio-fotografer",
    nama: "Portofolio Fotografer — Lensa Arunika",
    kategori: "Portofolio",
    harga: 650000,
    hargaCoret: 0,
    rating: 4.9,
    terjual: 47,
    teknologi: ["HTML", "CSS", "JavaScript"],
    deskripsi: "Portofolio fotografer minimalis dengan galeri fullscreen, lightbox, paket harga, dan formulir booking pemotretan.",
    fitur: ["Galeri fullscreen + lightbox", "Paket harga", "Form booking", "Testimoni klien", "Animasi halus"],
    badge: "",
    warna: "#334155"
  },
  {
    id: "website-restoran",
    nama: "Website Restoran — Dapur Nusantara",
    kategori: "Kuliner",
    harga: 980000,
    hargaCoret: 1250000,
    rating: 4.8,
    terjual: 58,
    teknologi: ["WordPress", "WooCommerce"],
    deskripsi: "Website restoran dengan menu digital, reservasi meja, pemesanan antar, ulasan pelanggan, dan promo harian.",
    fitur: ["Menu digital", "Reservasi meja", "Pesan antar", "Ulasan pelanggan", "Promo harian"],
    badge: "Promo",
    warna: "#b45309"
  },
  {
    id: "marketplace-umkm",
    nama: "Marketplace UMKM — PasarKita",
    kategori: "Toko Online",
    harga: 3750000,
    hargaCoret: 0,
    rating: 4.7,
    terjual: 9,
    teknologi: ["Laravel", "Vue.js", "MySQL"],
    deskripsi: "Marketplace multi-penjual untuk UMKM: toko penjual, produk, komisi, chat penjual-pembeli, dan dashboard penjual.",
    fitur: ["Multi-penjual", "Dashboard penjual", "Sistem komisi", "Chat penjual-pembeli", "Ongkir otomatis"],
    badge: "Baru",
    warna: "#065f46"
  },
  {
    id: "website-properti",
    nama: "Website Properti — Griya Asri",
    kategori: "Properti",
    harga: 2750000,
    hargaCoret: 0,
    rating: 4.8,
    terjual: 22,
    teknologi: ["Next.js", "Tailwind CSS"],
    deskripsi: "Website agen properti: pencarian rumah/apartemen, filter lokasi & harga, tur virtual, kalkulator KPR, dan agen kontak.",
    fitur: ["Pencarian properti", "Filter lokasi & harga", "Kalkulator KPR", "Galeri & tur virtual", "Form hubungi agen"],
    badge: "",
    warna: "#7c2d12"
  }
];

const KATEGORI = ["Semua", "Toko Online", "Landing Page", "Company Profile", "Blog & Media", "Pendidikan", "Undangan Digital", "Kesehatan", "SaaS & Dashboard", "Portofolio", "Kuliner", "Properti"];

// Listing tambahan dari form Jual digabung saat halaman dimuat.
// Listing yang masih menunggu persetujuan (status "pending") TIDAK
// tampil di katalog publik.
function getAllListings() {
  let tambahan = [];
  try { tambahan = JSON.parse(localStorage.getItem("nara_custom_listings") || "[]"); } catch (e) {}
  tambahan = tambahan.filter(function (l) { return !l.status || l.status !== "pending"; });
  return [...tambahan, ...LISTINGS];
}
function getListingById(id) {
  return getAllListings().find(l => l.id === id);
}
