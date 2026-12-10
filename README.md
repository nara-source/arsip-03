# Nara Store — Marketplace Jual Beli Website

Marketplace website siap pakai berbahasa Indonesia (harga dalam Rupiah). Situs statis multi-halaman tanpa build step — bisa langsung di-host di GitHub Pages.

**URL produksi:** https://narastore.sbmedia.my.id
**Repositori GitHub:** https://github.com/nara-source/nara-store
**Email CS:** [support@sbmedia.my.id](mailto:support@sbmedia.my.id) — satu-satunya email CS di seluruh situs. Layanan pelanggan: Senin–Sabtu, 09.00–18.00 WIB; email dibalas maks. 1x24 jam.

## Fitur

- **Beranda** (`index.html`) — hero, pencarian, kategori, listing unggulan, cara kerja, testimoni
- **Katalog** (`katalog.html`) — semua listing dengan pencarian, filter kategori, filter harga, dan sorting (terlaris, rating, termurah, termahal)
- **Detail** (`detail.html?id=...`) — deskripsi, fitur, teknologi, harga, tombol Beli Sekarang & Tambah ke Keranjang
- **Jual Website** (`jual.html`) — wajib login Google + centang persetujuan Aturan Penjual; form pasang listing (nama, kategori, harga, deskripsi, teknologi, link demo bebas + link tambahan, upload gambar produk maks. 5 gambar @ 5 MB dengan progress nyata; tombol Pasang Listing nonaktif selama upload berjalan); listing tersimpan di Forgebase kalau sudah dikonfigurasi, kalau belum tersimpan lokal di `localStorage` dan langsung tampil di katalog
- **Keranjang** (`keranjang.html`) — tambah/hapus item (satu website cukup dibeli satu kali), ringkasan subtotal (tanpa biaya tambahan); item yang listingnya sudah dihapus atau sudah terjual otomatis dihapus dari keranjang
- **Checkout** (`checkout.html`) — WAJIB login Google (kalau belum login tampil gate login dan tombol Buat Pesanan nonaktif); nama dan email pembeli mengikuti akun Google yang login, plus nomor WhatsApp dan kota; tombol Buat Pesanan (tanpa pembayaran marketplace — pembayaran dan pengiriman file diatur langsung antara pembeli dan penjual), ringkasan order + nomor order unik (format `NS-2026-XXXXXX`); pesanan tersimpan ke riwayat pesanan dan ke tabel `orders` di Forgebase kalau sudah dikonfigurasi, dan penjual diberitahu lewat notifikasi
- **Login Google** (`login.html`) — Google Identity Services (lihat panduan Client ID di bawah)
- **Aturan Penjual** (`aturan-penjual.html`) — syarat jadi penjual, verifikasi, kewajiban, larangan, harga & pembayaran langsung ke penjual, pengiriman maks. 1x24 jam, garansi revisi minor 7 hari, refund & sengketa, sanksi, banding/lapor
- **Pesanan Saya** (`pesanan.html`) — WAJIB login Google; riwayat pesanan milik akun yang login (difilter berdasarkan email akun), lacak pesanan dengan pencarian nomor order, status pesanan (Menunggu pembayaran → Pembayaran diterima → File dikirim → Selesai, atau Dibatalkan); pembeli bisa membatalkan pesanan yang belum dibayar dan mengonfirmasi file sudah diterima; pesanan dibaca dari Forgebase dulu supaya statusnya terlihat di perangkat mana pun
- **Akun Saya** (`akun.html`) — profil, kode unik penjual, status pendaftaran penjual, Jualan Saya, dan **Pesanan Masuk**: pesanan dari pembeli untuk listing penjual, lengkap dengan kontak pembeli; penjual bisa mengonfirmasi pembayaran, mengirim file, menyelesaikan, atau membatalkan pesanan dari sini
- **Notifikasi** (`assets/js/pesanan.js`) — lonceng di header (di samping ikon keranjang) + menu Notifikasi di drawer, dengan badge jumlah belum dibaca; penjual diberitahu saat ada pesanan baru, pembeli diberitahu saat status pesanannya berubah; notifikasi tidak duplikat
- **Pusat Bantuan** (`bantuan.html`) — FAQ, Cara Membeli, Cara Menjual, penjelasan Bot CS, dan form Hubungi Kami
- **Tentang Kami** (`tentang.html`) — profil, keunggulan, dan statistik Nara Store
- **Syarat & Ketentuan** (`syarat-ketentuan.html`), **Kebijakan Privasi** (`kebijakan-privasi.html`), **Kebijakan Refund** (`kebijakan-refund.html`) — masing-masing halaman terpisah
- **Bot CS otomatis** — widget chat mengambang di pojok kanan bawah SEMUA halaman (`assets/js/cs-bot.js`, tanpa backend, pencocokan kata kunci). Menjawab seputar cara membeli/menjual, login Google, harga, pembayaran langsung ke penjual, pengiriman, garansi, aturan penjual, refund, lacak pesanan, katalog, dan keamanan akun. Ada tombol balasan cepat. Jika tidak tahu, bot jujur mengatakan tidak tahu dan mengarahkan ke email CS. Hal sangat mendesak (sudah bayar tapi file tidak diterima, akun diretas/dicuri, penipuan, malware) langsung diarahkan ke [support@sbmedia.my.id](mailto:support@sbmedia.my.id) dengan link mailto.
- **12 listing contoh** realistis (Rp 350.000 – Rp 4.900.000) dengan rating, jumlah terjual, teknologi, dan badge Terlaris / Baru / Promo

