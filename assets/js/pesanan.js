// Nara Store — Pesanan & notifikasi.
// Modul bersama untuk pembeli dan penjual:
// - Pesanan dibaca dari server dulu, data di akun hanya cadangan,
//   supaya status pesanan terlihat di perangkat mana pun.
// - Status pesanan punya alur yang jelas dan bisa digerakkan kedua
//   pihak: Menunggu pembayaran -> Pembayaran diterima -> File dikirim
//   -> Selesai, atau Dibatalkan.
// - Penjual diberitahu lewat Pesanan Masuk + lonceng notifikasi saat
//   ada pesanan baru; pembeli diberitahu saat status pesanannya berubah.
// - Listing yang sudah dibayar ditandai terjual dan tidak bisa dibeli
//   lagi; keranjang dibersihkan dari listing yang sudah tidak ada.

// ---------- Status pesanan ----------
var NARA_ORDER_STATUSES = ["Menunggu pembayaran", "Pembayaran diterima", "File dikirim", "Selesai", "Dibatalkan"];
// Status lama "Pesanan dibuat — menunggu pembayaran" dinormalisasi.
function naraNormalizeOrderStatus(s) {
  var t = String(s || "").trim();
  if (!t) { return "Menunggu pembayaran"; }
  if (t === "Pesanan dibuat — menunggu pembayaran" || t === "Pesanan dibuat" || t === "Menunggu Pembayaran") { return "Menunggu pembayaran"; }
  if (t === "Pembayaran dikonfirmasi") { return "Pembayaran diterima"; }
  if (NARA_ORDER_STATUSES.indexOf(t) !== -1) { return t; }
  return t;
}
function naraIsOrderTerminal(status) {
  var s = naraNormalizeOrderStatus(status);
  return s === "Selesai" || s === "Dibatalkan";
}
function naraIsOrderSold(status) {
  var s = naraNormalizeOrderStatus(status);
  return s === "Pembayaran diterima" || s === "File dikirim" || s === "Selesai";
}

// ---------- Pesanan di akun (cadangan) ----------
function naraGetLocalOrders() {
  try { return JSON.parse(localStorage.getItem("nara_orders") || "[]"); } catch (e) { return []; }
}
function naraSaveLocalOrders(list) {
  try { localStorage.setItem("nara_orders", JSON.stringify(list || [])); } catch (e) {}
}
function naraOrderKey(o) { return String(o && o.no ? o.no : ""); }

// Gabungkan pesanan dari server ke data di akun.
// - Pesanan dicocokkan lewat nomor pesanan (no).
// - Status dari server dipakai (server adalah sumber terbaru untuk
//   status), tapi nomor WhatsApp & kota pembeli yang hanya tersimpan
//   di akun tetap dipertahankan.
// - Status lama dinormalisasi.
function naraMergeOrders(localList, remoteList) {
  var byNo = {};
  (localList || []).forEach(function (o) {
    if (!naraOrderKey(o)) { return; }
    o.status = naraNormalizeOrderStatus(o.status);
    byNo[naraOrderKey(o)] = o;
  });
  (remoteList || []).forEach(function (r) {
    var no = String(r.no || "");
    if (!no) { return; }
    var items = Array.isArray(r.items) ? r.items : [];
    var merged = {
      no: no,
      tanggal: r.tanggal || "",
      total: r.total || 0,
      nama: r.pembeli_nama || "",
      email: r.pembeli_email || "",
      pembeli_nama: r.pembeli_nama || "",
      pembeli_email: r.pembeli_email || "",
      status: naraNormalizeOrderStatus(r.status),
      items: items,
      forge_id: r.id || null
    };
    if (byNo[no]) {
      var old = byNo[no];
      merged.wa = r.wa || old.wa || "";
      merged.kota = r.kota || old.kota || "";
      if (!merged.nama) { merged.nama = old.nama || ""; }
      if (!merged.email) { merged.email = old.email || ""; }
      if (old.forge_id && !merged.forge_id) { merged.forge_id = old.forge_id; }
    } else {
      merged.wa = r.wa || "";
      merged.kota = r.kota || "";
    }
    byNo[no] = merged;
  });
  var out = Object.keys(byNo).map(function (k) { return byNo[k]; });
  out.sort(function (a, b) { return String(b.no || "").localeCompare(String(a.no || "")); });
  return out;
}

