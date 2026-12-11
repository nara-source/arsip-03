// Nara Store — Upload gambar produk dan penyimpanan data.
//
// Upload memakai XMLHttpRequest, jadi event upload.onprogress memberi
// persen nyata dari byte yang benar-benar terkirim. Tombol "Pasang
// Listing" DINONAKTIFKAN selama upload masih berjalan — submit tidak
// boleh mendahului upload, karena itulah yang selama ini membuat
// upload gambar gagal.

var NARA_UPLOAD_MAX_FILES = 5;
var NARA_UPLOAD_MAX_BYTES = 5 * 1024 * 1024; // 5 MB per gambar
var NARA_UPLOAD_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
var NARA_UPLOAD_ALLOWED_EXT = ["jpg", "jpeg", "png", "webp"];

// Daftar gambar yang dipilih di form jual.
// Tiap entri: { id, file, name, size, type, preview (thumbnail),
//   status: "pending"|"uploading"|"done"|"failed",
//   percent: 0-100, url: "", local: true|false, error: "" }
var NARA_SELL_IMAGES = [];
var NARA_UPLOAD_STATE = { uploading: false, current: null, totalBytes: 0, doneBytes: 0, xhr: null, reader: null };

function forgeConfigured() {
  return typeof FORGE_URL === "string" && FORGE_URL.replace(/\/$/, "") !== ""
    && typeof FORGE_ANON_KEY === "string" && FORGE_ANON_KEY.trim() !== ""
    && typeof FORGE_STORE === "string" && FORGE_STORE.trim() !== "";
}
function forgeApiHost() {
  return String(typeof FORGE_URL !== "undefined" ? FORGE_URL : "").replace(/\/$/, "");
}
function forgeStoreName() {
  return String(typeof FORGE_STORE !== "undefined" ? FORGE_STORE : "product_images").trim() || "product_images";
}
function forgeAnonKey() {
  return String(typeof FORGE_ANON_KEY !== "undefined" ? FORGE_ANON_KEY : "").trim();
}
// ---------- API server (pola yang benar, terverifikasi) ----------
// Base REST: <FORGE_URL>/api/v1/nara-store
// Auth: dua header sekaligus dengan anon key yang sama — apikey dan
// Authorization Bearer. Operasi per baris HARUS pakai filter query
// (?id=eq.<uuid>), BUKAN path /<id> (itu selalu 404).
// Respons dibungkus {"data": [...], "count": N} — bukan array langsung.
function forgeApiBase() {
  return forgeApiHost() + "/api/v1/nara-store";
}
function forgeTablesUrl(table) {
  return forgeApiBase() + "/tables/" + table;
}
function forgeApiHeaders(json) {
  var h = {
    "apikey": forgeAnonKey(),
    "Authorization": "Bearer " + forgeAnonKey()
  };
  if (json) { h["Content-Type"] = "application/json"; }
  return h;
}
// Ambil array baris dari respons API: {"data":[...]} atau array
// langsung, atau satu objek. Selain itu kembalikan array kosong.
function forgeExtractRows(data) {
  if (Array.isArray(data)) { return data; }
  if (data && Array.isArray(data.data)) { return data.data; }
  if (data && data.data && typeof data.data === "object") { return [data.data]; }
  if (data && typeof data === "object") { return [data]; }
  return [];
}
function forgeExtractRow(data) {
  var rows = forgeExtractRows(data);
  return rows.length ? rows[0] : null;
}
function forgeSortByCreatedDesc(rows) {
  return rows.slice().sort(function (a, b) {
    return String(b.created_at || "").localeCompare(String(a.created_at || ""));
  });
}
function forgePublicUrl(path) {
  return forgeApiHost() + "/s3/v1/nara-store/" + forgeStoreName() + "/" + path;
}
function naraUploadFileLabel(file) {
  return file.name + " (" + naraUploadFormatSize(file.size) + ")";
}
function naraUploadFormatSize(bytes) {
  if (!bytes && bytes !== 0) { return ""; }
  if (bytes < 1024) { return bytes + " B"; }
  if (bytes < 1024 * 1024) { return (bytes / 1024).toFixed(0) + " KB"; }
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}
function naraUploadIsImage(file) {
  var type = String(file.type || "").toLowerCase();
  if (NARA_UPLOAD_ALLOWED_TYPES.indexOf(type) !== -1) { return true; }
  var ext = String(file.name || "").split(".").pop().toLowerCase();
  return NARA_UPLOAD_ALLOWED_EXT.indexOf(ext) !== -1;
}
function naraUploadSafeName(name) {
  return String(name || "gambar").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-").slice(-80) || "gambar";
}

