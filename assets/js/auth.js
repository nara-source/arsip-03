// Nara Store — Autentikasi Google.
// Browsing (katalog, detail, beranda) bebas tanpa login. MEMBELI
// dan MENJUAL wajib login Google.
// Setelah login, pengguna kembali ke halaman terakhir yang dilihat.
var NARA_USER_KEY = "nara_user";
var NARA_LAST_PAGE_KEY = "nara_last_page";

// ---------- Kode unik & status pendaftaran penjual ----------
// Setiap akun yang login punya kode unik yang stabil (format NS-XXXXXX),
// dihitung dari email dan ID akun Google — sama setiap kali login.
// Kode ini dicantumkan di berita transfer biaya pendaftaran.
// Status penjual: "belum_bayar" -> "pending" (menunggu diproses) ->
// "disetujui" (boleh jual, berlaku 1 tahun) -> "kedaluwarsa".
var NARA_SELLER_KEY_PREFIX = "nara_seller_";
var NARA_SELLER_FEE = 15000; // Rp15.000 per tahun

// ---------- Kembali ke halaman terakhir setelah login ----------
// Setiap pengalihan ke login membawa parameter next (misal
// login?next=detail?id=toko-fashion). Kalau tidak ada next, halaman
// terakhir disimpan sebelum pengalihan (atau dari referrer saat membuka
// halaman login). Setelah login berhasil, pengguna kembali ke halaman
// itu, bukan selalu ke beranda. Hanya path internal yang diterima —
// URL eksternal ditolak.
function isNaraInternalPath(p) {
  var s = String(p || "").trim();
  if (!s) { return false; }
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) { return false; } // skema: http:, javascript:, ...
  if (s.indexOf("//") === 0 || s.indexOf("\\\\") === 0) { return false; }
  if (s.indexOf("login") !== -1) { return false; } // jangan kembali ke halaman login
  return true;
}
function naraSaveLastPage(path) {
  try {
    if (isNaraInternalPath(path)) { localStorage.setItem(NARA_LAST_PAGE_KEY, String(path)); }
  } catch (e) {}
}
function naraGetReturnUrl() {
  var next = "";
  try { next = new URLSearchParams(window.location.search).get("next") || ""; } catch (e) {}
  if (next && isNaraInternalPath(next)) { return next; }
  try {
    var saved = localStorage.getItem(NARA_LAST_PAGE_KEY) || "";
    if (saved && isNaraInternalPath(saved)) { return saved; }
  } catch (e) {}
  return "/";
}

function naraSellerCodeFor(email, sub) {
  var seed = String(email || "").toLowerCase().trim() + "|" + String(sub || "");
  var h1 = 5381, h2 = 0;
  for (var i = 0; i < seed.length; i++) {
    var c = seed.charCodeAt(i);
    h1 = ((h1 << 5) + h1 + c) >>> 0;
    h2 = ((h2 << 5) - h2 + c * 31) >>> 0;
  }
  var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var out = "";
  var n = (h1 ^ h2) >>> 0;
  for (var j = 0; j < 6; j++) {
    out += chars[n % chars.length];
    n = Math.floor(n / chars.length);
    if (n === 0) { n = (h1 + (j + 1) * 2654435761) >>> 0; }
  }
  return "NS-" + out;
}
function naraSellerCode() {
  var u = getNaraUser();
  return u ? naraSellerCodeFor(u.email, u.sub) : "";
}
function naraSellerRecordKey(email) {
  return NARA_SELLER_KEY_PREFIX + String(email || "").toLowerCase();
}
function getSellerRecord(email) {
  try {
    var r = JSON.parse(localStorage.getItem(naraSellerRecordKey(email)) || "null");
    if (r && r.status) { return r; }
  } catch (e) {}
  return null;
}
function saveSellerRecord(email, rec) {
  try { localStorage.setItem(naraSellerRecordKey(email), JSON.stringify(rec)); } catch (e) {}
}
function getSellerStatus(email) {
  var u = getNaraUser();
  var rec = getSellerRecord(email);
  if (!rec) {
    return { kode: naraSellerCodeFor(email, u ? u.sub : ""), status: "belum_bayar", tanggalBayar: "", berlakuSampai: "" };
  }
  if (rec.status === "disetujui" && rec.berlakuSampai) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    if (new Date(rec.berlakuSampai + "T00:00:00") < today) {
      rec.status = "kedaluwarsa";
      saveSellerRecord(email, rec);
    }
  }
  return rec;
}