// Ambil pesanan dari server lalu gabungkan dengan data di akun.
// Mengembalikan daftar gabungan; kalau server tidak bisa dijangkau,
// mengembalikan data di akun saja (sudah dinormalisasi statusnya).
function naraSyncOrders() {
  var local = naraGetLocalOrders();
  if (typeof forgeGetOrders !== "function") {
    var norm = naraMergeOrders(local, []);
    naraSaveLocalOrders(norm);
    naraRefreshSoldSet(norm);
    return Promise.resolve(norm);
  }
  return forgeGetOrders(100).then(function (remote) {
    var merged = naraMergeOrders(local, remote || []);
    naraSaveLocalOrders(merged);
    naraRefreshSoldSet(merged);
    if (typeof document !== "undefined") {
      document.dispatchEvent(new CustomEvent("nara-orders-synced", { detail: merged }));
    }
    return merged;
  }).catch(function () {
    var norm = naraMergeOrders(local, []);
    naraSaveLocalOrders(norm);
    naraRefreshSoldSet(norm);
    return norm;
  });
}

function naraGetMyOrders(email) {
  var me = String(email || "").toLowerCase();
  return naraGetLocalOrders().filter(function (o) {
    return String(o.pembeli_email || o.email || "").toLowerCase() === me;
  });
}
// Pesanan yang berisi listing milik penjual ini.
function naraGetIncomingOrders(email) {
  var me = String(email || "").toLowerCase();
  return naraGetLocalOrders().filter(function (o) {
    return (o.items || []).some(function (i) {
      return String(i.penjualEmail || "").toLowerCase() === me;
    });
  });
}

// ---------- Listing terjual ----------
// ID listing yang sudah dibayar (status Pembayaran diterima /
// File dikirim / Selesai) dihitung dari pesanan — bukan dari tebakan.
// Hanya listing penjual (yang punya penjualEmail) yang ditandai;
// listing contoh tanpa penjual tidak ikut ditandai.
var NARA_SOLD_IDS = {};
function naraRefreshSoldSet(orders) {
  NARA_SOLD_IDS = {};
  (orders || naraGetLocalOrders()).forEach(function (o) {
    if (!naraIsOrderSold(o.status)) { return; }
    (o.items || []).forEach(function (i) {
      if (i.penjualEmail && i.id) { NARA_SOLD_IDS[String(i.id)] = true; }
    });
  });
  try { localStorage.setItem("nara_sold_listing_ids", JSON.stringify(Object.keys(NARA_SOLD_IDS))); } catch (e) {}
  return NARA_SOLD_IDS;
}
function naraLoadSoldSet() {
  try {
    var ids = JSON.parse(localStorage.getItem("nara_sold_listing_ids") || "[]");
    NARA_SOLD_IDS = {};
    ids.forEach(function (id) { NARA_SOLD_IDS[String(id)] = true; });
  } catch (e) { NARA_SOLD_IDS = {}; }
  return NARA_SOLD_IDS;
}
function naraIsListingSold(id) {
  return !!NARA_SOLD_IDS[String(id || "")];
}

// ---------- Validasi keranjang ----------
// Hapus dari keranjang: listing yang sudah tidak ada / sudah dihapus
// penjual, dan listing yang sudah terjual. Mengembalikan daftar nama
// item yang dihapus supaya halaman bisa memberi tahu pembeli.
function naraValidateCart() {
  if (typeof getCart !== "function" || typeof getListingById !== "function") { return []; }
  var cart = getCart();
  if (!cart.length) { return []; }
  var removed = [];
  var kept = cart.filter(function (i) {
    var l = getListingById(i.id);
    if (!l) { removed.push("listing yang sudah tidak tersedia"); return false; }
    if (naraIsListingSold(i.id)) { removed.push(l.nama); return false; }
    return true;
  });
  if (removed.length) {
    try { localStorage.setItem("nara_cart", JSON.stringify(kept)); } catch (e) {}
    if (typeof updateCartCount === "function") { updateCartCount(); }
  }
  return removed;
}

