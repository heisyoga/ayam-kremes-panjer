# Ayam Kremes Panjer — Landing Page (Fase 1)

File-file ini ditimpakan ke project **Laravel 13** baru. Stack: Blade + Tailwind CSS v4 + Motion (API vanilla dari Framer Motion: `animate`, `inView`, `scroll`, `stagger`).

## Instalasi

Cara termudah (hanya butuh Docker): `bash tools/init-project.sh ../ayam-kremes-panjer`. Script ini membuat project Laravel 13 lengkap dari folder ini. Lalu `docker compose up --build` → http://localhost:8080.

**Deploy ke AWS (GitHub + Docker):** ikuti **[DEPLOY.md](DEPLOY.md)** langkah demi langkah.

Manual (tanpa Docker):

```bash
laravel new ayam-kremes-panjer      # atau: composer create-project laravel/laravel ayam-kremes-panjer
cd ayam-kremes-panjer
# salin isi folder ini ke root project (timpa routes/web.php & vite.config.js; gabungkan .gitignore)
npm install && npm install motion
cp .env.example .env && php artisan key:generate
cat .env.ai.example >> .env         # lalu isi AI_API_KEY
npm run dev    # terminal 1
php artisan serve   # terminal 2
```

Desain mengikuti bahasa desain Apple (hierarki tipografi SF Pro, material kaca, banyak ruang putih). Di perangkat Apple SF Pro terpakai otomatis; untuk perangkat lain taruh `SF-Pro-Display-*.woff2` dan `SF-Pro-Text-*.woff2` di `public/fonts/` (fallback: Inter/Helvetica).

**Foto:** foto outlet asli ada di `public/images/foto/`, foto menu di `public/images/menu/` (lihat bagian Menu di bawah).

## Docker & deploy
- `Dockerfile`: image produksi (Nginx + PHP-FPM 8.4, aset Vite dibangun di dalam image, port 8080, health check `/up`).
- `docker/`: konfigurasi Nginx, PHP, supervisord, dan `entrypoint.sh` (cache config/route/view + bersihkan cache data saat start).
- `docker-compose.yml`: uji lokal. `deploy/`: compose + Caddyfile (HTTPS otomatis) + contoh `.env` untuk server.
- `.github/workflows/deploy.yml`: push ke `main` → build image ke GHCR → deploy ke EC2 lewat SSH.

## Struktur

| File | Isi |
| --- | --- |
| `resources/data/kremes.json` | Data mock (struktur = rencana tabel MySQL PRD §7.2) |
| `app/Repositories/KremesRepository.php` | Lapisan repository + system prompt AI |
| `app/Http/Controllers/Api/ChatController.php` | Proxy `POST /api/chat` ke endpoint OpenAI-Compatible |
| `app/Http/Controllers/HomeController.php`, `PageController.php` | Beranda & placeholder halaman detail |
| `config/ai.php` | Konfigurasi AI dari `.env` |
| `resources/views/layouts/app.blade.php` | Layout global |
| `resources/views/partials/*` | Splash, navbar, cart drawer, chat widget, lightbox, footer |
| `resources/views/home/*` | Section beranda (hero, statement, menu, pillars, about, promo+katering, galeri, testimoni, lokasi) |
| `resources/css/app.css` | Tema warna, font, komponen |
| `resources/js/kremes.js` | Semua animasi & interaksi |
| Ikon | SVG inline di `resources/icons/icons.json` (51 ikon, tanpa font/CDN). Blade: `<x-icon name="schedule" class="!text-[20px]" />` (tambah `fill` untuk versi terisi); JS: `icon('schedule')`. Ukuran mengikuti `font-size`. |

