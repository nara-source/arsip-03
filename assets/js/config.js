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
//    https://narastore.sbmedia.my.id/login.html
//
// PENTING: Tanpa Client ID yang valid, tombol "Sign in with Google" TIDAK
// akan berfungsi. Situs ini sengaja TIDAK pura-pura login berhasil tanpa
// Google — halaman login.html akan menampilkan pesan jujur bahwa login
// Google belum dikonfigurasi. Mode "Demo (tanpa Google)" hanya untuk tes
// tampilan dan selalu diberi label Demo.
var GOOGLE_CLIENT_ID = "557419590545-v0h10ml0pbjd22quaoptvpehhlmt8vf9.apps.googleusercontent.com";