// ---------- Ubah status pesanan ----------
// Dipakai pembeli (batalkan, konfirmasi file diterima) dan penjual
// (konfirmasi pembayaran, kirim file, selesai, batalkan).
// Perubahan disimpan di akun + server (kalau bisa), lalu pihak lain
// diberitahu lewat notifikasi.
function naraUpdateOrderStatus(no, newStatus, actorEmail) {
  var status = naraNormalizeOrderStatus(newStatus);
  var orders = naraGetLocalOrders();
  var order = null;
  orders.forEach(function (o) { if (String(o.no) === String(no)) { order = o; } });
  if (!order) { return Promise.resolve({ ok: false, reason: "not-found" }); }
  var oldStatus = naraNormalizeOrderStatus(order.status);
  if (oldStatus === status) { return Promise.resolve({ ok: true, order: order, changed: false }); }
  order.status = status;
  naraSaveLocalOrders(orders);
  naraRefreshSoldSet(orders);
  // Beritahu pihak lain: pembeli kalau yang mengubah penjual, dan
  // sebaliknya penjual kalau yang mengubah pembeli.
  var buyerEmail = String(order.pembeli_email || order.email || "").toLowerCase();
  if (buyerEmail && String(actorEmail || "").toLowerCase() !== buyerEmail) {
    naraAddNotification(buyerEmail, {
      id: "order:" + order.no + ":status:" + status,
      type: "status",
      title: "Status pesanan berubah",
      text: "Pesanan " + order.no + " kini: " + status + ".",
      href: "pesanan",
      time: new Date().toISOString()
    });
  }
  (order.items || []).forEach(function (i) {
    var sellerEmail = String(i.penjualEmail || "").toLowerCase();
    if (sellerEmail && String(actorEmail || "").toLowerCase() !== sellerEmail) {
      naraAddNotification(sellerEmail, {
        id: "order:" + order.no + ":status:" + status + ":seller",
        type: "status",
        title: "Status pesanan berubah",
        text: "Pesanan " + order.no + " (" + (i.nama || "website") + ") kini: " + status + ".",
        href: "akun#pesanan-masuk",
        time: new Date().toISOString()
      });
    }
  });
  var p = Promise.resolve(true);
  if (typeof forgeUpdateOrderStatus === "function") {
    // Pakai id server kalau ada (PATCH ?id=eq.), kalau belum ada
    // pakai nomor pesanan (?no=eq.) supaya barisnya tetap ketemu.
    p = forgeUpdateOrderStatus(order.forge_id || order.no, status);
  }
  return p.then(function () { return { ok: true, order: order, changed: true }; });
}

// Aksi pembeli: batalkan pesanan yang masih menunggu pembayaran.
function naraCancelOrder(no, email) {
  var order = naraGetLocalOrders().find(function (o) { return String(o.no) === String(no); });
  if (!order) { return Promise.resolve({ ok: false, reason: "not-found" }); }
  if (naraNormalizeOrderStatus(order.status) !== "Menunggu pembayaran") {
    return Promise.resolve({ ok: false, reason: "not-cancellable" });
  }
  return naraUpdateOrderStatus(no, "Dibatalkan", email);
}
// Aksi pembeli: konfirmasi file sudah diterima (dari status File dikirim).
function naraConfirmReceipt(no, email) {
  var order = naraGetLocalOrders().find(function (o) { return String(o.no) === String(no); });
  if (!order) { return Promise.resolve({ ok: false, reason: "not-found" }); }
  if (naraNormalizeOrderStatus(order.status) !== "File dikirim") {
    return Promise.resolve({ ok: false, reason: "not-confirmable" });
  }
  return naraUpdateOrderStatus(no, "Selesai", email);
}

