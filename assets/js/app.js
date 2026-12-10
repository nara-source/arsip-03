// Nara Store — logika bersama: render listing, keranjang, detail, jual, checkout
const fmtIDR = n => "Rp " + Number(n).toLocaleString("id-ID");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Link yang diisi penjual TIDAK diblokir dan TIDAK difilter domainnya.
// Untuk href, link tanpa skema diberi awalan https:// supaya bisa diklik;
// teks yang tampil tetap persis seperti yang diisi penjual.
function linkHref(v) {
  const s = String(v || "").trim();
  if (!s) { return ""; }
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) || s.startsWith("//")) { return s; }
  return "https://" + s;
}
const initials = nama => nama.split(" ").filter(w => /^[A-Za-z]/.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join("");

// ---------- Keranjang ----------
function getCart() {
  try { return JSON.parse(localStorage.getItem("nara_cart") || "[]"); } catch (e) { return []; }
}
function saveCart(c) { localStorage.setItem("nara_cart", JSON.stringify(c)); updateCartCount(); }
function addToCart(id, qty = 1) {
  // Website adalah barang unik: satu listing cukup dibeli satu kali.
  if (typeof naraIsListingSold === "function" && naraIsListingSold(id)) { toast("Website ini sudah terjual"); return false; }
  if (typeof getListingById === "function" && !getListingById(id)) { return false; }
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (item) { toast("Website ini sudah ada di keranjang"); return false; }
  cart.push({ id, qty: 1 });
  saveCart(cart);
  return true;
}
function removeFromCart(id) { saveCart(getCart().filter(i => i.id !== id)); }
function setQty(id, qty) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, qty);
  saveCart(cart);
}
function cartTotal() {
  return getCart().reduce((sum, i) => {
    const l = getListingById(i.id);
    return l ? sum + l.harga * i.qty : sum;
  }, 0);
}
function updateCartCount() {
  const n = getCart().reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll(".cart-count").forEach(el => { el.textContent = n; el.style.display = n ? "" : "none"; });
}
function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.style.cssText = "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#111827;color:#fff;padding:12px 20px;border-radius:999px;font-weight:600;z-index:99;box-shadow:0 8px 24px rgba(0,0,0,.3)";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.display = "block";
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.style.display = "none"; }, 2200);
}

// ---------- Kartu listing ----------
function badgeClass(b) { return b === "Baru" ? "badge baru" : "badge"; }
function cardHTML(l) {
  const sold = (typeof naraIsListingSold === "function") && naraIsListingSold(l.id);
  return `
  <article class="card">
    <a href="detail?id=${esc(l.id)}" class="card-thumb" style="background:linear-gradient(135deg, ${l.warna || "#4f46e5"}, #7c3aed)">
      ${sold ? `<span class="badge terjual">Terjual</span>` : (l.badge ? `<span class="${badgeClass(l.badge)}">${esc(l.badge)}</span>` : "")}
      ${(l.gambar && l.gambar[0]) ? `<img class="card-img" src="${esc(l.gambar[0])}" alt="Gambar ${esc(l.nama)}" loading="lazy">` : `<span class="thumb-name">${esc(l.nama)}</span>`}
    </a>
    <div class="card-body">
      <span class="card-cat">${esc(l.kategori)}</span>
      <h3><a href="detail?id=${esc(l.id)}">${esc(l.nama)}</a></h3>
      <p class="card-desc">${esc(l.deskripsi)}</p>
      ${(l.penjualEmail || l.penjual) ? `<p style="color:var(--muted);font-size:.85rem;margin:2px 0 0">Penjual: ${esc((typeof naraSellerDisplayName === "function") ? naraSellerDisplayName(l.penjualEmail, l.penjual) : (l.penjual || ""))}</p>` : ""}
      <div class="tech">${(l.teknologi || []).map(t => `<span>${esc(t)}</span>`).join("")}</div>
      ${((l.rating && l.rating > 0) || (l.terjual && l.terjual > 0)) ? `<div class="card-meta">${(l.rating && l.rating > 0) ? `<span class="star">&#9733; ${l.rating}</span>` : ""}${(l.terjual && l.terjual > 0) ? `<span>${l.terjual} terjual</span>` : ""}</div>` : ""}
      <div class="card-foot">
        <div class="price">${fmtIDR(l.harga)}${l.hargaCoret ? `<small>${fmtIDR(l.hargaCoret)}</small>` : ""}</div>
        ${sold ? `<button class="btn btn-outline btn-sm" disabled>Sudah Terjual</button>` : `<button class="btn btn-primary btn-sm" data-add="${esc(l.id)}">+ Keranjang</button>`}
      </div>
    </div>
  </article>`;
}
function renderCards(list, el, emptyHTML) {
  el.innerHTML = list.length
    ? list.map(cardHTML).join("")
    : (emptyHTML || `<div class="empty"><b>Tidak ada website yang cocok</b>Coba ubah kata kunci atau filter pencarian Anda.</div>`);
  el.querySelectorAll("[data-add]").forEach(btn => {
    btn.addEventListener("click", () => { addToCart(btn.dataset.add); toast("Ditambahkan ke keranjang"); });
  });
}
function getParam(name) { return new URLSearchParams(location.search).get(name) || ""; }

