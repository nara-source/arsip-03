// Nara Store — logika bersama: render listing, keranjang (localStorage), detail, jual, checkout
const fmtIDR = n => "Rp " + Number(n).toLocaleString("id-ID");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const initials = nama => nama.split(" ").filter(w => /^[A-Za-z]/.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join("");

// ---------- Keranjang ----------
function getCart() {
  try { return JSON.parse(localStorage.getItem("nara_cart") || "[]"); } catch (e) { return []; }
}
function saveCart(c) { localStorage.setItem("nara_cart", JSON.stringify(c)); updateCartCount(); }
function addToCart(id, qty = 1) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (item) item.qty += qty; else cart.push({ id, qty });
  saveCart(cart);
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
  return `
  <article class="card">
    <a href="detail?id=${esc(l.id)}" class="card-thumb" style="background:linear-gradient(135deg, ${l.warna || "#4f46e5"}, #7c3aed)">
      ${l.badge ? `<span class="${badgeClass(l.badge)}">${esc(l.badge)}</span>` : ""}
      <span class="thumb-name">${esc(l.nama)}</span>
    </a>
    <div class="card-body">
      <span class="card-cat">${esc(l.kategori)}</span>
      <h3><a href="detail?id=${esc(l.id)}">${esc(l.nama)}</a></h3>
      <p class="card-desc">${esc(l.deskripsi)}</p>
      <div class="tech">${(l.teknologi || []).map(t => `<span>${esc(t)}</span>`).join("")}</div>
      <div class="card-meta">
        <span class="star">&#9733; ${l.rating}</span>
        <span>${l.terjual} terjual</span>
      </div>
      <div class="card-foot">
        <div class="price">${fmtIDR(l.harga)}${l.hargaCoret ? `<small>${fmtIDR(l.hargaCoret)}</small>` : ""}</div>
        <button class="btn btn-primary btn-sm" data-add="${esc(l.id)}">+ Keranjang</button>
      </div>
    </div>
  </article>`;
}
function renderCards(list, el) {
  el.innerHTML = list.length
    ? list.map(cardHTML).join("")
    : `<div class="empty"><b>Tidak ada website yang cocok</b>Coba ubah kata kunci atau filter pencarian Anda.</div>`;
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
    area.innerHTML = '<div class="drawer-user">' + pic
      + '<span class="drawer-user-info"><b>' + name + "</b><span>" + email + "</span></span></div>"
      + '<a class="btn btn-primary btn-block" href="pesanan">Pesanan Saya</a>'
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

  // Beranda: listing unggulan + pencarian hero
  const featured = document.getElementById("featured-grid");
  if (featured) {
    const unggulan = getAllListings().filter(l => l.badge === "Terlaris").concat(getAllListings().filter(l => l.badge !== "Terlaris")).slice(0, 6);
    renderCards(unggulan, featured);
  }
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
      if (sortSel.value === "terlaris") list.sort((a, b) => b.terjual - a.terjual);
      if (sortSel.value === "rating") list.sort((a, b) => b.rating - a.rating);
      countEl.textContent = list.length + " website ditemukan";
      renderCards(list, katalogGrid);
    }
    [qInput, catSel, priceSel, sortSel].forEach(el => el.addEventListener("input", apply));
    apply();
  }

  // Detail
  const detailWrap = document.getElementById("detail-wrap");
  if (detailWrap) {
    const l = getListingById(getParam("id"));
    if (!l) {
      detailWrap.innerHTML = `<div class="empty"><b>Website tidak ditemukan</b><a class="btn btn-primary" href="katalog" style="margin-top:16px">Kembali ke Katalog</a></div>`;
    } else {
      document.title = l.nama + " — Nara Store";
      detailWrap.innerHTML = `
      <div>
        <div class="detail-preview" style="background:linear-gradient(135deg, ${l.warna || "#4f46e5"}, #7c3aed)">
          <div><div class="big">${esc(l.nama)}</div><p style="color:#e0e7ff;margin-top:8px">${esc(l.kategori)} &middot; Preview desain website</p></div>
        </div>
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
        <p style="color:var(--muted)">${esc(l.kategori)}</p>
        <p style="margin:10px 0"><span class="star" style="color:#d97706;font-weight:700">&#9733; ${l.rating}</span> &middot; ${l.terjual} terjual</p>
        <div><span class="price">${fmtIDR(l.harga)}</span>${l.hargaCoret ? `<span class="coret">${fmtIDR(l.hargaCoret)}</span>` : ""}</div>
        <div style="display:grid;gap:10px;margin-top:18px">
          <button class="btn btn-amber btn-block" id="btn-beli">Beli Sekarang</button>
          <button class="btn btn-outline btn-block" id="btn-cart">Tambah ke Keranjang</button>
        </div>
        <div class="trust">
          <span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/></svg> Pembayaran aman &amp; terenkripsi</span>
          <span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> File dikirim maks. 1x24 jam</span>
          <span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg> Dukungan purna jual 7 hari</span>
        </div>
      </aside>`;
      document.getElementById("btn-cart").addEventListener("click", () => { addToCart(l.id); toast("Ditambahkan ke keranjang"); });
      document.getElementById("btn-beli").addEventListener("click", () => { addToCart(l.id); location.href = "checkout"; });
    }
  }

  // Jual website
  const sellForm = document.getElementById("sell-form");
  if (sellForm) {
    const catSel = document.getElementById("sell-kategori");
    KATEGORI.slice(1).forEach(k => {
      const o = document.createElement("option"); o.value = k; o.textContent = k; catSel.appendChild(o);
    });
    sellForm.addEventListener("submit", e => {
      e.preventDefault();
      var _user = (typeof getNaraUser === "function") ? getNaraUser() : null;
      if (!_user) {
        const a0 = document.getElementById("sell-alert");
        a0.className = "alert err"; a0.innerHTML = 'Anda harus masuk dengan Google dulu. <a href="login?next=jual" style="text-decoration:underline">Masuk dengan Google</a>';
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
      const item = {
        id: "user-" + Date.now(),
        nama,
        kategori: catSel.value,
        harga,
        hargaCoret: 0,
        rating: 5.0,
        terjual: 0,
        teknologi: document.getElementById("sell-teknologi").value.split(",").map(s => s.trim()).filter(Boolean),
        deskripsi: document.getElementById("sell-deskripsi").value.trim() || "Website siap pakai, dijual oleh penjual terverifikasi Nara Store.",
        fitur: ["Source code lengkap", "Panduan instalasi", "Dukungan penjual"],
        badge: "Baru",
        warna: "#4f46e5",
        demo: document.getElementById("sell-demo").value.trim(),
        penjual: _user ? _user.name : "",
        penjualEmail: _user ? _user.email : ""
      };
      let tambahan = [];
      try { tambahan = JSON.parse(localStorage.getItem("nara_custom_listings") || "[]"); } catch (err) {}
      tambahan.unshift(item);
      localStorage.setItem("nara_custom_listings", JSON.stringify(tambahan));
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
    function renderCart() {
      const cart = getCart();
      const itemsEl = document.getElementById("cart-items");
      const summaryEl = document.getElementById("cart-summary");
      if (!cart.length) {
        itemsEl.innerHTML = `<div class="empty"><b>Keranjang masih kosong</b>Jelajahi katalog dan temukan website impian Anda.<br><a class="btn btn-primary" href="katalog" style="margin-top:16px">Lihat Katalog</a></div>`;
        summaryEl.innerHTML = "";
        return;
      }
      itemsEl.innerHTML = cart.map(i => {
        const l = getListingById(i.id);
        if (!l) return "";
        return `<div class="cart-item">
          <div class="cart-thumb" style="background:linear-gradient(135deg, ${l.warna || "#4f46e5"}, #7c3aed)">${esc(initials(l.nama))}</div>
          <div class="grow"><h3><a href="detail?id=${esc(l.id)}">${esc(l.nama)}</a></h3><p class="muted">${esc(l.kategori)} &middot; ${fmtIDR(l.harga)}</p></div>
          <div class="qty"><button data-dec="${esc(l.id)}" aria-label="Kurangi">&minus;</button><b>${i.qty}</b><button data-inc="${esc(l.id)}" aria-label="Tambah">+</button></div>
          <b>${fmtIDR(l.harga * i.qty)}</b>
          <button class="remove-btn" data-del="${esc(l.id)}">Hapus</button>
        </div>`;
      }).join("");
      const subtotal = cartTotal();
      const fee = Math.round(subtotal * 0.02);
      summaryEl.innerHTML = `
        <h3 style="margin-bottom:10px">Ringkasan Belanja</h3>
        <div class="summary-row"><span>Subtotal</span><span>${fmtIDR(subtotal)}</span></div>
        <div class="summary-row"><span>Biaya layanan (2%)</span><span>${fmtIDR(fee)}</span></div>
        <div class="summary-row total"><span>Total</span><span>${fmtIDR(subtotal + fee)}</span></div>
        <a class="btn btn-primary btn-block" href="checkout" style="margin-top:16px">Lanjut ke Checkout</a>
        <a class="btn btn-outline btn-block" href="katalog" style="margin-top:10px">Lanjut Belanja</a>`;
      itemsEl.querySelectorAll("[data-inc]").forEach(b => b.addEventListener("click", () => { const it = getCart().find(x => x.id === b.dataset.inc); setQty(b.dataset.inc, (it ? it.qty : 0) + 1); renderCart(); }));
      itemsEl.querySelectorAll("[data-dec]").forEach(b => b.addEventListener("click", () => { const it = getCart().find(x => x.id === b.dataset.dec); setQty(b.dataset.dec, (it ? it.qty : 1) - 1); renderCart(); }));
      itemsEl.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => { removeFromCart(b.dataset.del); renderCart(); toast("Item dihapus dari keranjang"); }));
    }
    renderCart();
  }

  // Checkout
  const checkoutForm = document.getElementById("checkout-form");
  if (checkoutForm) {
    const cart = getCart();
    const summaryEl = document.getElementById("checkout-summary");
    const emptyEl = document.getElementById("checkout-empty");
    if (!cart.length) {
      checkoutForm.style.display = "none";
      summaryEl.innerHTML = "";
      emptyEl.style.display = "block";
    } else {
      const subtotal = cartTotal();
      const fee = Math.round(subtotal * 0.02);
      const rows = cart.map(i => {
        const l = getListingById(i.id);
        return l ? `<div class="summary-row"><span>${esc(l.nama)} &times; ${i.qty}</span><span>${fmtIDR(l.harga * i.qty)}</span></div>` : "";
      }).join("");
      summaryEl.innerHTML = `<h3 style="margin-bottom:10px">Ringkasan Order</h3>${rows}
        <div class="summary-row"><span>Biaya layanan (2%)</span><span>${fmtIDR(fee)}</span></div>
        <div class="summary-row total"><span>Total Bayar</span><span>${fmtIDR(subtotal + fee)}</span></div>`;
      var _u = (typeof getNaraUser === "function") ? getNaraUser() : null;
      if (_u) {
        if (document.getElementById("co-nama") && !document.getElementById("co-nama").value) { document.getElementById("co-nama").value = _u.name || ""; }
        if (document.getElementById("co-email") && !document.getElementById("co-email").value) { document.getElementById("co-email").value = _u.email || ""; }
      }
      checkoutForm.addEventListener("submit", e => {
        e.preventDefault();
        const nama = document.getElementById("co-nama").value.trim();
        const email = document.getElementById("co-email").value.trim();
        const metode = (document.querySelector('input[name="metode"]:checked') || {}).value || "QRIS";
        const orderNo = "NS-" + new Date().getFullYear() + "-" + String(Math.floor(100000 + Math.random() * 900000));
        document.getElementById("order-no").textContent = orderNo;
        document.getElementById("order-total").textContent = fmtIDR(subtotal + fee);
        document.getElementById("order-metode").textContent = metode;
        document.getElementById("order-nama").textContent = nama;
        document.getElementById("order-email").textContent = email;
        try {
          var _orders = JSON.parse(localStorage.getItem("nara_orders") || "[]");
          _orders.unshift({ no: orderNo, tanggal: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }), total: subtotal + fee, metode: metode, nama: nama, email: email, status: "Pesanan dibuat \u2014 menunggu pembayaran", items: cart.map(function (i) { var _l = getListingById(i.id); return _l ? { nama: _l.nama, qty: i.qty, harga: _l.harga } : null; }).filter(Boolean) });
          localStorage.setItem("nara_orders", JSON.stringify(_orders));
        } catch (err) {}
        document.getElementById("checkout-main").style.display = "none";
        document.getElementById("order-success").style.display = "block";
        saveCart([]);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }
});