// ---------- Upload satu file (XHR, progress nyata) ----------
// Upload: PUT ke /s3/v1/nara-store/product_images/<nama-file> dengan
// header apikey. CATATAN: cara ini belum terverifikasi berhasil dari
// browser — kalau gagal, file ditandai "failed" di form dan penjual
// bisa mengulang upload file itu; listing TIDAK disimpan diam-diam
// tanpa gambar (lihat penjaga di submit form jual, app.js).
function forgeUploadImage(file, onProgress) {
  return new Promise(function (resolve, reject) {
    var path = "listings/" + Date.now() + "-" + Math.floor(Math.random() * 1000000) + "-" + naraUploadSafeName(file.name);
    var xhr = new XMLHttpRequest();
    NARA_UPLOAD_STATE.xhr = xhr;
    xhr.open("PUT", forgeApiHost() + "/s3/v1/nara-store/" + forgeStoreName() + "/" + path, true);
    xhr.setRequestHeader("apikey", forgeAnonKey());
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.upload.onprogress = function (e) {
      if (e.lengthComputable) { onProgress(Math.round((e.loaded / e.total) * 100), e.loaded, e.total); }
    };
    xhr.onload = function () {
      NARA_UPLOAD_STATE.xhr = null;
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress(100, file.size, file.size);
        resolve(forgePublicUrl(path));
      } else {
        reject(new Error("Gambar gagal diunggah, coba lagi."));
      }
    };
    xhr.onerror = function () {
      NARA_UPLOAD_STATE.xhr = null;
      reject(new Error("Gambar gagal diunggah, coba lagi."));
    };
    xhr.onabort = function () {
      NARA_UPLOAD_STATE.xhr = null;
      reject(new Error("Upload dibatalkan."));
    };
    xhr.send(file);
  });
}

// ---------- Baca file (mode tanpa konfigurasi server): progress baca nyata ----------
function naraReadFileLocal(file, onProgress) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    NARA_UPLOAD_STATE.reader = reader;
    reader.onprogress = function (e) {
      if (e.lengthComputable) { onProgress(Math.round((e.loaded / e.total) * 100), e.loaded, e.total); }
    };
    reader.onload = function () {
      NARA_UPLOAD_STATE.reader = null;
      onProgress(100, file.size, file.size);
      resolve(String(reader.result || ""));
    };
    reader.onerror = function () {
      NARA_UPLOAD_STATE.reader = null;
      reject(new Error("File tidak bisa dibaca."));
    };
    reader.onabort = function () {
      NARA_UPLOAD_STATE.reader = null;
      reject(new Error("Pembacaan file dibatalkan."));
    };
    reader.readAsDataURL(file);
  });
}