// ---------- Menu hamburger / drawer ----------
function renderDrawerAuth() {
  var area = document.getElementById("drawer-auth-area");
  if (!area) { return; }
  var user = (typeof getNaraUser === "function") ? getNaraUser() : null;
  if (user) {
    var name = String(user.name || user.email || "Pengguna").replace(/[<>&"]/g, "");
    var email = String(user.email || "").replace(/[<>&"]/g, "");
    var pic = user.picture
      ? '<img class="user-avatar" src="' + String(user.picture).replace(/"/g, "") + '" alt="Foto profil">'
      : '<span class="user-avatar">' + esc(initials(user.name || user.email || "NS")) + "</span>";
    var kode = (typeof naraSellerCode === "function") ? naraSellerCode() : "";
    area.innerHTML = '<a class="drawer-user" href="akun" style="text-decoration:none;color:inherit">' + pic
      + '<span class="drawer-user-info"><b>' + name + "</b><span>" + email + "</span>"
      + (kode ? '<span class="drawer-code">Kode: ' + kode + "</span>" : "") + "</span></a>"
      + '<button type="button" class="btn btn-outline btn-block" data-drawer-logout style="margin-top:8px">Keluar</button>';
    var btn = area.querySelector("[data-drawer-logout]");
    if (btn) { btn.addEventListener("click", function () { if (typeof naraLogout === "function") { naraLogout(); } }); }
  } else {
    area.innerHTML = '<a class="btn btn-primary btn-block" href="login">Masuk dengan Google</a>';
  }
}
function initNavDrawer() {
  var btn = document.getElementById("hamburger-btn");
  var drawer = document.getElementById("nav-drawer");
  var overlay = document.getElementById("drawer-overlay");
  var closeBtn = document.getElementById("drawer-close-btn");
  if (!btn || !drawer || !overlay) { return; }
  function openDrawer() {
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    overlay.hidden = false;
    requestAnimationFrame(function () { overlay.classList.add("show"); });
    btn.setAttribute("aria-expanded", "true");
    btn.setAttribute("aria-label", "Tutup menu");
    document.body.classList.add("drawer-open");
    renderDrawerAuth();
  }
  function closeDrawer() {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    overlay.classList.remove("show");
    setTimeout(function () { if (!drawer.classList.contains("open")) { overlay.hidden = true; } }, 250);
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Buka menu");
    document.body.classList.remove("drawer-open");
  }
  btn.addEventListener("click", function () {
    if (drawer.classList.contains("open")) { closeDrawer(); } else { openDrawer(); }
  });
  if (closeBtn) { closeBtn.addEventListener("click", closeDrawer); }
  overlay.addEventListener("click", closeDrawer);
  drawer.querySelectorAll(".drawer-links a").forEach(function (a) { a.addEventListener("click", closeDrawer); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && drawer.classList.contains("open")) { closeDrawer(); } });
  document.addEventListener("nara-auth-changed", renderDrawerAuth);
  renderDrawerAuth();
}

document.addEventListener("DOMContentLoaded", () => {
  initNavDrawer();
  updateCartCount();
  // Listing dibaca dari server; halaman digambar dulu dari data lokal,
  // lalu digambar ulang saat data server tiba (atau setelah batas waktu).
  var naraListingsReady = (typeof naraLoadRemoteListings === "function") ? naraLoadRemoteListings() : Promise.resolve([]);

// ---------- Pendaftaran penjual (Rp15.000/tahun) ----------
function fmtTanggalID(iso) {
  if (!iso) { return ""; }
  try {
    var d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  } catch (e) { return iso; }
}
function lockSellForm(locked) {
  var form = document.getElementById("sell-form");
  if (!form) { return; }
  form.querySelectorAll("input, select, textarea, button").forEach(function (el) {
    if (el.id === "sell-submit") { return; } // submit diatur updateSellSubmitState
    el.disabled = locked;
  });
  if (typeof updateSellSubmitState === "function") { updateSellSubmitState(); }
}
function renderSellerPanel() {
  var panel = document.getElementById("seller-panel");
  if (!panel) { return; }
  var user = (typeof getNaraUser === "function") ? getNaraUser() : null;
  if (!user) { panel.innerHTML = ""; lockSellForm(true); return; }
  var st = (typeof getSellerStatus === "function") ? getSellerStatus(user.email) : { kode: "", status: "belum_bayar", tanggalBayar: "", berlakuSampai: "" };
  var kode = esc(st.kode || "");
  if (st.status === "disetujui") {
    panel.innerHTML = '<div class="panel seller-panel-ok" style="background:#f0fdf4;margin-bottom:16px">'
      + '<h3 style="margin-bottom:6px">Pendaftaran Penjual Aktif</h3>'
      + '<p>Kode penjual Anda: <b class="seller-code">' + kode + '</b></p>'
      + '<p style="color:var(--muted);font-size:.92rem">Pendaftaran aktif sampai ' + esc(fmtTanggalID(st.berlakuSampai)) + '. Setelah tanggal itu, perpanjang lagi untuk terus berjualan.</p></div>';
    lockSellForm(false);
  } else if (st.status === "pending") {
    panel.innerHTML = '<div class="panel seller-panel-warn" style="background:#fffbeb;margin-bottom:16px">'
      + '<h3 style="margin-bottom:6px">Pendaftaran Sedang Diproses</h3>'
      + '<p>Kode penjual Anda: <b class="seller-code">' + kode + '</b></p>'
      + '<p style="color:var(--muted);font-size:.92rem">Pendaftaran Anda sedang diproses (maks. 1x24 jam). Setelah pendaftaran aktif, form di bawah ini terbuka dan Anda bisa memasang listing.</p>'
      + '<p style="color:var(--muted);font-size:.92rem">Butuh bantuan? Hubungi <a href="mailto:support@sbmedia.my.id" style="color:var(--indigo);font-weight:700">support@sbmedia.my.id</a>.</p></div>';
    lockSellForm(true);
  } else {
    var label = st.status === "kedaluwarsa" ? "Pendaftaran Anda Sudah Berakhir" : "Daftar sebagai Penjual";
    var sub = st.status === "kedaluwarsa"
      ? "Masa pendaftaran 1 tahun Anda sudah berakhir. Perpanjang untuk terus berjualan."
      : "Untuk memasang listing, daftar dulu sebagai penjual. Biaya pendaftaran Rp15.000 untuk 1 tahun.";
    panel.innerHTML = '<div class="panel seller-panel" style="background:#f8f7ff;margin-bottom:16px">'
      + '<h3 style="margin-bottom:6px">' + label + '</h3>'
      + '<p style="color:var(--muted);font-size:.92rem">' + sub + '</p>'
      + '<p style="margin-top:10px">Kode penjual Anda: <b class="seller-code">' + kode + '</b></p>'
      + '<div class="pay-box"><div class="pay-row"><span>Biaya pendaftaran (1 tahun)</span><b>Rp15.000</b></div>'
      + '<div class="pay-row"><span>Transfer ke SeaBank</span><b>901368201602</b></div>'
      + '<div class="pay-row"><span>Atas nama</span><b>Fikri</b></div></div>'
      + '<p style="color:var(--muted);font-size:.92rem;margin-top:10px">Cantumkan kode penjual Anda di berita/keterangan transfer, lalu klik tombol di bawah ini.</p>'
      + '<button type="button" class="btn btn-primary" id="btn-sudah-transfer" style="margin-top:12px">Saya Sudah Transfer</button>'
      + '<p style="color:var(--muted);font-size:.88rem;margin-top:10px">Setelah transfer, pendaftaran Anda aktif maks. 1x24 jam.</p></div>';
    lockSellForm(true);
    var btn = document.getElementById("btn-sudah-transfer");
    if (btn) {
      btn.addEventListener("click", function () {
        if (typeof naraMarkSellerPaid === "function") { naraMarkSellerPaid(user.email); }
        renderSellerPanel();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }
}

  // Beranda: listing unggulan + pencarian hero
  const featured = document.getElementById("featured-grid");
  function renderFeatured() {
    if (!featured) { return; }
    const semua = getAllListings();
    if (!semua.length) {
      featured.innerHTML = `<div class="empty"><b>Belum ada website yang dipasang</b>Website yang dipasang penjual akan tampil di sini.</div>`;
      return;
    }
    const unggulan = semua.filter(l => l.badge === "Terlaris").concat(semua.filter(l => l.badge !== "Terlaris")).slice(0, 8);
    renderCards(unggulan, featured);
  }
  if (featured) { renderFeatured(); naraListingsReady.then(function () { renderFeatured(); }); }
  window.naraRerenderFeatured = renderFeatured;
  const heroSearch = document.getElementById("hero-search");
  if (heroSearch) {
    heroSearch.addEventListener("submit", e => {
      e.preventDefault();
      const q = document.getElementById("hero-q").value.trim();
      location.href = "katalog" + (q ? "?q=" + encodeURIComponent(q) : "");
    });
  }

  // Katalog: filter + sort + cari
  const katalogGrid = document.getElementById("katalog-grid");
  if (katalogGrid) {
    const qInput = document.getElementById("filter-q");
    const catSel = document.getElementById("filter-kategori");
    const priceSel = document.getElementById("filter-harga");
    const sortSel = document.getElementById("filter-sort");
    const countEl = document.getElementById("katalog-count");
    KATEGORI.slice(1).forEach(k => {
      const o = document.createElement("option"); o.value = k; o.textContent = k; catSel.appendChild(o);
    });
    qInput.value = getParam("q");
    catSel.value = getParam("kategori") || "Semua";
    function apply() {
      let list = getAllListings();
      const q = qInput.value.trim().toLowerCase();
      if (q) list = list.filter(l => (l.nama + " " + l.deskripsi + " " + l.kategori + " " + (l.teknologi || []).join(" ")).toLowerCase().includes(q));
      if (catSel.value !== "Semua") list = list.filter(l => l.kategori === catSel.value);
      if (priceSel.value === "murah") list = list.filter(l => l.harga < 1000000);
      if (priceSel.value === "menengah") list = list.filter(l => l.harga >= 1000000 && l.harga <= 2500000);
      if (priceSel.value === "mahal") list = list.filter(l => l.harga > 2500000);
      if (sortSel.value === "termurah") list.sort((a, b) => a.harga - b.harga);
      if (sortSel.value === "termahal") list.sort((a, b) => b.harga - a.harga);
      countEl.textContent = list.length + " website ditemukan";
      if (!getAllListings().length) {
        renderCards(list, katalogGrid, `<div class="empty"><b>Belum ada website yang dipasang</b>Website yang dipasang penjual akan tampil di sini.</div>`);
      } else {
        renderCards(list, katalogGrid);
      }
    }
    [qInput, catSel, priceSel, sortSel].forEach(el => el.addEventListener("input", apply));
    window.naraRerenderCatalog = apply;
    apply();
    naraListingsReady.then(function () { apply(); });
  }

  // Detail
  const detailWrap = document.getElementById("detail-wrap");
  function renderDetailPage() {
    if (!detailWrap) { return; }
    const l = getListingById(getParam("id"));
    if (!l) {
      // Server belum sempat dibaca: tampilkan status memuat dulu,
      // bukan "tidak ditemukan" — halaman digambar ulang saat data tiba.
      if (typeof naraRemoteListingsLoaded === "function" && !naraRemoteListingsLoaded()) {
        detailWrap.innerHTML = `<div class="empty"><b>Memuat website…</b></div>`;
      } else {
        detailWrap.innerHTML = `<div class="empty"><b>Website tidak ditemukan</b><a class="btn btn-primary" href="katalog" style="margin-top:16px">Kembali ke Katalog</a></div>`;
      }
      return;
    }
    {
      document.title = l.nama + " — Nara Store";
      detailWrap.innerHTML = `
      <div>
        ${(l.gambar && l.gambar.length) ? `<div class="detail-gallery"><img class="detail-img" id="detail-main-img" src="${esc(l.gambar[0])}" alt="Gambar ${esc(l.nama)}">${l.gambar.length > 1 ? `<div class="detail-thumbs">${l.gambar.map((g, i) => `<button type="button" class="detail-thumb${i === 0 ? " active" : ""}" data-detail-img="${esc(g)}" aria-label="Lihat gambar ${i + 1}"><img src="${esc(g)}" alt="Thumbnail ${i + 1}"></button>`).join("")}</div>` : ""}</div>` : `<div class="detail-preview" style="background:linear-gradient(135deg, ${l.warna || "#4f46e5"}, #7c3aed)">
          <div><div class="big">${esc(l.nama)}</div><p style="color:#e0e7ff;margin-top:8px">${esc(l.kategori)} &middot; Preview desain website</p></div>
        </div>`}
        ${(l.demo || l.linkTambahan) ? `<div class="panel" style="margin-top:20px"><h3 style="margin:0 0 8px">Link</h3><div class="detail-links">${l.demo ? `<a class="btn btn-outline btn-sm" href="${esc(linkHref(l.demo))}" target="_blank" rel="noopener">Lihat Demo</a>` : ""}${l.linkTambahan ? `<a class="btn btn-outline btn-sm" href="${esc(linkHref(l.linkTambahan))}" target="_blank" rel="noopener">Link Tambahan</a>` : ""}</div>${l.demo ? `<p style="color:var(--muted);font-size:.85rem;margin-top:8px;word-break:break-all">${esc(l.demo)}</p>` : ""}${l.linkTambahan ? `<p style="color:var(--muted);font-size:.85rem;word-break:break-all">${esc(l.linkTambahan)}</p>` : ""}</div>` : ""}
        <div class="panel" style="margin-top:20px">
          <h2>Tentang Website Ini</h2>
          <p style="color:#374151">${esc(l.deskripsi)}</p>
          <h3>Fitur Utama</h3>
          <ul class="check-list">${(l.fitur || []).map(f => `<li>${esc(f)}</li>`).join("")}</ul>
          <h3>Teknologi</h3>
          <div class="tech">${(l.teknologi || []).map(t => `<span>${esc(t)}</span>`).join("")}</div>
          <h3>Yang Anda Dapatkan</h3>
          <ul class="check-list"><li>Source code lengkap</li><li>Panduan instalasi &amp; deployment</li><li>File desain &amp; aset</li><li>Garansi revisi minor 7 hari</li></ul>
        </div>
      </div>
      <aside class="panel price-box">
        ${l.badge ? `<span class="${badgeClass(l.badge)}" style="position:static">${esc(l.badge)}</span>` : ""}
        <h2 style="margin-top:10px">${esc(l.nama)}</h2>
        <p style="color:var(--muted)">${esc(l.kategori)}${(l.penjualEmail || l.penjual) ? ` &middot; Penjual: <span id="detail-penjual-nama">${esc((typeof naraSellerDisplayName === "function") ? naraSellerDisplayName(l.penjualEmail, l.penjual) : (l.penjual || ""))}</span>` : ""}</p>
        ${((l.rating && l.rating > 0) || (l.terjual && l.terjual > 0)) ? `<p style="margin:10px 0">${(l.rating && l.rating > 0) ? `<span class="star" style="color:#d97706;font-weight:700">&#9733; ${l.rating}</span>` : ""}${(l.rating && l.rating > 0 && l.terjual && l.terjual > 0) ? " &middot; " : ""}${(l.terjual && l.terjual > 0) ? `${l.terjual} terjual` : ""}</p>` : ""}
        <div><span class="price">${fmtIDR(l.harga)}</span>${l.hargaCoret ? `<span class="coret">${fmtIDR(l.hargaCoret)}</span>` : ""}</div>
        <div style="display:grid;gap:10px;margin-top:18px">
          ${((typeof naraIsListingSold === "function") && naraIsListingSold(l.id)) ? `<div class="alert" style="background:#fee2e2;color:#991b1b;border:1.5px solid #fecaca;margin:0">Website ini sudah terjual dan tidak bisa dibeli lagi.</div>` : `<button class="btn btn-amber btn-block" id="btn-beli">Beli Sekarang</button>
          <button class="btn btn-outline btn-block" id="btn-cart">Tambah ke Keranjang</button>`}
        </div>
        <div class="trust">
          <span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/></svg> Pembayaran langsung ke penjual</span>
          <span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> File dikirim maks. 1x24 jam</span>
          <span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg> Dukungan purna jual 7 hari</span>
        </div>
      </aside>`;
      detailWrap.querySelectorAll("[data-detail-img]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var main = document.getElementById("detail-main-img");
          if (main) { main.src = btn.getAttribute("data-detail-img"); }
          detailWrap.querySelectorAll("[data-detail-img]").forEach(function (b) { b.classList.remove("active"); });
          btn.classList.add("active");
        });
      });
      var _btnCart = document.getElementById("btn-cart");
      if (_btnCart) { _btnCart.addEventListener("click", () => { if (addToCart(l.id)) { toast("Ditambahkan ke keranjang"); } }); }
      var _btnBeli = document.getElementById("btn-beli");
      if (_btnBeli) { _btnBeli.addEventListener("click", () => {
        // BELI wajib login. Tanpa login, simpan halaman detail ini sebagai
        // halaman terakhir lalu ke login — setelah login, user kembali ke
        // detail produk yang sama, bukan ke beranda.
        var _u = (typeof getNaraUser === "function") ? getNaraUser() : null;
        if (!_u) {
          addToCart(l.id);
          var _back = "detail?id=" + l.id;
          if (typeof naraSaveLastPage === "function") { naraSaveLastPage(_back); }
          location.href = "login?next=" + encodeURIComponent(_back);
          return;
        }
        addToCart(l.id); location.href = "checkout";
      });
      }
    }
  }
  if (detailWrap) { renderDetailPage(); window.naraRerenderDetail = renderDetailPage; naraListingsReady.then(function () { renderDetailPage(); }); }

  // Jual website
  const sellForm = document.getElementById("sell-form");
  if (sellForm) {
    // Panel pendaftaran penjual (biaya Rp15.000/tahun + kode unik).
    renderSellerPanel();
    var _su = (typeof getNaraUser === "function") ? getNaraUser() : null;
    if (_su && typeof naraSyncSellerFromServer === "function") {
      naraSyncSellerFromServer(_su.email).then(function () { renderSellerPanel(); });
    }
    document.addEventListener("nara-auth-changed", renderSellerPanel);
    const catSel = document.getElementById("sell-kategori");
    KATEGORI.slice(1).forEach(k => {
      const o = document.createElement("option"); o.value = k; o.textContent = k; catSel.appendChild(o);
    });
    sellForm.addEventListener("submit", async e => {
      e.preventDefault();
      // Upload gambar TIDAK BOLEH didahului submit: selama masih ada
      // gambar yang sedang diunggah di belakang, form tidak bisa dikirim.
      if (typeof NARA_UPLOAD_STATE !== "undefined" && NARA_UPLOAD_STATE.uploading) {
        const aU = document.getElementById("sell-alert");
        aU.className = "alert err"; aU.textContent = "Menunggu upload selesai… Gambar masih diunggah, tombol Pasang Listing nonaktif sampai semua gambar 100%.";
        return;
      }
      // Gambar yang gagal diunggah TIDAK BOLEH diam-diam dilewati:
      // listing tidak boleh tersimpan tanpa gambar yang dipilih.
      // Penjual harus menghapus gambar itu atau mengulang uploadnya.
      if (typeof NARA_SELL_IMAGES !== "undefined") {
        var _failedImgs = NARA_SELL_IMAGES.filter(function (im) { return im.status === "failed"; });
        if (_failedImgs.length) {
          const aF = document.getElementById("sell-alert");
          aF.className = "alert err";
          aF.textContent = "Ada " + _failedImgs.length + " gambar yang gagal diunggah (" + _failedImgs.map(function (im) { return im.name; }).join(", ") + "). Hapus gambar itu atau pilih ulang filenya, lalu kirim lagi.";
          return;
        }
        var _pendingImgs = NARA_SELL_IMAGES.filter(function (im) { return im.status === "pending"; });
        if (_pendingImgs.length) {
          const aP2 = document.getElementById("sell-alert");
          aP2.className = "alert err"; aP2.textContent = "Masih ada gambar yang belum selesai diunggah. Tunggu sampai semua gambar 100% lalu kirim lagi.";
          return;
        }
      }
      var _user = (typeof getNaraUser === "function") ? getNaraUser() : null;
      if (!_user) {
        const a0 = document.getElementById("sell-alert");
        a0.className = "alert err"; a0.innerHTML = 'Anda harus masuk dengan Google dulu. <a href="login?next=jual" style="text-decoration:underline">Masuk dengan Google</a>';
        return;
      }
      // Menjual hanya untuk akun yang pendaftarannya sudah disetujui.
      // Form sudah terkunci untuk status lain, tapi periksa lagi di sini
      // supaya listing tidak bisa dikirim dengan cara lain.
      var _seller = (typeof getSellerStatus === "function") ? getSellerStatus(_user.email) : { status: "belum_bayar" };
      if (_seller.status !== "disetujui") {
        const aP = document.getElementById("sell-alert");
        aP.className = "alert err"; aP.textContent = "Selesaikan pendaftaran penjual di atas dulu sebelum memasang listing.";
        if (typeof renderSellerPanel === "function") { renderSellerPanel(); }
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      if (!document.getElementById("sell-setuju") || !document.getElementById("sell-setuju").checked) {
        const a1 = document.getElementById("sell-alert");
        a1.className = "alert err"; a1.textContent = "Centang dulu persetujuan Aturan Penjual Nara Store sebelum memasang listing.";
        return;
      }
      const nama = document.getElementById("sell-nama").value.trim();
      const harga = Number(document.getElementById("sell-harga").value);
      if (!nama || !harga || harga < 50000) {
        const a = document.getElementById("sell-alert");
        a.className = "alert err"; a.textContent = "Nama website dan harga minimal Rp 50.000 wajib diisi.";
        return;
      }
      const gambarUrls = (typeof NARA_SELL_IMAGES !== "undefined")
        ? NARA_SELL_IMAGES.filter(function (im) { return im.status === "done" && im.url; }).map(function (im) { return im.url; })
        : [];
      const item = {
        id: "user-" + Date.now(),
        nama,
        kategori: catSel.value,
        harga,
        hargaCoret: 0,
        terjual: 0,
        teknologi: document.getElementById("sell-teknologi").value.split(",").map(s => s.trim()).filter(Boolean),
        deskripsi: document.getElementById("sell-deskripsi").value.trim() || "Website siap pakai, dijual oleh penjual Nara Store.",
        fitur: ["Source code lengkap", "Panduan instalasi", "Dukungan penjual"],
        badge: "Baru",
        warna: "#4f46e5",
        demo: document.getElementById("sell-demo").value.trim(),
        linkTambahan: document.getElementById("sell-link-tambahan") ? document.getElementById("sell-link-tambahan").value.trim() : "",
        gambar: gambarUrls,
        penjual: _user ? ((typeof naraSellerDisplayName === "function") ? naraSellerDisplayName(_user.email, _user.name) : _user.name) : "",
        penjualEmail: _user ? _user.email : "",
        status: "aktif"
      };
      // Simpan ke server dulu; pakai id server supaya salinan di akun
      // ini dan di server punya id yang sama (tidak jadi duplikat).
      if (typeof forgeSaveListing === "function") {
        try {
          var _saveRes = await forgeSaveListing(item);
          if (_saveRes && _saveRes.saved && _saveRes.data && _saveRes.data[0] && _saveRes.data[0].id) {
            item.id = String(_saveRes.data[0].id);
          }
        } catch (err) {}
      }
      let tambahan = [];
      try { tambahan = JSON.parse(localStorage.getItem("nara_custom_listings") || "[]"); } catch (err) {}
      tambahan.unshift(item);
      localStorage.setItem("nara_custom_listings", JSON.stringify(tambahan));
      if (typeof NARA_SELL_IMAGES !== "undefined") { NARA_SELL_IMAGES.length = 0; if (typeof renderSellUploadUI === "function") { renderSellUploadUI(); } }
      const a = document.getElementById("sell-alert");
      a.className = "alert ok";
      a.innerHTML = `Website "<b>${esc(nama)}</b>" berhasil dipasang dan sudah tampil di katalog. <a href="katalog" style="text-decoration:underline">Lihat katalog</a>`;
      sellForm.reset();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Keranjang
  const cartWrap = document.getElementById("cart-wrap");
  if (cartWrap) {
    function renderCart(skipValidate) {
      // Bersihkan keranjang dari listing yang sudah dihapus penjual
      // atau sudah terjual, supaya pembeli tidak checkout barang mati.
      // Validasi DITUNDA sampai listing server dibaca — kalau tidak,
      // listing server yang sah ikut terhapus dari keranjang.
      var removedNote = "";
      if (!skipValidate && typeof naraValidateCart === "function") {
        var removed = naraValidateCart();
        if (removed.length) { removedNote = '<div class="alert" style="background:#fffbeb;border:1.5px solid #fde68a;color:#92400e;margin-bottom:12px">' + removed.length + ' item dihapus dari keranjang karena sudah tidak tersedia.</div>'; }
      }
      const cart = getCart();
      const itemsEl = document.getElementById("cart-items");
      const summaryEl = document.getElementById("cart-summary");
      if (!cart.length) {
        itemsEl.innerHTML = removedNote + `<div class="empty"><b>Keranjang masih kosong</b>Jelajahi katalog dan temukan website impian Anda.<br><a class="btn btn-primary" href="katalog" style="margin-top:16px">Lihat Katalog</a></div>`;
        itemsEl.innerHTML = `<div class="empty"><b>Keranjang masih kosong</b>Jelajahi katalog dan temukan website impian Anda.<br><a class="btn btn-primary" href="katalog" style="margin-top:16px">Lihat Katalog</a></div>`;
        summaryEl.innerHTML = "";
        summaryEl.style.display = "none";
        cartWrap.style.gridTemplateColumns = "1fr";
        return;
      }
      summaryEl.style.display = "";
      cartWrap.style.gridTemplateColumns = "1.6fr 1fr";
      itemsEl.innerHTML = removedNote + cart.map(i => {
        const l = getListingById(i.id);
        if (!l) return "";
        return `<div class="cart-item">
          <div class="cart-thumb" style="background:linear-gradient(135deg, ${l.warna || "#4f46e5"}, #7c3aed)">${esc(initials(l.nama))}</div>
          <div class="grow"><h3><a href="detail?id=${esc(l.id)}">${esc(l.nama)}</a></h3><p class="muted">${esc(l.kategori)} &middot; ${fmtIDR(l.harga)}</p></div>
          <span class="muted" style="font-size:.88rem">1 website</span>
          <b>${fmtIDR(l.harga * 1)}</b>
          <button class="remove-btn" data-del="${esc(l.id)}">Hapus</button>
        </div>`;
      }).join("");
      const subtotal = cartTotal();
      summaryEl.innerHTML = `
        <h3 style="margin-bottom:10px">Ringkasan Belanja</h3>
        <div class="summary-row"><span>Subtotal</span><span>${fmtIDR(subtotal)}</span></div>
        <div class="summary-row total"><span>Total</span><span>${fmtIDR(subtotal)}</span></div>
        <a class="btn btn-primary btn-block" href="checkout" id="btn-goto-checkout" style="margin-top:16px">Lanjut ke Checkout</a>
        <a class="btn btn-outline btn-block" href="katalog" style="margin-top:10px">Lanjut Belanja</a>`;
      var goCheckout = document.getElementById("btn-goto-checkout");
      if (goCheckout) {
        goCheckout.addEventListener("click", function (ev) {
          // BELI wajib login: simpan checkout sebagai halaman terakhir,
          // arahkan ke login dulu, lalu lanjut checkout setelah masuk.
          var _u2 = (typeof getNaraUser === "function") ? getNaraUser() : null;
          if (!_u2) { ev.preventDefault(); if (typeof naraSaveLastPage === "function") { naraSaveLastPage("checkout"); } location.href = "login?next=checkout"; }
        });
      }
      itemsEl.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => { removeFromCart(b.dataset.del); renderCart(); toast("Item dihapus dari keranjang"); }));
    }
    renderCart(true);
    naraListingsReady.then(function () { renderCart(); });
  }

  // Checkout — BELI wajib login.
  const checkoutForm = document.getElementById("checkout-form");
  // Inisialisasi DITUNDA sampai listing server dibaca supaya validasi
  // keranjang tidak menghapus listing server yang sah.
  function initCheckout() {
    if (!checkoutForm) { return; }
    // Bersihkan dulu keranjang dari listing yang sudah dihapus/terjual.
    if (typeof naraValidateCart === "function") { naraValidateCart(); }
    const cart = getCart();
    const summaryEl = document.getElementById("checkout-summary");
    const emptyEl = document.getElementById("checkout-empty");
    var _coUser = (typeof getNaraUser === "function") ? getNaraUser() : null;
    var coGate = document.getElementById("checkout-login-gate");
    var coMain = document.getElementById("checkout-main");
    if (!_coUser) {
      if (coGate) { coGate.style.display = "block"; }
      if (coMain) { coMain.style.display = "none"; }
      emptyEl.style.display = "none";
      var _coSubmit0 = document.getElementById("checkout-submit");
      if (_coSubmit0) { _coSubmit0.disabled = true; }
      return;
    }
    if (coGate) { coGate.style.display = "none"; }
    if (!cart.length) {
      checkoutForm.style.display = "none";
      summaryEl.innerHTML = "";
      emptyEl.style.display = "block";
    } else {
      const subtotal = cartTotal();
      const rows = cart.map(i => {
        const l = getListingById(i.id);
        return l ? `<div class="summary-row"><span>${esc(l.nama)} &times; ${i.qty}</span><span>${fmtIDR(l.harga * i.qty)}</span></div>` : "";
      }).join("");
      summaryEl.innerHTML = `<h3 style="margin-bottom:10px">Ringkasan Order</h3>${rows}
        <div class="summary-row total"><span>Total Bayar</span><span>${fmtIDR(subtotal)}</span></div>`;
      // Nama dan email pembeli mengikuti akun Google yang login.
      var _u = _coUser;
      if (_u) {
        var _coNama = document.getElementById("co-nama");
        var _coEmail = document.getElementById("co-email");
        if (_coNama) { _coNama.value = _u.name || ""; _coNama.readOnly = true; }
        if (_coEmail) { _coEmail.value = _u.email || ""; _coEmail.readOnly = true; }
      }
      checkoutForm.addEventListener("submit", e => {
        e.preventDefault();
        var _uNow = (typeof getNaraUser === "function") ? getNaraUser() : null;
        if (!_uNow) { location.href = "login?next=checkout"; return; }
        const nama = document.getElementById("co-nama").value.trim();
        const email = document.getElementById("co-email").value.trim();
        const wa = document.getElementById("co-wa") ? document.getElementById("co-wa").value.trim() : "";
        const kota = document.getElementById("co-kota") ? document.getElementById("co-kota").value.trim() : "";
        if (!wa) {
          toast("Isi nomor WhatsApp dulu supaya penjual bisa menghubungi Anda.");
          var _waEl = document.getElementById("co-wa");
          if (_waEl) { _waEl.focus(); }
          return;
        }
        // Nomor pesanan unik dari waktu (bukan acak) supaya tidak
        // ada dua pesanan dengan nomor yang sama.
        const orderNo = "NS-" + new Date().getFullYear() + "-" + String(Date.now()).slice(-6);
        document.getElementById("order-no").textContent = orderNo;
        document.getElementById("order-total").textContent = fmtIDR(subtotal);
        document.getElementById("order-nama").textContent = nama;
        document.getElementById("order-email").textContent = email;
        // Kontak penjual untuk pembayaran langsung — diambil dari listing
        // yang dibeli; kalau listing tidak mencantumkan kontak, tampilkan
        // arahan hubungi CS dengan nomor pesanan.
        var _sellers = [];
        cart.forEach(function (i) {
          var _l = getListingById(i.id);
          if (!_l) { return; }
          var _key = String((_l.penjualEmail || _l.penjual || "tanpa-kontak")).toLowerCase();
          if (!_sellers.some(function (s) { return s.key === _key; })) {
            var _sellerNama = (typeof naraSellerDisplayName === "function") ? naraSellerDisplayName(_l.penjualEmail, _l.penjual) : (_l.penjual || "");
            _sellers.push({ key: _key, nama: _sellerNama, email: _l.penjualEmail || "", item: _l.nama });
          }
        });
        var _sellersEl = document.getElementById("order-sellers");
        if (_sellersEl) {
          _sellersEl.innerHTML = _sellers.map(function (s) {
            if (s.email) { return '<div class="summary-row"><span>' + esc(s.item) + '</span><b>' + esc(s.nama || "Penjual") + ' &middot; ' + esc(s.email) + '</b></div>'; }
            return '<div class="summary-row"><span>' + esc(s.item) + '</span><b>Penjual</b></div>';
          }).join("") + '<p style="color:var(--muted);font-size:.88rem;margin-top:8px">Hubungi penjual di atas untuk pembayaran. Kalau kontak penjual tidak tercantum, email CS di support@sbmedia.my.id dengan nomor pesanan Anda.</p>';
        }
        var order = { no: orderNo, tanggal: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }), total: subtotal, nama: nama, email: email, wa: wa, kota: kota, pembeli_nama: _uNow.name || nama, pembeli_email: _uNow.email || email, status: "Menunggu pembayaran", items: cart.map(function (i) { var _l = getListingById(i.id); return _l ? { id: _l.id, nama: _l.nama, qty: 1, harga: _l.harga, penjual: _l.penjual || "", penjualEmail: _l.penjualEmail || "" } : null; }).filter(Boolean) };
        try {
          var _orders = JSON.parse(localStorage.getItem("nara_orders") || "[]");
          _orders.unshift(order);
          localStorage.setItem("nara_orders", JSON.stringify(_orders));
        } catch (err) {}
        // Simpan juga pesanan ke akun; kalau gagal, checkout tetap jalan.
        // Simpan ID servernya supaya perubahan status nanti bisa
        // tersambung ke baris yang sama.
        if (typeof forgeSaveOrder === "function") {
          try {
            forgeSaveOrder(order).then(function (res) {
              if (res && res.saved && res.data && res.data[0] && res.data[0].id) {
                try {
                  var _os = JSON.parse(localStorage.getItem("nara_orders") || "[]");
                  _os.forEach(function (o) { if (o.no === order.no) { o.forge_id = res.data[0].id; } });
                  localStorage.setItem("nara_orders", JSON.stringify(_os));
                } catch (err3) {}
              }
            });
          } catch (err2) {}
        }
        // Beri tahu penjual: pesanan baru masuk.
        if (typeof naraNotifyNewOrder === "function") { try { naraNotifyNewOrder(order); } catch (err4) {} }
        document.getElementById("checkout-main").style.display = "none";
        document.getElementById("order-success").style.display = "block";
        saveCart([]);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }
  if (checkoutForm) { naraListingsReady.then(function () { initCheckout(); }); }
});

// ---------- Nama toko penjual lain ----------
// Nama toko penjual lain diambil dari server lalu kartu/detail
// digambar ulang supaya pembeli melihat nama toko yang benar, bukan
// nama akun Google lama yang tersimpan di listing.
function naraResolveListingSellerNames() {
  if (typeof naraResolveSellerNames !== "function" || typeof getAllListings !== "function") { return; }
  var emails = [];
  try {
    getAllListings().forEach(function (l) {
      if (l.penjualEmail && emails.indexOf(String(l.penjualEmail).toLowerCase()) === -1) {
        emails.push(String(l.penjualEmail).toLowerCase());
      }
    });
  } catch (e) {}
  if (!emails.length) { return; }
  naraResolveSellerNames(emails, function (changed) {
    if (!changed) { return; }
    if (typeof window.naraRerenderFeatured === "function") { try { window.naraRerenderFeatured(); } catch (e) {} }
    if (typeof window.naraRerenderCatalog === "function") { try { window.naraRerenderCatalog(); } catch (e) {} }
    var span = document.getElementById("detail-penjual-nama");
    if (span && typeof getListingById === "function" && typeof naraSellerDisplayName === "function") {
      try {
        var dl = getListingById(getParam("id"));
        if (dl) { span.textContent = naraSellerDisplayName(dl.penjualEmail, dl.penjual); }
      } catch (e) {}
    }
  });
}
document.addEventListener("DOMContentLoaded", naraResolveListingSellerNames);
document.addEventListener("nara-listings-loaded", naraResolveListingSellerNames);
