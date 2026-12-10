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
    && typeof FORGE_BUCKET === "string" && FORGE_BUCKET.trim() !== "";
}
function forgeBaseUrl() {
  return String(typeof FORGE_URL !== "undefined" ? FORGE_URL : "").replace(/\/$/, "");
}
function forgeBucketName() {
  return String(typeof FORGE_BUCKET !== "undefined" ? FORGE_BUCKET : "product_images").trim() || "product_images";
}
function forgeAnonKey() {
  return String(typeof FORGE_ANON_KEY !== "undefined" ? FORGE_ANON_KEY : "").trim();
}
function forgePublicUrl(path) {
  return forgeBaseUrl() + "/storage/v1/object/public/" + forgeBucketName() + "/" + path;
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
function forgeUploadImage(file, onProgress) {
  return new Promise(function (resolve, reject) {
    var path = "listings/" + Date.now() + "-" + Math.floor(Math.random() * 1000000) + "-" + naraUploadSafeName(file.name);
    var xhr = new XMLHttpRequest();
    NARA_UPLOAD_STATE.xhr = xhr;
    xhr.open("POST", forgeBaseUrl() + "/storage/v1/object/" + forgeBucketName() + "/" + path, true);
    xhr.setRequestHeader("apikey", forgeAnonKey());
    xhr.setRequestHeader("Authorization", "Bearer " + forgeAnonKey());
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.setRequestHeader("x-upsert", "true");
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
  return fetch(forgeBaseUrl() + "/rest/v1/listings", {
    method: "POST",
    headers: {
      "apikey": forgeAnonKey(),
      "Authorization": "Bearer " + forgeAnonKey(),
      "Content-Type": "application/json",
      "Prefer": "return=representation"
    },
    body: JSON.stringify(row)
  }).then(function (res) {
    if (!res.ok) { throw new Error("Gagal menyimpan."); }
    return res.json().then(function (data) { return { saved: true, data: data }; });
  }).catch(function (err) {
    return { saved: false, reason: "forge-error", error: String(err && err.message ? err.message : err) };
  });
}

// ---------- Baca pesanan (tabel orders) ----------
// Dipakai halaman Pesanan Saya (pembeli) dan Pesanan Masuk (penjual)
// supaya status pesanan terbaca di perangkat mana pun, bukan hanya di
// perangkat tempat pesanan dibuat. Gagal dibaca = kembalikan null,
// pemanggil memakai data yang tersimpan di akun sebagai cadangan.
function forgeGetOrders(limit) {
  if (!forgeConfigured()) { return Promise.resolve(null); }
  var n = limit || 100;
  return fetch(forgeBaseUrl() + "/rest/v1/orders?select=id,no,pembeli_nama,pembeli_email,items,total,status,tanggal,created_at&order=created_at.desc&limit=" + n, {
    headers: {
      "apikey": forgeAnonKey(),
      "Authorization": "Bearer " + forgeAnonKey()
    }
  }).then(function (res) {
    if (!res.ok) { throw new Error("Gagal memuat."); }
    return res.json();
  }).then(function (data) {
    return Array.isArray(data) ? data : null;
  }).catch(function () { return null; });
}

// ---------- Ubah status pesanan (tabel orders) ----------
// Mencocokkan berdasarkan nomor pesanan (kolom no unik per pesanan).
// Mengembalikan true kalau server menerima perubahan.
function forgeUpdateOrderStatus(no, status) {
  if (!forgeConfigured()) { return Promise.resolve(false); }
  return fetch(forgeBaseUrl() + "/rest/v1/orders?no=eq." + encodeURIComponent(String(no || "")), {
    method: "PATCH",
    headers: {
      "apikey": forgeAnonKey(),
      "Authorization": "Bearer " + forgeAnonKey(),
      "Content-Type": "application/json",
      "Prefer": "return=representation"
    },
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
  return fetch(forgeBaseUrl() + "/rest/v1/orders", {
    method: "POST",
    headers: {
      "apikey": forgeAnonKey(),
      "Authorization": "Bearer " + forgeAnonKey(),
      "Content-Type": "application/json",
      "Prefer": "return=representation"
    },
    body: JSON.stringify(row)
  }).then(function (res) {
    if (!res.ok) { throw new Error("Gagal menyimpan."); }
    return res.json().then(function (data) { return { saved: true, data: data }; });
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
  function post(payload) {
    return fetch(forgeBaseUrl() + "/rest/v1/sellers", {
      method: "POST",
      headers: {
        "apikey": forgeAnonKey(),
        "Authorization": "Bearer " + forgeAnonKey(),
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates,return=representation"
      },
      body: JSON.stringify(payload)
    });
  }
  return post(row).then(function (res) {
    if (res.ok) {
      return res.json().then(function (data) { return { saved: true, data: data }; });
    }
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
      return post(retryRow).then(function (res2) {
        if (!res2.ok) { throw new Error("Gagal menyimpan."); }
        return res2.json().then(function (data) { return { saved: true, data: data }; });
      });
    }
    throw new Error("Gagal menyimpan.");
  }).catch(function (err) {
    return { saved: false, reason: "forge-error", error: String(err && err.message ? err.message : err) };
  });
}
function forgeGetSeller(email) {
  if (!forgeConfigured()) { return Promise.resolve(null); }
  var q = encodeURIComponent(String(email || "").toLowerCase());
  function get(select) {
    return fetch(forgeBaseUrl() + "/rest/v1/sellers?email=eq." + q + "&select=" + select + "&order=created_at.desc&limit=1", {
      headers: {
        "apikey": forgeAnonKey(),
        "Authorization": "Bearer " + forgeAnonKey()
      }
    });
  }
  function parse(res) {
    if (!res.ok) { throw new Error("Gagal memuat."); }
    return res.json();
  }
  // Coba dulu dengan nama_toko; kalau kolomnya belum ada di database,
  // server menolak — coba lagi tanpa kolom itu supaya status penjual
  // tetap bisa dibaca.
  return get("email,kode_unik,status,tanggal_bayar,berlaku_sampai,nama_toko").then(parse).catch(function () {
    return get("email,kode_unik,status,tanggal_bayar,berlaku_sampai").then(parse);
  }).then(function (data) {
    if (Array.isArray(data) && data.length) { return data[0]; }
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
  module.exports = { forgeConfigured: forgeConfigured, naraUploadIsImage: naraUploadIsImage, NARA_UPLOAD_MAX_FILES: NARA_UPLOAD_MAX_FILES, NARA_UPLOAD_MAX_BYTES: NARA_UPLOAD_MAX_BYTES };
}