// ---------- Simpan listing (tabel listings) ----------
// POST /api/v1/nara-store/tables/listings menghasilkan 201 dan mengembalikan baris
// baru. Field yang dikirim hanya yang ada kolomnya di tabel (tanpa
// hargaCoret/badge). data dikembalikan sebagai array supaya pemanggil
// (app.js) bisa membaca data[0].id seperti sebelumnya.
function forgeSaveListing(item) {
  if (!forgeConfigured()) { return Promise.resolve({ saved: false, reason: "forge-not-configured" }); }
  var row = {
    nama: item.nama,
    kategori: item.kategori,
    harga: item.harga,
    deskripsi: item.deskripsi,
    teknologi: item.teknologi || [],
    demo_link: item.demo || "",
    link_tambahan: item.linkTambahan || "",
    gambar: item.gambar || [],
    penjual: item.penjual || "",
    penjual_email: item.penjualEmail || ""
  };
  return fetch(forgeTablesUrl("listings"), {
    method: "POST",
    headers: forgeApiHeaders(true),
    body: JSON.stringify(row)
  }).then(function (res) {
    if (!res.ok) { throw new Error("Gagal menyimpan."); }
    return res.json().then(function (data) { return { saved: true, data: forgeExtractRows(data) }; });
  }).catch(function (err) {
    return { saved: false, reason: "forge-error", error: String(err && err.message ? err.message : err) };
  });
}

// ---------- Baca listing (tabel listings) ----------
// Dipakai katalog publik, beranda, detail, dan Jualan Saya supaya
// listing yang dimasukkan lewat form Jual tampil di perangkat mana
// pun, bukan hanya di perangkat tempat listing dibuat. Gagal dibaca =
// kembalikan array kosong, pemanggil memakai listing lokal saja.
// Respons {"data":[...],"count":N} diurutkan terbaru dulu di kode.
function forgeGetListings(limit) {
  if (!forgeConfigured()) { return Promise.resolve([]); }
  var n = limit || 100;
  return fetch(forgeTablesUrl("listings"), {
    headers: forgeApiHeaders(false)
  }).then(function (res) {
    if (!res.ok) { throw new Error("Gagal memuat."); }
    return res.json();
  }).then(function (data) {
    return forgeSortByCreatedDesc(forgeExtractRows(data)).slice(0, n);
  }).catch(function () { return []; });
}

// ---------- Hapus listing (tabel listings) ----------
// Dipakai Jualan Saya saat penjual menghapus listingnya. Hapus lewat
// filter ?id=eq.<uuid> — path /<id> selalu 404 di API ini.
// Mengembalikan true kalau server menerima penghapusan.
function forgeDeleteListing(id) {
  if (!forgeConfigured()) { return Promise.resolve(false); }
  return fetch(forgeTablesUrl("listings") + "?id=eq." + encodeURIComponent(String(id || "")), {
    method: "DELETE",
    headers: forgeApiHeaders(false)
  }).then(function (res) {
    return res.ok;
  }).catch(function () { return false; });
}

// ---------- Baca pesanan (tabel orders) ----------
// Dipakai halaman Pesanan Saya (pembeli) dan Pesanan Masuk (penjual)
// supaya status pesanan terbaca di perangkat mana pun, bukan hanya di
// perangkat tempat pesanan dibuat. Gagal dibaca = kembalikan null,
// pemanggil memakai data yang tersimpan di akun sebagai cadangan.
function forgeGetOrders(limit) {
  if (!forgeConfigured()) { return Promise.resolve(null); }
  var n = limit || 100;
  return fetch(forgeTablesUrl("orders"), {
    headers: forgeApiHeaders(false)
  }).then(function (res) {
    if (!res.ok) { throw new Error("Gagal memuat."); }
    return res.json();
  }).then(function (data) {
    return forgeSortByCreatedDesc(forgeExtractRows(data)).slice(0, n);
  }).catch(function () { return null; });
}

// ---------- Ubah status pesanan (tabel orders) ----------
// PATCH /tables/orders?id=eq.<uuid> (atau ?no=eq.<nomor> kalau yang
// diberikan nomor pesanan, misal pesanan yang belum punya id server).
// Mengembalikan true kalau server menerima perubahan.
function forgeUpdateOrderStatus(idOrNo, status) {
  if (!forgeConfigured()) { return Promise.resolve(false); }
  var key = String(idOrNo || "");
  var isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key);
  var filter = isUuid ? "id=eq." : "no=eq.";
  return fetch(forgeTablesUrl("orders") + "?" + filter + encodeURIComponent(key), {
    method: "PATCH",
    headers: forgeApiHeaders(true),
    body: JSON.stringify({ status: status })
  }).then(function (res) {
    return res.ok;
  }).catch(function () { return false; });
}