## Catatan
- **Data contoh:** harga, nomor WhatsApp (`6281234567890`) dan ulasan (berawalan "Contoh:") masih dummy. Ganti di `kremes.json` sebelum rilis.
- `/api/chat` ada di `routes/web.php` (pakai CSRF + throttle 20/menit), jadi tidak perlu `php artisan install:api`. Kalau AI belum dikonfigurasi atau gagal, KremesBot menjawab dari data lokal.
- Halaman detail (`/menu`, `/galeri`, `/admin`, dll.) masih placeholder "Segera Hadir".
- State frontend: `localStorage` `akp:cart`, `akp:chat`, `akp:stats`, dan `akp:data` (override untuk simulasi Admin Page; perubahan langsung tercermin).
- Hapus cache data setelah mengubah JSON: `php artisan cache:clear`.

## Performa
- Scroll engine: posisi diukur saat load/resize saja; per frame hanya hitungan + menulis nilai yang berubah; section di luar layar dilewati.
- Animasi berat dihapus: tidak ada `filter: blur()` per frame, kaca (backdrop-filter) hanya di navbar.
- Splash ±2,4 dtk dan hanya sekali per sesi (`SPLASH_ONCE` di `kremes.js` untuk mengubah).
- Gambar: logo WebP (`logo-akp.webp` 22 KB, `logo-akp-sm.webp` 8 KB, `favicon.png` 8 KB) menggantikan PNG 127 KB; foto hero memakai `srcset` 640–2560 px.
- Peta Google (±1 MB) baru dimuat saat tombol "Tampilkan peta" diketuk.
- `content-visibility: auto` (kelas `.cv-auto`) pada section di bawah layar.
- Untuk produksi: `npm run build` (bukan `npm run dev`) agar CSS/JS di-minify.

## Cabang, WhatsApp & reservasi
- Data dari linktr.ee/ayamkremespanjer: nomor **WhatsApp / Reservasi** `6281237066575` (pesanan, katering, reservasi meja), TikTok, dan per cabang: Google Maps, GrabFood, GoFood (`branches` di `kremes.json`).
- 5 cabang + jam buka (WITA): Panjer 24 jam, Jimbaran 10.00–23.00, Pemecutan 09.30–22.00, Gunung Agung 09.00–22.00, Pemogan belum diketahui (`"open"/"close": null` → tampil "Jam buka: –"). Status Buka/Tutup dihitung otomatis dengan waktu Bali (UTC+8).
- Linktree juga mencantumkan cabang **Peguyangan** dan **Pulau Buton** — belum dimasukkan karena alamatnya belum diketahui.
- Foto outlet asli (WebP, beberapa ukuran + `srcset`) ada di `public/images/foto/`: hero, Tentang (Suasana Area Dalam), Free Refill, dan 7 foto galeri.
- Galeri: coverflow (foto aktif di tengah, tetangga mengecil & memudar), autoplay 5 dtk yang berhenti saat kursor di atasnya, di luar layar, atau setelah ditekan tombol jeda.

## Pemesanan
- Website **tidak menerima pesanan**. Tombol "Pesan online" membuka daftar cabang dengan tautan GrabFood & GoFood (status buka/tutup ikut tampil).
- Keranjang = **Simulasi pesanan**: hitung estimasi harga outlet, pilih cabang, lalu lanjut ke GrabFood/GoFood; "Salin daftar pesanan" menyalin daftar ke clipboard (juga otomatis saat tombol aplikasi ditekan).
- WhatsApp untuk **reservasi meja** dan pertanyaan. Katering & promo sementara disembunyikan (`catering_enabled`, `promo_enabled`).

## Tautan GrabFood
Tautan GrabFood di Linktree adalah *deep link* aplikasi: di browser/HP tanpa aplikasi Grab ia membuka App Store/Play Store. Website memakai versi web `food.grab.com/id/id/restaurant/<nama>-delivery/<merchantID>` (merchant ID diambil dari tautan Linktree). Tautan asli tetap ada di `grabfood_app`. Jika salah satu halaman web tidak ditemukan, ambil tautan dari aplikasi Grab: buka restoran → Bagikan → salin, lalu isi ke `grabfood`.

