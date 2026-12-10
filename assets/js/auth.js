// Nara Store — Autentikasi Google (Google Identity Services / GIS)
// Menyimpan user login di localStorage key "nara_user":
// { name, email, picture, provider: "google", sub, loginAt }
// Browsing (katalog, detail, beranda) bebas tanpa login. MEMBELI
// dan MENJUAL wajib login Google.
// Tanpa GOOGLE_CLIENT_ID yang valid, login Google tidak diinisialisasi dan
// halaman login menampilkan pesan jujur "belum dikonfigurasi".
var NARA_USER_KEY = "nara_user";
var NARA_LAST_PAGE_KEY = "nara_last_page";

// ---------- Kembali ke halaman terakhir setelah login ----------
// Setiap pengalihan ke login membawa parameter next (misal
// login?next=detail?id=toko-fashion). Kalau tidak ada next, halaman
// terakhir disimpan di localStorage "nara_last_page" sebelum pengalihan
// (atau dari referrer saat membuka halaman login). Setelah login Google
// berhasil, user kembali ke halaman itu, bukan selalu ke beranda.
// Hanya path internal yang diterima — URL eksternal ditolak.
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
  if (window.location.pathname.indexOf("jual") !== -1 || window.location.pathname.indexOf("checkout") !== -1 || window.location.pathname.indexOf("pesanan") !== -1) { window.location.reload(); }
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
    area.innerHTML = '<a class="user-chip" href="pesanan" title="' + String(user.email).replace(/"/g, "") + '">' + avatar + '<span class="user-name">' + String(user.name).replace(/[<>&"]/g, "") + "</span></a>"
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
