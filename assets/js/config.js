// Nara Store — Konfigurasi Login Google (Google Identity Services)
// ============================================================================
// CARA MENGISI GOOGLE_CLIENT_ID:
// 1. Buka Google Cloud Console: https://console.cloud.google.com/
// 2. Buat project baru (misal "Nara Store").
// 3. Menu "APIs & Services > OAuth consent screen": pilih User Type "External",
//    isi nama aplikasi "Nara Store", user support email, dan developer contact
//    email support@sbmedia.my.id, lalu simpan.
// 4. Menu "APIs & Services > Credentials > Create Credentials > OAuth client ID":
//    Application type "Web application", nama "Nara Store Web".
// 5. Di "Authorized JavaScript origins" tambahkan:
//      https://narastore.sbmedia.my.id
//      http://localhost:8000
//    (Authorized redirect URIs tidak wajib untuk Google Identity Services.)
// 6. Salin Client ID yang berbentuk <angka>-<huruf>.apps.googleusercontent.com
//    dan tempel di bawah ini menggantikan string kosong.
// 7. Push perubahan ke GitHub, lalu uji tombol Google di
//    https://narastore.sbmedia.my.id/login
//
// PENTING: Tanpa Client ID yang valid, tombol "Sign in with Google" TIDAK
// akan berfungsi. Situs ini sengaja TIDAK pura-pura login berhasil tanpa
// Google — halaman login akan menampilkan pesan jujur bahwa login Google
// belum dikonfigurasi. Belanja TIDAK butuh login: pengunjung bisa
// lihat-lihat, masuk keranjang, dan checkout sebagai tamu tanpa akun.
// Login Google HANYA wajib untuk MENJUAL (form Jual Website).
//
// ---------- Forgebase (pengganti Supabase) ----------
// FORGE_URL: alamat API Forgebase project Nara Store.
// FORGE_ANON_KEY: anon public key project Forgebase (bukan Client Secret
// Google — jangan isi dengan secret apa pun selain anon key Forgebase).
// Cara mendapatkan: buka console Forgebase project Nara Store, salin
// anon public key yang tampil di Overview / Project Settings.
// FORGE_BUCKET: nama bucket Storage untuk gambar produk.
// PENTING: kalau FORGE_ANON_KEY masih kosong, upload gambar TIDAK
// pura-pura berhasil ke server. Gambar disimpan sebagai preview lokal
// sementara dan listing tersimpan lokal (lihat assets/js/forge.js).
var GOOGLE_CLIENT_ID = "557419590545-v0h10ml0pbjd22quaoptvpehhlmt8vf9.apps.googleusercontent.com";
var FORGE_URL = "https://forgebase.sbmedia.my.id";
var FORGE_ANON_KEY = "fba_5a8740c6ea3d1860e4c4030812705ad6e8e64a76717c2a6e";
var FORGE_BUCKET = "product_images";