// ---------- Notifikasi dalam aplikasi ----------
// Disimpan per akun: nara_notifications_<email>.
// Tiap notifikasi punya id unik supaya tidak pernah duplikat.
function naraNotifKey(email) {
  return "nara_notifications_" + String(email || "").toLowerCase();
}
function naraGetNotifications(email) {
  try {
    var list = JSON.parse(localStorage.getItem(naraNotifKey(email)) || "[]");
    return Array.isArray(list) ? list : [];
  } catch (e) { return []; }
}
function naraSaveNotifications(email, list) {
  try { localStorage.setItem(naraNotifKey(email), JSON.stringify(list || [])); } catch (e) {}
}
function naraAddNotification(email, notif) {
  if (!email || !notif || !notif.id) { return false; }
  var list = naraGetNotifications(email);
  if (list.some(function (n) { return n.id === notif.id; })) { return false; }
  notif.read = false;
  list.unshift(notif);
  list = list.slice(0, 50);
  naraSaveNotifications(email, list);
  if (typeof document !== "undefined") {
    document.dispatchEvent(new CustomEvent("nara-notifications-changed", { detail: email }));
  }
  return true;
}
function naraUnreadCount(email) {
  return naraGetNotifications(email).filter(function (n) { return !n.read; }).length;
}
function naraMarkAllNotificationsRead(email) {
  var list = naraGetNotifications(email);
  list.forEach(function (n) { n.read = true; });
  naraSaveNotifications(email, list);
  if (typeof document !== "undefined") {
    document.dispatchEvent(new CustomEvent("nara-notifications-changed", { detail: email }));
  }
}
// Dipanggil saat pesanan baru dibuat: beri tahu tiap penjual yang
// listingnya ada di pesanan itu.
function naraNotifyNewOrder(order) {
  if (!order) { return; }
  var seen = {};
  (order.items || []).forEach(function (i) {
    var sellerEmail = String(i.penjualEmail || "").toLowerCase();
    if (!sellerEmail || seen[sellerEmail]) { return; }
    seen[sellerEmail] = true;
    naraAddNotification(sellerEmail, {
      id: "order:" + order.no + ":baru",
      type: "pesanan-baru",
      title: "Pesanan baru masuk",
      text: "Pesanan " + order.no + " untuk \"" + (i.nama || "website") + "\" — " + (order.pembeli_nama || order.nama || "pembeli") + ". Cek Pesanan Masuk di Akun Saya.",
      href: "akun#pesanan-masuk",
      time: new Date().toISOString()
    });
  });
}

// Bangun notifikasi dari pesanan yang belum pernah dilihat — dipakai
// saat halaman dimuat setelah sinkronisasi, supaya penjual/pembeli
// yang membuka dari perangkat lain tetap diberitahu, tanpa duplikat.
// Catatan yang sudah dilihat: nara_seen_order_states_<email>
// (peta nomor pesanan -> status terakhir yang sudah dilihat).
function naraSeenKey(email) {
  return "nara_seen_order_states_" + String(email || "").toLowerCase();
}
function naraGetSeenStates(email) {
  try {
    var m = JSON.parse(localStorage.getItem(naraSeenKey(email)) || "{}");
    return (m && typeof m === "object") ? m : {};
  } catch (e) { return {}; }
}
function naraSaveSeenStates(email, map) {
  try { localStorage.setItem(naraSeenKey(email), JSON.stringify(map || {})); } catch (e) {}
}
function naraBuildNotificationsFromOrders(email, orders) {
  var me = String(email || "").toLowerCase();
  if (!me) { return; }
  var seen = naraGetSeenStates(email);
  var changed = false;
  (orders || []).forEach(function (o) {
    var status = naraNormalizeOrderStatus(o.status);
    var prev = seen[o.no];
    // Penjual: pesanan baru berisi listingnya. Pesanan yang sudah
    // selesai/dibatalkan sebelum sempat dilihat tidak lagi disebut
    // "baru" — penjual tidak perlu diberitahu soal pesanan batal.
    var isSeller = (o.items || []).some(function (i) { return String(i.penjualEmail || "").toLowerCase() === me; });
    var isBuyer = String(o.pembeli_email || o.email || "").toLowerCase() === me;
    if (isSeller && prev === undefined && !naraIsOrderTerminal(status)) {
      var firstItem = (o.items || []).filter(function (i) { return String(i.penjualEmail || "").toLowerCase() === me; })[0] || {};
      if (naraAddNotification(email, {
        id: "order:" + o.no + ":baru",
        type: "pesanan-baru",
        title: "Pesanan baru masuk",
        text: "Pesanan " + o.no + " untuk \"" + (firstItem.nama || "website") + "\" — " + (o.pembeli_nama || o.nama || "pembeli") + ". Cek Pesanan Masuk di Akun Saya.",
        href: "akun#pesanan-masuk",
        time: new Date().toISOString()
      })) { changed = true; }
    }
    // Pembeli: status pesanannya berubah sejak terakhir dilihat.
    if (isBuyer && prev !== undefined && prev !== status) {
      if (naraAddNotification(email, {
        id: "order:" + o.no + ":status:" + status,
        type: "status",
        title: "Status pesanan berubah",
        text: "Pesanan " + o.no + " kini: " + status + ".",
        href: "pesanan",
        time: new Date().toISOString()
      })) { changed = true; }
    }
    seen[o.no] = status;
  });
  naraSaveSeenStates(email, seen);
  if (changed && typeof document !== "undefined") {
    document.dispatchEvent(new CustomEvent("nara-notifications-changed", { detail: email }));
  }
}