// ---------- Nama Toko ----------
// Nama toko ditentukan penjual sendiri di halaman Akun Saya — BUKAN
// nama akun Google. Nama akun Google hanya dipakai untuk login.
// Disimpan per akun (per email) di akun ini dan disinkronkan ke server
// (tabel sellers, kolom nama_toko) supaya terbaca di perangkat lain.
// Kalau penjual belum mengisi nama toko, tampilannya memakai nama akun
// Google seperti sebelumnya.
var NARA_NAMA_TOKO_KEY_PREFIX = "nara_nama_toko_";
var NARA_NAMA_TOKO_MAX = 50;
var NARA_NAMA_TOKO_CACHE = {};
function naraNamaTokoKey(email) {
  return NARA_NAMA_TOKO_KEY_PREFIX + String(email || "").toLowerCase();
}
function naraCleanNamaToko(nama) {
  return String(nama || "").replace(/\s+/g, " ").trim().slice(0, NARA_NAMA_TOKO_MAX);
}
function naraGetNamaToko(email) {
  var key = String(email || "").toLowerCase();
  if (key && NARA_NAMA_TOKO_CACHE[key]) { return NARA_NAMA_TOKO_CACHE[key]; }
  try {
    var v = naraCleanNamaToko(localStorage.getItem(naraNamaTokoKey(email)) || "");
    if (v && key) { NARA_NAMA_TOKO_CACHE[key] = v; }
    return v;
  } catch (e) { return ""; }
}
// Nama penjual yang ditampilkan ke pembeli: Nama Toko kalau ada,
// kalau belum diisi memakai nama yang tersimpan di listing (nama akun
// Google saat listing dibuat).
function naraSellerDisplayName(email, fallback) {
  var nama = naraGetNamaToko(email);
  if (nama) { return nama; }
  return String(fallback || "").trim();
}
// Ambil nama toko penjual lain dari server (untuk pembeli yang melihat
// listing penjual itu) lalu simpan di cache memori. onDone dipanggil
// dengan true kalau ada nama yang berubah dari yang tampil sekarang.
function naraResolveSellerNames(emails, onDone) {
  var list = (emails || []).map(function (e) { return String(e || "").toLowerCase(); })
    .filter(function (e, i, a) { return e && a.indexOf(e) === i && !NARA_NAMA_TOKO_CACHE[e]; });
  if (!list.length || typeof forgeGetSeller !== "function") {
    if (typeof onDone === "function") { try { onDone(false); } catch (e) {} }
    return;
  }
  var jobs = list.map(function (email) {
    return forgeGetSeller(email).then(function (remote) {
      if (remote && remote.nama_toko) {
        var v = naraCleanNamaToko(remote.nama_toko);
        if (v) { NARA_NAMA_TOKO_CACHE[email] = v; return { email: email, nama: v }; }
      }
      return null;
    }).catch(function () { return null; });
  });
  Promise.all(jobs).then(function (results) {
    var changed = results.some(function (r) { return !!r; });
    if (typeof onDone === "function") { try { onDone(changed); } catch (e) {} }
  });
}
function naraSetNamaToko(email, nama) {
  var v = naraCleanNamaToko(nama);
  var key = String(email || "").toLowerCase();
  if (!key) { return ""; }
  try {
    if (v) { localStorage.setItem(naraNamaTokoKey(email), v); }
    else { localStorage.removeItem(naraNamaTokoKey(email)); }
  } catch (e) {}
  if (v) { NARA_NAMA_TOKO_CACHE[key] = v; }
  else { delete NARA_NAMA_TOKO_CACHE[key]; }
  // Listing lama milik penjual ini yang tersimpan di akun ini ikut
  // memakai nama toko yang baru, supaya langsung tampil benar.
  try {
    var customs = JSON.parse(localStorage.getItem("nara_custom_listings") || "[]");
    var touched = false;
    customs.forEach(function (l) {
      if (String(l.penjualEmail || "").toLowerCase() === key && v) {
        if (l.penjual !== v) { l.penjual = v; touched = true; }
      }
    });
    if (touched) { localStorage.setItem("nara_custom_listings", JSON.stringify(customs)); }
  } catch (e) {}
  // Kirim ke server bersama data pendaftaran yang sudah ada — jangan
  // pernah menimpa status pendaftaran dengan data kosong.
  if (typeof naraSyncSellerFromServer === "function") {
    try {
      naraSyncSellerFromServer(email).then(function () {
        var rec = getSellerRecord(email);
        if (rec && typeof forgeSaveSeller === "function") {
          rec.namaToko = v;
          try { forgeSaveSeller(email, rec); } catch (e2) {}
        }
      });
    } catch (e) {}
  }
  return v;
}
function naraMarkSellerPaid(email) {
  var u = getNaraUser();
  var rec = getSellerRecord(email) || { kode: naraSellerCodeFor(email, u ? u.sub : ""), status: "belum_bayar", tanggalBayar: "", berlakuSampai: "" };
  rec.status = "pending";
  rec.tanggalBayar = new Date().toISOString().slice(0, 10);
  rec.namaToko = naraGetNamaToko(email) || rec.namaToko || "";
  saveSellerRecord(email, rec);
  if (typeof forgeSaveSeller === "function") { try { forgeSaveSeller(email, rec); } catch (e) {} }
  return rec;
}
function naraSyncSellerFromServer(email) {
  // Sinkronisasi status dari server (jika tersedia).
  if (typeof forgeGetSeller !== "function") { return Promise.resolve(null); }
  return forgeGetSeller(email).then(function (remote) {
    if (!remote) { return null; }
    var local = getSellerRecord(email);
    var merged = {
      kode: remote.kode_unik || (local && local.kode) || naraSellerCodeFor(email, (getNaraUser() || {}).sub || ""),
      status: (local && local.status) || "belum_bayar",
      tanggalBayar: remote.tanggal_bayar || (local && local.tanggalBayar) || "",
      berlakuSampai: remote.berlaku_sampai || (local && local.berlakuSampai) || ""
    };
    // Status disetujui/kedaluwarsa dari server selalu diikuti; status
    // lain dari server tidak menimpa status yang sudah tersimpan di sini.
    if (remote.status === "disetujui" || remote.status === "kedaluwarsa") {
      merged.status = remote.status;
      merged.berlakuSampai = remote.berlaku_sampai || merged.berlakuSampai;
    } else if (!local) {
      merged.status = remote.status || "belum_bayar";
    }
    saveSellerRecord(email, merged);
    // Nama toko: yang dari server selalu diikuti; kalau server belum
    // punya tapi akun ini sudah punya, kirim yang lokal ke server.
    if (remote.nama_toko) {
      var serverNama = naraCleanNamaToko(remote.nama_toko);
      if (serverNama) {
        try { localStorage.setItem(naraNamaTokoKey(email), serverNama); } catch (e2) {}
        NARA_NAMA_TOKO_CACHE[String(email || "").toLowerCase()] = serverNama;
      }
    } else {
      var localNama = naraGetNamaToko(email);
      if (localNama && typeof forgeSaveSeller === "function") {
        var pushRec = {
          kode: merged.kode,
          status: merged.status,
          tanggalBayar: merged.tanggalBayar,
          berlakuSampai: merged.berlakuSampai,
          namaToko: localNama
        };
        try { forgeSaveSeller(email, pushRec); } catch (e3) {}
      }
    }
    return merged;
  }).catch(function () { return null; });
}

