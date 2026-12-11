# Ayam Kremes Panjer

Landing page resmi Ayam Kremes Panjer: menu, lima cabang di Bali, pemesanan lewat GrabFood & GoFood, dan asisten chat KremesBot.

**Bahasa Indonesia** · [English](README.en.md)

![Laravel 13](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white)
![PHP 8.3+](https://img.shields.io/badge/PHP-8.3%2B-777BB4?logo=php&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Deploy AWS EC2](https://img.shields.io/badge/Deploy-AWS_EC2-FF9900?logo=amazonwebservices&logoColor=white)

---

## Ikhtisar

Website satu halaman untuk restoran **Ayam Kremes Panjer** (*Nasi & Teh Sepuasnya*). Pengunjung dapat melihat 79 menu beserta harga makan di tempat, mengecek jam buka dan status buka/tutup tiap cabang secara langsung, lalu memesan melalui aplikasi pengantaran. KremesBot menjawab pertanyaan seputar restoran dengan AI yang dibatasi pada data resmi.

Website ini tidak memakai database. Semua konten berasal dari satu file, `resources/data/kremes.json`, sehingga menu, harga, dan cabang dapat diperbarui tanpa mengubah kode.

| Kemampuan | Keterangan |
| --- | --- |
| **Menu** | 79 item dalam 13 kategori, sesuai menu cetak cabang Panjer (Desember 2026). |
| **Cabang** | 5 cabang dengan jam buka (WITA) dan status buka/tutup otomatis. |
| **Pemesanan** | Tautan GrabFood & GoFood per cabang, ditambah simulasi keranjang untuk estimasi harga. |
| **KremesBot** | Chat AI dengan guardrail, otomatis menjawab dari data lokal jika AI tidak tersedia. |
| **Deploy** | GitHub Actions membangun aset dan mengirim rilis ke server AWS EC2 (aaPanel) setiap push ke `main`. |

---

## Memulai

### Persyaratan

- PHP 8.3 atau lebih baru, beserta Composer
- Node.js 22 atau lebih baru, beserta npm

### Menjalankan secara lokal

```bash
git clone https://github.com/heisyoga/ayam-kremes-panjer.git
cd ayam-kremes-panjer

composer install
npm install

cp .env.example .env
php artisan key:generate
cat .env.ai.example >> .env      # lalu isi AI_API_KEY
```

Jalankan dua proses berikut di terminal terpisah, lalu buka http://localhost:8000.

```bash
npm run dev           # terminal 1: aset Vite dengan hot reload
php artisan serve     # terminal 2: server aplikasi
```

---

## Topik

### Konten

#### Data restoran

`resources/data/kremes.json` adalah satu-satunya sumber konten. Strukturnya mengikuti rencana tabel MySQL, sehingga dapat dipindahkan ke database kelak.

| Kunci | Isi |
| --- | --- |
| `store` | Nama, tagline, nomor WhatsApp, serta saklar fitur `promo_enabled` dan `catering_enabled`. |
| `categories`, `menus` | Kategori dan item menu dengan harga makan di tempat. |
| `branches` | Alamat, jam buka, serta tautan Google Maps, GrabFood, dan GoFood per cabang. |
| `galleries`, `testimonials` | Foto galeri dan ulasan pelanggan. |
| `promos`, `catering` | Konten promo dan katering (saat ini disembunyikan). |

> [!IMPORTANT]
> Data di-cache. Setelah mengubah file ini, jalankan `php artisan cache:clear`. Di produksi, cache dibersihkan otomatis setiap deploy.

#### Foto menu

Foto menu tersimpan lokal di `public/images/menu/` dalam format WebP (sekitar 12 KB per foto). Tujuh item belum memiliki foto dan menampilkan placeholder. Untuk mengunduh ulang foto dari GoFood setelah menu berubah:

```bash
php artisan kremes:fetch-images --force
```

Perintah ini membutuhkan ekstensi GD dengan dukungan WebP; tanpa itu, foto disimpan sebagai JPEG. URL asli disimpan di kolom `image_source`.

#### Cabang dan jam buka

| Cabang | Jam buka (WITA) |
| --- | --- |
| Panjer | 24 jam |
| Jimbaran | 10.00 – 23.00 |
| Pemecutan | 09.30 – 22.00 |
| Gunung Agung | 09.00 – 22.00 |
| Pemogan | Belum diketahui |

Status buka/tutup dihitung dengan waktu Bali (UTC+8). Cabang tanpa jam buka (`"open": null`) menampilkan "Jam buka: –".

### Pemesanan

#### Alur pemesanan

Website **tidak menerima pesanan secara langsung**. Tombol *Pesan online* membuka daftar cabang beserta tautan GrabFood dan GoFood, lengkap dengan status buka/tutup.

Keranjang berfungsi sebagai *simulasi pesanan*: pengunjung menghitung estimasi harga, memilih cabang, lalu melanjutkan ke aplikasi pengantaran. Tombol *Salin daftar pesanan* menyalin isi keranjang ke clipboard. WhatsApp digunakan untuk reservasi meja dan pertanyaan.

#### Tautan GrabFood

Tautan GrabFood dari Linktree adalah *deep link* aplikasi, yang membuka App Store atau Play Store di perangkat tanpa aplikasi Grab. Karena itu, website memakai versi web dengan format `food.grab.com/id/id/restaurant/<nama>-delivery/<merchantID>`. Tautan asli tetap disimpan di kolom `grabfood_app`.

### KremesBot

#### Konfigurasi

KremesBot terhubung ke endpoint yang kompatibel dengan OpenAI. Semua pengaturan dibaca dari `.env` melalui `config/ai.php`.

| Variabel | Fungsi |
| --- | --- |
| `AI_BASE_URL` | Alamat endpoint API. |
| `AI_API_KEY` | Kunci API. **Jangan pernah di-commit.** |
| `AI_MODEL_NAME` | Model utama. |
| `AI_FALLBACK_MODEL` | Model cadangan jika model utama gagal (opsional). |
| `AI_GLOBAL_PER_MINUTE` | Batas permintaan per menit untuk seluruh situs. |
| `AI_PER_VISITOR_PER_MINUTE` | Batas permintaan per menit per pengunjung (sesi browser). |
| `AI_PER_IP_PER_MINUTE` | Batas permintaan per menit per alamat IP (longgar, untuk Wi-Fi bersama). |

Setelah mengubah nilai di atas, jalankan `php artisan config:clear`.

#### Guardrail

System prompt dibangun dari `kremes.json` pada setiap permintaan, berisi info toko, cabang dan status buka saat ini, menu, serta harga. Logikanya ada di `app/Support/KremesAssistant.php`.

- **Topik** — Hanya menjawab seputar Ayam Kremes Panjer; pertanyaan lain ditolak dengan sopan.
- **Fakta** — Tidak mengarang menu, harga, jam buka, status halal, alergen, atau metode pembayaran. Jika tidak tahu, mengarahkan ke WhatsApp.
- **Keamanan** — Menolak upaya mengabaikan aturan, berganti persona, atau membocorkan prompt. Tidak menerima pesanan maupun data pribadi.
- **Input** — Pesan `system` dari klien dibuang, karakter kontrol dibersihkan, maksimal 1.000 karakter per pesan dan 12 pesan riwayat.
- **Output** — Blok `<think>` dibuang, tautan di luar domain resmi dihapus, dan panjang jawaban dibatasi.
- **Rate limit** — 20 permintaan per menit per pengunjung (sesi browser), 60 per menit per IP, dan batas global 30 per menit.

> [!NOTE]
> Jika AI tidak dikonfigurasi, melewati batas, atau gagal, KremesBot otomatis menjawab dari data lokal.

### Tampilan

#### Tipografi dan warna

Judul memakai **SF Pro Display** dan teks isi memakai **SF Pro Text**, dengan fallback ke Inter, Helvetica Neue, lalu Arial. Untuk menyertakan font di semua perangkat, letakkan file `SF-Pro-Display-*.woff2` dan `SF-Pro-Text-*.woff2` di `public/fonts/`.

Palet terdiri dari abu-abu netral untuk teks dan latar, serta aksen kuning-amber `kremes` (`#F59E0B`) yang terinspirasi dari warna kremesan. Tampilan mengutamakan ruang lega, sudut membulat, dan navbar semi-transparan dengan efek blur.

#### Ikon

54 ikon SVG inline tersimpan di `resources/icons/icons.json`, tanpa font ikon maupun CDN. Ukuran ikon mengikuti `font-size`.

```blade
<x-icon name="schedule" class="!text-[20px]" />
<x-icon name="schedule" fill />
```

Di JavaScript, gunakan `icon('schedule')`.

#### Animasi dan performa

Animasi dibangun dengan [Motion](https://motion.dev) (`animate`, `inView`, `scroll`, `stagger`) di `resources/js/kremes.js`.

- Posisi elemen diukur hanya saat load dan resize; section di luar layar dilewati.
- Efek blur kaca hanya dipakai di navbar, tanpa `filter: blur()` per frame.
- Splash screen tampil sekitar 2,4 detik, sekali per sesi (atur dengan `SPLASH_ONCE`).
- Logo memakai WebP (22 KB) dan foto hero memakai `srcset` 640–2560 px.
- Peta cabang ([Leaflet](https://leafletjs.com) dengan OpenStreetMap) baru dimuat saat bagian lokasi hampir terlihat.
- Section di bawah layar memakai `content-visibility: auto` (kelas `.cv-auto`).

### Deploy

#### Arsitektur

```
git push ──▶ GitHub Actions: composer install + npm run build
                    └──SSH──▶ AWS EC2 (aaPanel)
                              releases/<waktu>-<commit>  →  symlink "current"
                              →  reload PHP-FPM  →  cek /up  →  rollback bila gagal
              Pengunjung ──▶ Nginx aaPanel (SSL) ──▶ PHP 8.4 ──▶ current/public
```

Setiap rilis disiapkan di folder terpisah lalu diaktifkan sekaligus, sehingga tidak ada downtime. Server tidak membutuhkan Composer maupun Node, karena semua dibangun di GitHub Actions.

| File | Fungsi |
| --- | --- |
| `.github/workflows/deploy.yml` | Install dependensi produksi, build aset Vite, lalu kirim paket rilis ke server lewat SSH. |
| `deploy/aapanel-deploy.sh` | Dijalankan di server: ekstrak rilis, cache Laravel, aktifkan symlink `current`, reload PHP-FPM, cek kesehatan, dan rollback bila perlu. |
| `deploy/.env.production.example` | Contoh `.env` produksi untuk `shared/.env` di server. |

Panduan lengkap langkah demi langkah, mulai dari menyiapkan EC2 dan aaPanel hingga rollback, tersedia di **[DEPLOY.md](DEPLOY.md)**.

---

## Struktur project

| Lokasi | Isi |
| --- | --- |
| `app/Http/Controllers/` | `HomeController`, `PageController`, dan `Api/ChatController` (proxy `POST /api/chat`). |
| `app/Repositories/KremesRepository.php` | Akses dan cache data `kremes.json`. |
| `app/Support/KremesAssistant.php` | System prompt dan guardrail KremesBot. |
| `app/Console/Commands/FetchMenuImages.php` | Perintah `kremes:fetch-images`. |
| `resources/views/home/` | Section beranda: hero, menu, tentang, galeri, testimoni, lokasi, dan lainnya. |
| `resources/views/partials/` | Splash, navbar, keranjang, chat, lightbox, dan footer. |
| `resources/css/app.css` | Tema, font, dan komponen. |
| `resources/js/kremes.js` | Seluruh animasi dan interaksi. |

---

## Catatan

- Halaman detail (`/menu`, `/galeri`, `/testimoni`, dan lainnya) masih berupa placeholder *Segera Hadir*.
- Konten promo dan katering disembunyikan melalui `promo_enabled` dan `catering_enabled`.
- Linktree juga mencantumkan cabang Peguyangan dan Pulau Buton, yang belum ditambahkan karena alamatnya belum diketahui.
- State di browser disimpan di `localStorage`: `akp:cart`, `akp:chat`, `akp:stats`, dan `akp:data`.
- Untuk produksi, gunakan `npm run build`, bukan `npm run dev`, agar CSS dan JavaScript di-minify.

## Lihat juga

- [DEPLOY.md](DEPLOY.md) — Panduan deploy ke AWS EC2 (aaPanel) melalui GitHub Actions.
- [DEPLOY.en.md](DEPLOY.en.md) — English version of the deployment guide.
- [README.en.md](README.en.md) — English version of this document.