Setiap halaman adalah file `.html` terpisah dengan URL sendiri — bukan satu halaman yang ditumpuk. Semua halaman memakai header/nav dan footer yang sama, dengan link ke semua halaman di atas (tidak ada link mati `#`).

## Desain

Modern dan profesional, responsif untuk mobile. Warna utama indigo/violet dengan aksen amber, header sticky, kartu produk rapi. Semua logo dan ikon memakai **SVG inline / teks / CSS — nol emoji** di seluruh kode, termasuk favicon (`favicon.svg`) dan tombol Bot CS.

## Login Google (OAuth) — cara mendapatkan Client ID

Login memakai Google Identity Services (GIS). File `assets/js/config.js` berisi `GOOGLE_CLIENT_ID = ""` (kosong) dan `assets/js/auth.js` mengurus init GIS, decode JWT credential, dan menyimpan user (nama, email, foto) ke `localStorage` key `nara_user`. Status login tampil di header semua halaman: belum login → tombol "Masuk dengan Google"; sudah login → nama + avatar/inisial + tombol "Keluar".

**Tanpa Client ID yang valid, tombol Google tidak akan jalan.** Situs ini sengaja tidak pura-pura login berhasil tanpa Google: `login.html` menampilkan pesan jujur "Login Google belum dikonfigurasi". **Login wajib untuk membeli dan menjual.** Melihat-lihat katalog dan detail website tetap bisa tanpa login; keranjang juga bisa dilihat tanpa login. Setelah masuk, pengguna kembali ke halaman terakhir yang dilihatnya.

Langkah mendapatkan Client ID (yang harus dilakukan Karina / pemilik website):

1. Buka Google Cloud Console: https://console.cloud.google.com/ — buat project baru (misal "Nara Store").
2. Menu **APIs & Services → OAuth consent screen**: pilih User Type "External", isi nama aplikasi "Nara Store", user support email, dan developer contact email `support@sbmedia.my.id`, lalu simpan.
3. Menu **APIs & Services → Credentials → Create Credentials → OAuth client ID**: Application type "Web application", nama "Nara Store Web".
4. Di **Authorized JavaScript origins** tambahkan:
   - `https://narastore.sbmedia.my.id`
   - `http://localhost:8000` (untuk tes lokal)
5. Salin Client ID yang berbentuk `<angka>-<huruf>.apps.googleusercontent.com` dan tempel ke `assets/js/config.js` menggantikan string kosong.
6. Push perubahan ke GitHub, lalu uji tombol Google di `https://narastore.sbmedia.my.id/login`.


## Forgebase (pengganti Supabase) — upload gambar & simpan listing