// ---------- Simpan pesanan (tabel orders) ----------
// Pesanan disimpan dengan email dan nama pembeli dari akun yang login.
// Kalau penyimpanan gagal, pesanan tetap tersimpan di akun dan checkout
// TIDAK diblokir — fungsi ini mengembalikan { saved: false } tanpa
// melempar error.
function forgeSaveOrder(order) {
  if (!forgeConfigured()) { return Promise.resolve({ saved: false, reason: "forge-not-configured" }); }
  var row = {
    no: order.no,
    pembeli_nama: order.pembeli_nama || order.nama || "",
    pembeli_email: order.pembeli_email || order.email || "",
    items: order.items || [],
    total: order.total,
    status: order.status || "",
    tanggal: order.tanggal || "",
    wa: order.wa || "",
    kota: order.kota || ""
  };
  return fetch(forgeTablesUrl("orders"), {
    method: "POST",
    headers: forgeApiHeaders(true),
    body: JSON.stringify(row)
  }).then(function (res) {
    if (!res.ok) { throw new Error("Gagal menyimpan."); }
    return res.json().then(function (data) { return { saved: true, data: forgeExtractRows(data) }; });
  }).catch(function (err) {
    return { saved: false, reason: "forge-error", error: String(err && err.message ? err.message : err) };
  });
}

// ---------- Simpan status pendaftaran penjual (tabel sellers) ----------
// Dipanggil saat penjual menandai sudah transfer (status "pending").
// Status diubah menjadi "disetujui" beserta berlaku_sampai
// (1 tahun dari tanggal pendaftaran aktif) lewat baris yang sama.
// Perubahan itu dibaca kembali lewat forgeGetSeller saat halaman Jual
// dibuka. Tidak memblokir kalau penyimpanan gagal.
// Upsert berdasarkan email: cari dulu barisnya (semua baris diambil
// lalu dicocokkan di kode, supaya tidak bergantung pada dukungan
// filter query); kalau ada, PATCH ?id=eq.<uuid>, kalau belum ada, POST.
function forgeSaveSeller(email, rec) {
  if (!forgeConfigured()) { return Promise.resolve({ saved: false, reason: "forge-not-configured" }); }
  var row = {
    email: String(email || "").toLowerCase(),
    kode_unik: rec.kode || "",
    status: rec.status || "belum_bayar",
    tanggal_bayar: rec.tanggalBayar || null,
    berlaku_sampai: rec.berlakuSampai || null
  };
  // Nama toko hanya dikirim kalau ada isinya — kalau tidak ada,
  // kolomnya dibiarkan apa adanya di server.
  var withNama = !!(rec.namaToko && String(rec.namaToko).trim());
  if (withNama) { row.nama_toko = String(rec.namaToko).trim(); }
  function write(payload, existingId) {
    if (existingId) {
      return fetch(forgeTablesUrl("sellers") + "?id=eq." + encodeURIComponent(String(existingId)), {
        method: "PATCH",
        headers: forgeApiHeaders(true),
        body: JSON.stringify(payload)
      });
    }
    return fetch(forgeTablesUrl("sellers"), {
      method: "POST",
      headers: forgeApiHeaders(true),
      body: JSON.stringify(payload)
    });
  }
  function attempt(payload) {
    return forgeGetSeller(row.email).then(function (existing) {
      var existingId = existing && existing.id ? existing.id : null;
      return write(payload, existingId);
    }).then(function (res) {
      if (!res.ok) { throw new Error("Gagal menyimpan."); }
      return res.json().then(function (data) { return { saved: true, data: forgeExtractRows(data) }; });
    });
  }
  return attempt(row).catch(function (err) {
    // Kalau gagal dan tadi menyertakan nama_toko (misal kolomnya belum
    // ada di database), coba sekali lagi tanpa nama_toko supaya
    // penyimpanan status pendaftaran tidak ikut gagal.
    if (withNama) {
      var retryRow = {
        email: row.email,
        kode_unik: row.kode_unik,
        status: row.status,
        tanggal_bayar: row.tanggal_bayar,
        berlaku_sampai: row.berlaku_sampai
      };
      return attempt(retryRow).catch(function (err2) {
        return { saved: false, reason: "forge-error", error: String(err2 && err2.message ? err2.message : err2) };
      });
    }
    return { saved: false, reason: "forge-error", error: String(err && err.message ? err.message : err) };
  });
}
function forgeGetSeller(email) {
  if (!forgeConfigured()) { return Promise.resolve(null); }
  var me = String(email || "").toLowerCase();
  return fetch(forgeTablesUrl("sellers"), {
    headers: forgeApiHeaders(false)
  }).then(function (res) {
    if (!res.ok) { throw new Error("Gagal memuat."); }
    return res.json();
  }).then(function (data) {
    var rows = forgeExtractRows(data);
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i].email || "").toLowerCase() === me) { return rows[i]; }
    }
    return null;
  }).catch(function () { return null; });
}