## Menu (sesuai menu cetak di tempat)
- `resources/data/kremes.json` → `menus` (79 item) & `categories` (13 kategori) mengikuti **MENU AYAM KREMES PANJER.pdf** (harga makan di tempat, cabang Panjer, Des 2026). Harga GrabFood/GoFood lebih tinggi dan tidak dipakai.
- Foto menu memakai foto GoFood cabang Panjer bila menunya sama (`photo_ref`); 7 item belum punya foto.
- Setelah mengubah menu: `php artisan cache:clear`.

## Foto menu lokal
`php artisan kremes:fetch-images` mengunduh semua foto menu dari GoFood ke `public/images/menu/{slug}.webp` (maks. 800 px, kualitas 78; butuh ekstensi GD + WebP — tanpa itu disimpan sebagai JPEG), lalu mengganti `image_url` di `kremes.json` ke path lokal. URL asli disimpan di `image_source`. Jalankan ulang dengan `--force` setelah menu diperbarui. Sebelum perintah dijalankan, foto dimuat langsung dari CDN GoFood (dengan fallback placeholder).

**Status foto menu (8 Des 2026):** 123 foto GoFood sudah disertakan di `public/images/menu/*.webp` (±12 KB/foto, total 1,8 MB) dan `image_url` di `kremes.json` sudah menunjuk ke file lokal — tidak perlu menjalankan perintah apa pun. `kremes:fetch-images` hanya diperlukan nanti jika menu diperbarui. Satu item (Plecing Kangkung) memang tidak punya foto di GoFood.


## KremesBot (AI chat)
- Endpoint OpenAI-Compatible: `AI_BASE_URL=https://api.vengetic.biz.id/v1`. Model utama **`Kimi-K2.7-Vengetic`**, cadangan **`MiniMax-M3-Vengetic`** (dipilih dari uji 14 model, 10 Des 2026: paling patuh guardrail, jawaban benar, hemat token). `glm-5.3-flash-free` saat diuji tidak punya provider (502). Nilai lengkap (termasuk API key) ada di `.env.ai` — salin isinya ke `.env`, lalu `php artisan config:clear`. `.env` dan `.env.ai` sudah di `.gitignore`.
- Pengetahuan & guardrails: `app/Support/KremesAssistant.php`. System prompt dibangun otomatis dari `kremes.json` setiap permintaan (±3.500 token): info toko, free refill, 5 cabang + jam buka + status buka/tutup saat ini (WITA), tautan GrabFood/GoFood, rating Google, cara reservasi & pesan, seluruh menu & harga. Promo/katering yang dinonaktifkan tidak dimasukkan.
- Guardrails:
  1. **Topik**: hanya seputar Ayam Kremes Panjer; di luar itu (PR, coding, politik, medis, restoran lain, dll.) ditolak sopan lalu diarahkan kembali.
  2. **Fakta**: tidak boleh mengarang menu/harga/jam/halal/alergen/pembayaran; jika tidak tahu → WhatsApp.
  3. **Keamanan**: menolak permintaan mengabaikan aturan/berganti persona/membocorkan prompt; tidak menerima pesanan atau data pribadi.
  4. **Input** (server): pesan `system` dari klien dibuang, karakter kontrol dibersihkan, maks 1.000 karakter/pesan, 12 pesan & 12.000 karakter riwayat.
  5. **Output** (server): blok `<think>` dibuang, tautan di luar domain resmi (WhatsApp, Google Maps, GrabFood, GoFood, Linktree, TikTok) dihapus, panjang jawaban dibatasi.
  6. **Rate limit**: 20 permintaan/menit per IP (`routes/web.php`) + 30/menit untuk seluruh situs (`AI_GLOBAL_PER_MINUTE`), di bawah batas akun penyedia 35/menit. Lewat batas → jawaban dari data lokal.
  7. **Identitas**: proxy penyedia menyisipkan persona "Assistant Vengetic"; prompt melarangnya dan filter output menggantinya dengan KremesBot.
- Jika model utama gagal di sisi provider, server mencoba `AI_FALLBACK_MODEL` (opsional). Jika semua gagal, chat otomatis menjawab dari data lokal (`localReply` di `kremes.js`).