// ---------- Lonceng notifikasi (header + drawer) ----------
// Disisipkan lewat JavaScript supaya header di semua halaman tidak
// perlu dirombak: tombol lonceng di samping ikon keranjang, lengkap
// dengan badge jumlah belum dibaca dan panel daftar notifikasi.
function naraNotifBellHTML() {
  return '<button type="button" class="notif-btn cart-icon-btn" id="notif-btn" aria-label="Notifikasi" aria-expanded="false">'
    + '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>'
    + '<span class="notif-count" id="notif-count" style="display:none">0</span></button>';
}
function naraRenderNotifBadge() {
  var user = (typeof getNaraUser === "function") ? getNaraUser() : null;
  var badge = document.getElementById("notif-count");
  var drawerBadge = document.getElementById("drawer-notif-count");
  if (!user) {
    if (badge) { badge.style.display = "none"; }
    if (drawerBadge) { drawerBadge.style.display = "none"; }
    return;
  }
  var n = naraUnreadCount(user.email);
  if (badge) { badge.textContent = n > 99 ? "99+" : String(n); badge.style.display = n ? "" : "none"; }
  if (drawerBadge) { drawerBadge.textContent = n > 99 ? "99+" : String(n); drawerBadge.style.display = n ? "" : "none"; }
}
function naraNotifTimeLabel(iso) {
  try {
    var d = new Date(iso);
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) + " " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  } catch (e) { return ""; }
}
function naraRenderNotifPanel() {
  var panel = document.getElementById("notif-panel");
  if (!panel) { return; }
  var user = (typeof getNaraUser === "function") ? getNaraUser() : null;
  if (!user) {
    panel.innerHTML = '<div class="notif-empty">Masuk dengan Google untuk melihat notifikasi.</div>';
    return;
  }
  var list = naraGetNotifications(user.email);
  var head = '<div class="notif-head"><b>Notifikasi</b><button type="button" class="notif-read-all" id="notif-read-all">Tandai semua sudah dibaca</button></div>';
  if (!list.length) {
    panel.innerHTML = head + '<div class="notif-empty">Belum ada notifikasi.</div>';
  } else {
    panel.innerHTML = head + '<div class="notif-list">' + list.map(function (n) {
      return '<a class="notif-item' + (n.read ? "" : " unread") + '" href="' + (n.href || "akun") + '" data-notif-id="' + String(n.id).replace(/"/g, "") + '">'
        + '<b>' + String(n.title || "").replace(/[<>&"]/g, "") + '</b>'
        + '<span>' + String(n.text || "").replace(/[<>&"]/g, "") + '</span>'
        + '<span class="notif-time">' + naraNotifTimeLabel(n.time) + '</span></a>';
    }).join("") + "</div>";
  }
  var readAll = document.getElementById("notif-read-all");
  if (readAll) {
    readAll.addEventListener("click", function (e) {
      e.preventDefault();
      naraMarkAllNotificationsRead(user.email);
      naraRenderNotifPanel();
      naraRenderNotifBadge();
    });
  }
  panel.querySelectorAll("[data-notif-id]").forEach(function (a) {
    a.addEventListener("click", function () {
      var id = a.getAttribute("data-notif-id");
      var l = naraGetNotifications(user.email);
      l.forEach(function (n) { if (n.id === id) { n.read = true; } });
      naraSaveNotifications(user.email, l);
      naraRenderNotifBadge();
    });
  });
}
function naraInitNotifBell() {
  if (document.getElementById("notif-btn")) { return; }
  var actions = document.querySelector(".nav-actions");
  var cartBtn = actions ? actions.querySelector(".cart-btn") : null;
  if (!actions || !cartBtn) { return; }
  var wrap = document.createElement("span");
  wrap.className = "notif-wrap";
  wrap.innerHTML = naraNotifBellHTML()
    + '<div class="notif-panel" id="notif-panel" style="display:none" role="dialog" aria-label="Notifikasi"></div>';
  actions.insertBefore(wrap, cartBtn);
  var btn = document.getElementById("notif-btn");
  var panel = document.getElementById("notif-panel");
  function setOpen(open) {
    panel.style.display = open ? "block" : "none";
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) { naraRenderNotifPanel(); }
  }
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    setOpen(panel.style.display === "none");
  });
  document.addEventListener("click", function (e) {
    if (panel.style.display !== "none" && !panel.contains(e.target)) { setOpen(false); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { setOpen(false); } });
  document.addEventListener("nara-notifications-changed", naraRenderNotifBadge);
  document.addEventListener("nara-auth-changed", function () { naraRenderNotifBadge(); });
  naraRenderNotifBadge();
}
function naraInitDrawerNotifLink() {
  var links = document.querySelector(".drawer-links");
  if (!links || document.getElementById("drawer-notif-link")) { return; }
  var akunLink = null;
  links.querySelectorAll("a").forEach(function (a) {
    if ((a.getAttribute("href") || "") === "akun") { akunLink = a; }
  });
  var a = document.createElement("a");
  a.href = "akun#pesanan-masuk";
  a.id = "drawer-notif-link";
  a.innerHTML = 'Notifikasi <span class="notif-count drawer-notif-count" id="drawer-notif-count" style="display:none">0</span>';
  if (akunLink && akunLink.nextSibling) { links.insertBefore(a, akunLink.nextSibling); }
  else { links.appendChild(a); }
}

// ---------- Sinkronisasi saat halaman dimuat ----------
// Dibaca dari server dulu; setelah itu notifikasi dibangun dari
// pesanan yang belum pernah dilihat, dan lonceng diperbarui.
function naraInitOrdersSync() {
  naraLoadSoldSet();
  var user = (typeof getNaraUser === "function") ? getNaraUser() : null;
  if (typeof naraSyncOrders === "function") {
    naraSyncOrders().then(function (orders) {
      if (user) { naraBuildNotificationsFromOrders(user.email, orders); }
      naraRenderNotifBadge();
      if (typeof window !== "undefined" && typeof window.naraRerenderCatalog === "function") { try { window.naraRerenderCatalog(); } catch (e) {} }
      if (typeof window !== "undefined" && typeof window.naraRerenderFeatured === "function") { try { window.naraRerenderFeatured(); } catch (e) {} }
    });
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", function () {
    naraInitNotifBell();
    naraInitDrawerNotifLink();
    naraInitOrdersSync();
  });
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    naraNormalizeOrderStatus: naraNormalizeOrderStatus,
    naraMergeOrders: naraMergeOrders,
    naraGetLocalOrders: naraGetLocalOrders,
    naraSaveLocalOrders: naraSaveLocalOrders,
    naraGetIncomingOrders: naraGetIncomingOrders,
    naraGetMyOrders: naraGetMyOrders,
    naraUpdateOrderStatus: naraUpdateOrderStatus,
    naraCancelOrder: naraCancelOrder,
    naraConfirmReceipt: naraConfirmReceipt,
    naraAddNotification: naraAddNotification,
    naraBuildNotificationsFromOrders: naraBuildNotificationsFromOrders,
    naraNotifyNewOrder: naraNotifyNewOrder,
    naraRefreshSoldSet: naraRefreshSoldSet,
    naraIsListingSold: naraIsListingSold,
    naraValidateCart: naraValidateCart,
    NARA_ORDER_STATUSES: NARA_ORDER_STATUSES
  };
}