- Konfigurasi ada di `assets/js/config.js`: `FORGE_URL = "https://forgebase.sbmedia.my.id"`, `FORGE_ANON_KEY = ""` (isi dengan anon public key project Nara Store dari console Forgebase), `FORGE_BUCKET = "product_images"`.
- Upload gambar memakai `assets/js/forge.js` dengan `XMLHttpRequest` + `upload.onprogress` (progress nyata 0–100% per file dan total). Tombol "Pasang Listing" dinonaktifkan selama upload masih berjalan, supaya submit tidak mendahului upload.
- Kalau `FORGE_ANON_KEY` masih kosong, situs JUJUR: gambar hanya disimpan sebagai preview lokal sementara dan listing tersimpan lokal di `localStorage` — tidak pura-pura ter-upload ke server. Begitu anon key diisi, upload ke Forgebase Storage (`POST /storage/v1/object/{bucket}/{path}`) dan simpan listing ke tabel `listings` (`POST /rest/v1/listings`) jalan tanpa ubah form.
- Link demo dan link tambahan di form jual bertipe teks bebas — link apa pun diterima, tidak diblokir dan tidak difilter domainnya. Di halaman detail, link tampil sebagai tombol "Lihat Demo" / "Link Tambahan" (target `_blank`).

## Struktur File

```
nara-store/
├── index.html
├── katalog.html
├── detail.html          # pakai ?id=<id-listing>
├── jual.html            # wajib login Google + setuju Aturan Penjual
├── keranjang.html
├── checkout.html
├── login.html           # Login Google OAuth
├── aturan-penjual.html
├── pesanan.html         # riwayat + lacak pesanan
├── bantuan.html         # FAQ, Cara Membeli/Menjual, Bot CS, Hubungi Kami
├── tentang.html
├── syarat-ketentuan.html
├── kebijakan-privasi.html
├── kebijakan-refund.html
├── CNAME                # narastore.sbmedia.my.id (untuk GitHub Pages)
├── favicon.svg
├── README.md
└── assets/
    ├── css/style.css
    └── js/
        ├── data.js      # 12 listing contoh + kategori
        ├── app.js       # render listing, keranjang (localStorage), detail, jual, checkout, pesanan
        ├── config.js    # GOOGLE_CLIENT_ID (isi dulu — lihat panduan di atas)
        ├── auth.js      # login/logout Google, status header
        ├── forge.js     # upload gambar + simpan/baca data (listings, orders, sellers)
        ├── pesanan.js   # pesanan & notifikasi: sinkronisasi status, Pesanan Masuk, lonceng
        └── cs-bot.js    # Bot CS otomatis + basis pengetahuan
```

## Menjalankan Lokal

```bash
cd nara-store
python3 -m http.server 8000
# buka http://localhost:8000
```

Atau cukup buka `index.html` langsung di browser (fitur `localStorage` tetap jalan via `file://`, tapi server lokal lebih andal). Catatan: login Google membutuhkan origin yang terdaftar — untuk tes lokal pakai `http://localhost:8000` (sudah dicantumkan di panduan origins di atas).

## Deploy ke GitHub Pages

1. Push seluruh isi folder ini ke repositori **nara-source/nara-store** (branch `main`, root folder).
2. Di GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, pilih branch `main` dan folder `/ (root)`.
3. File `CNAME` berisi `narastore.sbmedia.my.id` sudah disertakan — GitHub Pages otomatis memakai custom domain tersebut.
4. Di DNS **Cloudflare** — pengelola DNS `sbmedia.my.id` saat ini (dicek 10 Des 2026 ~13:15 WIB, nameserver bailey/viddy.ns.cloudflare.com) — buat record untuk subdomain `narastore` yang mengarah ke GitHub Pages. **Jangan buat di murah.co.id**: murah.co.id sudah bukan DNS otoritatif, record di sana tidak akan berlaku.
   - 1 record CNAME `narastore` → `nara-source.github.io` (disarankan), atau
   - 4 record A ke IP GitHub Pages: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
5. Tunggu propagasi DNS, lalu aktifkan **Enforce HTTPS** di pengaturan Pages.

## Catatan

- Checkout memakai pembayaran langsung antara pembeli dan penjual (bukan payment gateway marketplace): pembeli membuat pesanan, lalu menghubungi penjual untuk membayar; tidak ada biaya layanan.
- Listing yang dipasang lewat form Jual tersimpan di `localStorage` browser masing-masing kalau Forgebase belum dikonfigurasi, jadi hanya terlihat di browser yang sama. Pesanan dibaca dari Forgebase dulu kalau tersedia, supaya status pesanan terlihat di perangkat mana pun; nomor WhatsApp pembeli hanya tersimpan di perangkat tempat pesanan dibuat (tabel orders belum punya kolom untuk itu).
- Tidak ada biaya layanan: total yang dibayar pembeli = harga listing; pembayaran diatur langsung antara pembeli dan penjual.