// ---------- UI upload di form jual ----------
function naraUploadStatusEl() { return document.getElementById("sell-upload-status"); }
function naraUploadTotalEl() { return document.getElementById("sell-upload-total"); }
function naraUploadPreviewsEl() { return document.getElementById("sell-image-previews"); }

function updateSellSubmitState() {
  var submit = document.getElementById("sell-submit");
  if (!submit) { return; }
  var user = (typeof getNaraUser === "function") ? getNaraUser() : null;
  if (!user) {
    submit.disabled = true;
    submit.title = "Masuk dengan Google dulu untuk memasang listing.";
    return;
  }
  // Menjual hanya untuk akun yang pendaftarannya sudah disetujui.
  if (typeof getSellerStatus === "function") {
    var st = getSellerStatus(user.email);
    if (st.status !== "disetujui") {
      submit.disabled = true;
      submit.title = "Selesaikan pendaftaran penjual dulu untuk memasang listing.";
      return;
    }
  }
  if (NARA_UPLOAD_STATE.uploading) {
    submit.disabled = true;
    submit.title = "Menunggu upload gambar selesai…";
    return;
  }
  submit.disabled = false;
  submit.title = "";
}

function renderSellUploadUI() {
  var previews = naraUploadPreviewsEl();
  var status = naraUploadStatusEl();
  var total = naraUploadTotalEl();
  if (previews) {
    previews.innerHTML = NARA_SELL_IMAGES.map(function (img) {
      var statusText = img.status === "done"
        ? "Selesai"
        : img.status === "failed"
          ? ("Gagal: " + (img.error || "coba lagi"))
          : img.status === "uploading"
            ? ("Mengunggah… " + img.percent + "%")
            : "Menunggu giliran…";
      return '<div class="upload-item" data-img-id="' + img.id + '">'
        + (img.preview ? '<img class="upload-thumb" src="' + img.preview + '" alt="Preview ' + img.name.replace(/"/g, "") + '">' : '<div class="upload-thumb upload-thumb-empty">Gambar</div>')
        + '<div class="upload-item-info"><b>' + img.name.replace(/[<>&"]/g, "") + '</b><span>' + naraUploadFormatSize(img.size) + '</span>'
        + '<div class="upload-progress"><div class="upload-progress-bar" style="width:' + img.percent + '%"></div></div>'
        + '<span class="upload-item-status">' + statusText + '</span></div>'
        + '<button type="button" class="upload-remove" data-remove-img="' + img.id + '" aria-label="Hapus gambar ' + img.name.replace(/"/g, "") + '">Hapus</button>'
        + '</div>';
    }).join("");
    previews.querySelectorAll("[data-remove-img]").forEach(function (btn) {
      btn.addEventListener("click", function () { removeSellImage(btn.getAttribute("data-remove-img")); });
    });
  }
  if (total) {
    if (NARA_UPLOAD_STATE.uploading) {
      var doneCount = NARA_SELL_IMAGES.filter(function (i) { return i.status === "done"; }).length;
      var totalPct = NARA_UPLOAD_STATE.totalBytes > 0
        ? Math.round((NARA_UPLOAD_STATE.doneBytes / NARA_UPLOAD_STATE.totalBytes) * 100) : 0;
      total.style.display = "block";
      total.innerHTML = '<div class="upload-total-label">Mengunggah gambar ' + (doneCount + 1) + ' dari ' + NARA_SELL_IMAGES.length + '… ' + totalPct + '%</div>'
        + '<div class="upload-progress upload-progress-total"><div class="upload-progress-bar" style="width:' + totalPct + '%"></div></div>'
        + '<div class="upload-total-note">Tombol "Pasang Listing" nonaktif sampai semua gambar selesai diunggah.</div>';
    } else if (NARA_SELL_IMAGES.length) {
      var okCount = NARA_SELL_IMAGES.filter(function (i) { return i.status === "done"; }).length;
      total.style.display = "block";
      total.innerHTML = '<div class="upload-total-label">' + okCount + ' dari ' + NARA_SELL_IMAGES.length + ' gambar siap</div>';
    } else {
      total.style.display = "none";
      total.innerHTML = "";
    }
  }
  if (status) {
    if (NARA_UPLOAD_STATE.uploading) {
      status.style.display = "block";
      status.className = "alert upload-status";
      status.textContent = "Menunggu upload selesai… Jangan kirim form dulu sampai semua gambar 100%.";
    } else {
      status.style.display = "none";
      status.textContent = "";
    }
  }
  updateSellSubmitState();
}

function removeSellImage(id) {
  var idx = -1;
  for (var i = 0; i < NARA_SELL_IMAGES.length; i++) { if (NARA_SELL_IMAGES[i].id === id) { idx = i; break; } }
  if (idx === -1) { return; }
  var wasCurrent = NARA_UPLOAD_STATE.current && NARA_UPLOAD_STATE.current.id === id;
  if (wasCurrent) {
    if (NARA_UPLOAD_STATE.xhr) { try { NARA_UPLOAD_STATE.xhr.abort(); } catch (e) {} }
    if (NARA_UPLOAD_STATE.reader) { try { NARA_UPLOAD_STATE.reader.abort(); } catch (e) {} }
  }
  NARA_SELL_IMAGES.splice(idx, 1);
  renderSellUploadUI();
}

function startSellUploads() {
  if (NARA_UPLOAD_STATE.uploading) { return; }
  var pending = NARA_SELL_IMAGES.filter(function (i) { return i.status === "pending" || i.status === "failed"; });
  if (!pending.length) { renderSellUploadUI(); return; }
  NARA_UPLOAD_STATE.uploading = true;
  NARA_UPLOAD_STATE.totalBytes = NARA_SELL_IMAGES.reduce(function (s, i) { return s + (i.size || 0); }, 0);
  NARA_UPLOAD_STATE.doneBytes = NARA_SELL_IMAGES.filter(function (i) { return i.status === "done"; })
    .reduce(function (s, i) { return s + (i.size || 0); }, 0);
  renderSellUploadUI();
  var queue = pending.slice();
  function next() {
    var img = queue.shift();
    if (!img) {
      NARA_UPLOAD_STATE.uploading = false;
      NARA_UPLOAD_STATE.current = null;
      renderSellUploadUI();
      return;
    }
    NARA_UPLOAD_STATE.current = img;
    img.status = "uploading";
    img.percent = 0;
    renderSellUploadUI();
    var useForge = forgeConfigured();
    var job = useForge
      ? forgeUploadImage(img.file, function (pct, loaded) {
          img.percent = pct;
          NARA_UPLOAD_STATE.doneBytes = NARA_SELL_IMAGES.filter(function (x) { return x.status === "done"; })
            .reduce(function (s, x) { return s + (x.size || 0); }, 0) + loaded;
          renderSellUploadUI();
        })
      : naraReadFileLocal(img.file, function (pct, loaded) {
          img.percent = pct;
          NARA_UPLOAD_STATE.doneBytes = NARA_SELL_IMAGES.filter(function (x) { return x.status === "done"; })
            .reduce(function (s, x) { return s + (x.size || 0); }, 0) + loaded;
          renderSellUploadUI();
        });
    job.then(function (url) {
      img.status = "done";
      img.percent = 100;
      img.url = url;
      img.local = !useForge;
      img.error = "";
      NARA_UPLOAD_STATE.doneBytes = NARA_SELL_IMAGES.filter(function (x) { return x.status === "done"; })
        .reduce(function (s, x) { return s + (x.size || 0); }, 0);
      renderSellUploadUI();
      next();
    }).catch(function (err) {
      img.status = "failed";
      img.percent = 0;
      img.error = String(err && err.message ? err.message : err);
      renderSellUploadUI();
      next();
    });
  }
  next();
}

function handleSellImageSelect(input) {
  var files = Array.prototype.slice.call(input.files || []);
  var alertEl = document.getElementById("sell-alert");
  function showErr(msg) {
    if (alertEl) { alertEl.className = "alert err"; alertEl.textContent = msg; }
  }
  var added = 0;
  files.forEach(function (file) {
    if (NARA_SELL_IMAGES.length >= NARA_UPLOAD_MAX_FILES) {
      showErr("Maksimal " + NARA_UPLOAD_MAX_FILES + " gambar per listing. Gambar selebihnya tidak ditambahkan.");
      return;
    }
    if (!naraUploadIsImage(file)) {
      showErr("File \"" + file.name + "\" bukan gambar. Format yang diterima: JPG, PNG, WebP.");
      return;
    }
    if (file.size > NARA_UPLOAD_MAX_BYTES) {
      showErr("File \"" + file.name + "\" melebihi 5 MB. Pilih gambar yang lebih kecil.");
      return;
    }
    var entry = {
      id: "img-" + Date.now() + "-" + Math.floor(Math.random() * 1000000),
      file: file, name: file.name, size: file.size, type: file.type,
      preview: "", status: "pending", percent: 0, url: "", local: false, error: ""
    };
    NARA_SELL_IMAGES.push(entry);
    added++;
    var reader = new FileReader();
    reader.onload = function () { entry.preview = String(reader.result || ""); renderSellUploadUI(); };
    reader.readAsDataURL(file);
  });
  input.value = "";
  renderSellUploadUI();
  if (added) { startSellUploads(); }
}

function initSellUpload() {
  var input = document.getElementById("sell-images");
  if (!input) { return; }
  renderSellUploadUI();
  input.addEventListener("change", function () { handleSellImageSelect(input); });
  updateSellSubmitState();
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", function () {
    initSellUpload();
    document.addEventListener("nara-auth-changed", function () { updateSellSubmitState(); });
  });
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { forgeConfigured: forgeConfigured, forgeGetListings: forgeGetListings, forgeSaveListing: forgeSaveListing, forgeDeleteListing: forgeDeleteListing, forgeGetSeller: forgeGetSeller, forgeSaveSeller: forgeSaveSeller, forgeGetOrders: forgeGetOrders, forgeSaveOrder: forgeSaveOrder, forgeUpdateOrderStatus: forgeUpdateOrderStatus, naraUploadIsImage: naraUploadIsImage, NARA_UPLOAD_MAX_FILES: NARA_UPLOAD_MAX_FILES, NARA_UPLOAD_MAX_BYTES: NARA_UPLOAD_MAX_BYTES };
}