function getNaraUser() {
  try {
    var u = JSON.parse(localStorage.getItem(NARA_USER_KEY) || "null");
    if (u && u.provider === "demo") { try { localStorage.removeItem(NARA_USER_KEY); } catch (e2) {} return null; }
    return u && u.email ? u : null;
  } catch (e) { return null; }
}
function saveNaraUser(user) {
  localStorage.setItem(NARA_USER_KEY, JSON.stringify(user));
  document.dispatchEvent(new CustomEvent("nara-auth-changed", { detail: user }));
  renderAuth();
}
function naraLogout() {
  localStorage.removeItem(NARA_USER_KEY);
  document.dispatchEvent(new CustomEvent("nara-auth-changed", { detail: null }));
  renderAuth();
  if (window.location.pathname.indexOf("jual") !== -1 || window.location.pathname.indexOf("checkout") !== -1 || window.location.pathname.indexOf("pesanan") !== -1 || window.location.pathname.indexOf("akun") !== -1) { window.location.reload(); }
}
function naraUserInitials(user) {
  if (!user || !user.name) return "NS";
  return user.name.split(" ").filter(function (w) { return /^[A-Za-z]/.test(w); }).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join("") || "NS";
}
function parseGoogleJwt(token) {
  var parts = String(token || "").split(".");
  if (parts.length !== 3) return null;
  try {
    var payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    while (payload.length % 4) { payload += "="; }
    return JSON.parse(decodeURIComponent(escape(window.atob(payload))));
  } catch (e) { return null; }
}
function handleGoogleCredential(response) {
  var payload = parseGoogleJwt(response && response.credential);
  if (!payload || !payload.email) {
    var err = document.getElementById("login-error");
    if (err) { err.style.display = "block"; err.textContent = "Login Google gagal: Google tidak mengembalikan data akun. Coba lagi."; }
    return;
  }
  saveNaraUser({
    name: payload.name || payload.email.split("@")[0],
    email: payload.email,
    picture: payload.picture || "",
    provider: "google",
    sub: payload.sub || "",
    loginAt: new Date().toISOString()
  });
  var next = naraGetReturnUrl();
  try { localStorage.removeItem(NARA_LAST_PAGE_KEY); } catch (e) {}
  window.location.href = next;
}
function googleClientIdConfigured() {
  return typeof GOOGLE_CLIENT_ID === "string" && GOOGLE_CLIENT_ID.trim() !== "" && GOOGLE_CLIENT_ID.indexOf(".apps.googleusercontent.com") !== -1;
}
function loadGisScript(onReady) {
  if (window.google && window.google.accounts && window.google.accounts.id) { onReady(); return; }
  var s = document.createElement("script");
  s.src = "https://accounts.google.com/gsi/client";
  s.async = true;
  s.defer = true;
  s.onload = onReady;
  s.onerror = function () {
    document.querySelectorAll(".google-not-configured").forEach(function (el) {
      el.style.display = "block";
      el.textContent = "Layanan Google tidak dapat dimuat (periksa koneksi internet Anda). Login Google belum bisa digunakan saat ini.";
    });
  };
  document.head.appendChild(s);
}
function initGoogleSignIn() {
  var notice = document.querySelectorAll(".google-not-configured");
  if (!googleClientIdConfigured()) {
    notice.forEach(function (el) { el.style.display = "block"; });
    return;
  }
  notice.forEach(function (el) { el.style.display = "none"; });
  loadGisScript(function () {
    try {
      window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: handleGoogleCredential, auto_select: false });
      document.querySelectorAll("[data-google-btn]").forEach(function (el) {
        window.google.accounts.id.renderButton(el, { theme: "outline", size: "large", width: 320, text: "signin_with", locale: "id" });
      });
    } catch (e) { /* GIS gagal init: tombol Google tetap tidak ditampilkan sebagai berhasil */ }
  });
}
function renderAuth() {
  var area = document.getElementById("auth-area");
  if (!area) { return; }
  var user = getNaraUser();
  if (user) {
    var avatar = user.picture
      ? '<img class="user-avatar" src="' + user.picture.replace(/"/g, "") + '" alt="Foto profil ' + String(user.name).replace(/"/g, "") + '">'
      : '<span class="user-avatar user-avatar-text">' + naraUserInitials(user) + "</span>";
    area.innerHTML = '<a class="user-chip" href="akun" title="' + String(user.email).replace(/"/g, "") + '">' + avatar + '<span class="user-name">' + String(user.name).replace(/[<>&"]/g, "") + "</span></a>"
      + '<button type="button" class="btn btn-outline btn-sm" data-logout>Keluar</button>';
    var btn = area.querySelector("[data-logout]");
    if (btn) { btn.addEventListener("click", naraLogout); }
  } else {
    area.innerHTML = '<a class="btn btn-outline btn-sm" href="login">Masuk dengan Google</a>';
  }
  var gate = document.getElementById("sell-login-gate");
  if (gate) { gate.style.display = user ? "none" : "block"; }
  // Gate checkout: BELI wajib login.
  // (Tampilan form/keranjang-kosong diatur di app.js.)
  var coGate = document.getElementById("checkout-login-gate");
  if (coGate) { coGate.style.display = user ? "none" : "block"; }
  var coSubmit = document.getElementById("checkout-submit");
  if (coSubmit) { coSubmit.disabled = !user; coSubmit.title = user ? "" : "Masuk dengan Google dulu untuk menyelesaikan pembelian."; }
  // Gate pesanan: riwayat pesanan terikat akun yang login.
  var orGate = document.getElementById("pesanan-login-gate");
  if (orGate) { orGate.style.display = user ? "none" : "block"; }
  var orContent = document.getElementById("pesanan-content");
  if (orContent) { orContent.style.display = user ? "" : "none"; }
  // Gate akun: halaman Akun Saya wajib login.
  var akGate = document.getElementById("akun-login-gate");
  if (akGate) { akGate.style.display = user ? "none" : "block"; }
  var akContent = document.getElementById("akun-content");
  if (akContent) { akContent.style.display = user ? "" : "none"; }
  var form = document.getElementById("sell-form");
  if (form) {
    if (typeof updateSellSubmitState === "function") { updateSellSubmitState(); return; }
    var submit = form.querySelector('button[type="submit"]');
    if (submit) { submit.disabled = !user; submit.title = user ? "" : "Masuk dengan Google dulu untuk memasang listing."; }
  }
}
document.addEventListener("DOMContentLoaded", function () {
  renderAuth();
  initGoogleSignIn();
  // Status penjual disinkronkan dari server di setiap halaman yang
  // dibuka saat login, supaya status lama yang tersimpan di browser
  // (mis. dari sebelum pendaftaran disetujui) langsung terganti.
  var _u = getNaraUser();
  if (_u && _u.email && typeof naraSyncSellerFromServer === "function") {
    try {
      naraSyncSellerFromServer(_u.email).then(function () {
        document.dispatchEvent(new CustomEvent("nara-seller-synced"));
      });
    } catch (e) {}
  }
  // Kalau halaman login dibuka tanpa parameter next (misalnya dari
  // tombol "Masuk dengan Google" di header), simpan halaman terakhir
  // dari referrer supaya setelah login kembali ke sana.
  if (window.location.pathname.indexOf("login") !== -1) {
    try {
      var params = new URLSearchParams(window.location.search);
      if (!params.get("next")) {
        var ref = document.referrer || "";
        if (ref.indexOf(window.location.origin) === 0) {
          var refPath = ref.slice(window.location.origin.length);
          if (refPath) { naraSaveLastPage(refPath); }
        }
      }
    } catch (e) {}
  }
  document.addEventListener("nara-auth-changed", function () { renderAuth(); });
});
