// Data listing Nara Store — marketplace jual beli website
//
// Produk TIDAK ditulis di file ini. Semua listing berasal dari tabel
// listings di server (dimasukkan penjual lewat form Jual Website)
// dan dibaca lewat forgeGetListings(). Daftar di bawah ini sengaja
// kosong supaya isi katalog tidak bisa disalin dari kode situs.
const LISTINGS = [];

const KATEGORI = ["Semua", "Toko Online", "Landing Page", "Company Profile", "Blog & Media", "Pendidikan", "Undangan Digital", "Kesehatan", "SaaS & Dashboard", "Portofolio", "Kuliner", "Properti"];

// ---------- Listing dari server ----------
var NARA_REMOTE_LISTINGS = [];
var NARA_REMOTE_LOADED = false;
var NARA_REMOTE_PROMISE = null;
var NARA_REMOTE_TIMEOUT_MS = 8000;

// Baris tabel listings dipetakan ke bentuk yang dipakai UI.
// Tabel tidak punya kolom fitur / harga coret / badge / warna, jadi
// dipakai nilai baku yang sama seperti form Jual.
function naraMapRemoteListing(r) {
  var gambar = Array.isArray(r.gambar) ? r.gambar.filter(function (g) { return !!g; }) : [];
  return {
    id: String(r.id),
    nama: r.nama || "",
    kategori: r.kategori || "Lainnya",
    harga: Number(r.harga) || 0,
    hargaCoret: 0,
    teknologi: Array.isArray(r.teknologi) ? r.teknologi : [],
    deskripsi: r.deskripsi || "",
    fitur: ["Source code lengkap", "Panduan instalasi", "Dukungan penjual"],
    badge: "",
    warna: "#4f46e5",
    demo: r.demo_link || "",
    linkTambahan: r.link_tambahan || "",
    gambar: gambar,
    penjual: r.penjual || "",
    penjualEmail: r.penjual_email || "",
    status: "aktif",
    remote: true
  };
}

function naraRemoteListingsLoaded() { return NARA_REMOTE_LOADED; }

// Simpan hasil baca server lalu beri tahu halaman supaya digambar ulang.
function naraSetRemoteListings(rows) {
  var list = Array.isArray(rows) ? rows.map(naraMapRemoteListing) : [];
  NARA_REMOTE_LISTINGS = list;
  NARA_REMOTE_LOADED = true;
  if (typeof document !== "undefined" && document.dispatchEvent) {
    try { document.dispatchEvent(new CustomEvent("nara-listings-loaded", { detail: list.length })); } catch (e) {}
  }
  return list;
}

// Ambil listing dari server (sekali per halaman). Selalu resolve —
// kalau server tidak bisa dijangkau atau lambat, katalog memakai
// listing lokal saja dan halaman tidak pernah macet menunggu.
function naraLoadRemoteListings() {
  if (NARA_REMOTE_PROMISE) { return NARA_REMOTE_PROMISE; }
  var fetchP = (typeof forgeGetListings === "function")
    ? forgeGetListings()
    : Promise.resolve([]);
  var timeoutP = new Promise(function (resolve) { setTimeout(function () { resolve(null); }, NARA_REMOTE_TIMEOUT_MS); });
  NARA_REMOTE_PROMISE = Promise.race([fetchP, timeoutP]).then(function (rows) {
    if (Array.isArray(rows)) { naraSetRemoteListings(rows); }
    else if (!NARA_REMOTE_LOADED) { naraSetRemoteListings([]); }
    return NARA_REMOTE_LISTINGS;
  }).catch(function () {
    if (!NARA_REMOTE_LOADED) { naraSetRemoteListings([]); }
    return NARA_REMOTE_LISTINGS;
  });
  return NARA_REMOTE_PROMISE;
}

// Listing tambahan dari form Jual digabung saat halaman dimuat.
// Listing yang masih menunggu persetujuan (status "pending") TIDAK
// tampil di katalog publik.
// Listing lokal yang id/namanya SAMA dengan listing server TIDAK
// ditampilkan lagi (hindari duplikat) — listing server diutamakan.
function getAllListings() {
  let tambahan = [];
  try { tambahan = JSON.parse(localStorage.getItem("nara_custom_listings") || "[]"); } catch (e) {}
  tambahan = tambahan.filter(function (l) { return !l.status || l.status !== "pending"; });
  var seenIds = {};
  var seenNames = {};
  NARA_REMOTE_LISTINGS.forEach(function (l) {
    seenIds[String(l.id)] = true;
    seenNames[(l.nama || "").trim().toLowerCase()] = true;
  });
  tambahan = tambahan.filter(function (l) {
    var nama = (l.nama || "").trim().toLowerCase();
    if (seenIds[String(l.id)]) { return false; }
    if (nama && seenNames[nama]) { return false; }
    return true;
  });
  return NARA_REMOTE_LISTINGS.concat(tambahan);
}
function getListingById(id) {
  return getAllListings().find(l => l.id === id);
}
