# Deploy Ayam Kremes Panjer

Panduan menerbitkan website ke AWS EC2 dengan aaPanel dan GitHub Actions: Nginx, PHP 8.4, HTTPS otomatis, dan rilis tanpa downtime.

**Bahasa Indonesia** · [English](DEPLOY.en.md)

> [!TIP]
> Untuk menjalankan website di laptop, lihat [README](README.md). Dokumen ini hanya membahas server produksi.

---

## Ikhtisar

Setiap push ke `main` memicu GitHub Actions untuk memasang dependensi produksi dan membangun aset Vite. Paket rilis lalu dikirim lewat SSH ke server. Di sana, `deploy/aapanel-deploy.sh` menyiapkan rilis baru di folder sendiri, mengaktifkannya lewat symlink `current`, dan memeriksa kesehatan situs. Jika pemeriksaan gagal, server kembali ke rilis sebelumnya secara otomatis.

```
Laptop ──git push──▶ GitHub Actions
                        1. composer install --no-dev  +  npm run build
                        2. kirim paket rilis lewat SSH
                        3. deploy/aapanel-deploy.sh di EC2:
                           releases/<waktu>-<commit>  →  cache Laravel  →  symlink "current"
                           →  reload PHP-FPM  →  cek /up  →  rollback bila gagal
Pengunjung ──https──▶ Nginx aaPanel (SSL Let's Encrypt) ──▶ PHP 8.4 ──▶ current/public
```

| Prinsip | Penjelasan |
| --- | --- |
| **Build di GitHub** | Server tidak membutuhkan Composer atau Node; server hanya menerima hasil jadi. |
| **Tanpa downtime** | Rilis baru disiapkan di folder terpisah lalu diaktifkan sekaligus. |
| **Rollback otomatis** | Cek kesehatan `/up` gagal berarti rilis lama dipulihkan tanpa intervensi. |
| **Tanpa database** | Konten berasal dari `resources/data/kremes.json`, sehingga MySQL tidak perlu dipasang. |

### Persyaratan

- Akun **GitHub** dan akun **AWS**
- **Domain** yang pengaturan DNS-nya dapat diubah
- Di laptop: **Git** (Windows: gunakan **WSL** atau **Git Bash**)

> [!NOTE]
> Contoh di panduan ini memakai domain `ayamkremespanjer.com`. Ganti dengan domainmu di setiap langkah.

---

## Panduan

Langkah 1 hingga 8 dilakukan sekali saat pertama kali menyiapkan server. Setelah itu, hanya langkah push yang dibutuhkan (lihat [Memperbarui website](#memperbarui-website)).

### 1. Simpan project di GitHub

Repository sudah tersedia. Jika belum:

1. Di github.com, buat repository baru bernama `ayam-kremes-panjer`, pilih **Private**, lalu *Create* (tanpa README).
2. Jalankan di laptop:

   ```bash
   git remote add origin https://github.com/USERNAME/ayam-kremes-panjer.git
   git push -u origin main
   ```

3. Pastikan file `.env` dan `.env.ai` **tidak** ikut di GitHub.

> [!WARNING]
> Push pertama langsung menjalankan workflow **Build & Deploy (aaPanel)**. Job build berhasil, tetapi langkah SSH gagal karena server belum ada. Itu normal; lanjutkan ke langkah berikutnya.

### 2. Buat server EC2

1. Buka **AWS Console** dan pilih region terdekat dengan pengunjung, misalnya **Asia Pacific (Jakarta) `ap-southeast-3`** atau **Singapore `ap-southeast-1`**.
2. **EC2 → Launch instance** dengan pengaturan berikut:

   | Pengaturan | Nilai |
   | --- | --- |
   | Name | `ayam-kremes-panjer` |
   | AMI | **Ubuntu Server 24.04 LTS** |
   | Instance type | **t3.small** (2 GB RAM, cukup untuk aaPanel + Nginx + PHP) |
   | Key pair | **Create new key pair** → `akp-deploy`, tipe **ED25519**, format **.pem** |
   | Storage | **30 GB gp3** |

3. Pada Security group baru, izinkan:

   | Port | Sumber |
   | --- | --- |
   | **SSH 22** | *Anywhere* (dibutuhkan GitHub Actions; login hanya bisa dengan file `.pem`) |
   | **HTTP 80** | *Anywhere* |
   | **HTTPS 443** | *Anywhere* |

4. **Elastic IP**: EC2 → Elastic IPs → *Allocate* → *Associate* ke instance. Catat IP-nya, misalnya `13.250.10.20`.
5. Masuk dari laptop:

   ```bash
   chmod 400 akp-deploy.pem
   ssh -i akp-deploy.pem ubuntu@13.250.10.20
   ```

### 3. Pasang aaPanel

Di server, sebagai root:

```bash
sudo -i
URL=https://www.aapanel.com/script/install_7.0_en.sh && if [ -f /usr/bin/curl ];then curl -ksSO "$URL" ;else wget --no-check-certificate -O install_7.0_en.sh "$URL";fi;bash install_7.0_en.sh aapanel
```

- Jawab `y` saat ditanya memasang ke `/www`.
- Di akhir muncul **alamat panel** (misalnya `https://13.250.10.20:12345/abcd1234`), **username**, dan **password**. Simpan ketiganya.
- Buka port panel di AWS: Security group → *Edit inbound rules* → *Add rule* → Custom TCP, port panel (misalnya `12345`), Source **My IP**.

Setelah login ke panel:

1. Saat diminta memilih paket, pilih **LNMP** → **Nginx** (versi stabil terbaru) + **PHP 8.4**. **MySQL tidak perlu.** Klik *One-click install* dan tunggu sampai selesai.
2. **App Store → Installed → PHP-8.4 → Setting**:
   - **Install extensions**: pasang **fileinfo** dan **opcache**.
   - **Disabled functions**: hapus **`putenv`**, **`proc_open`**, dan **`proc_get_status`** (dibutuhkan Laravel).
3. Aktifkan **Google Authenticator (2FA)** pada **Settings** untuk mengamankan login panel.

### 4. Arahkan domain ke server

Di pengelola DNS domain (Cloudflare, Niagahoster, dan lainnya):

| Tipe | Nama | Isi |
| --- | --- | --- |
| A | `@` | Elastic IP (misalnya `13.250.10.20`) |
| A | `www` | Elastic IP yang sama |

> [!IMPORTANT]
> Jika memakai Cloudflare, atur **DNS only** (awan abu-abu) terlebih dahulu agar sertifikat SSL dapat dibuat.

### 5. Buat situs di aaPanel

1. **Website → Add site**:
   - Domain: `ayamkremespanjer.com` dan `www.ayamkremespanjer.com` (satu per baris)
   - Root directory: `/www/wwwroot/ayamkremespanjer.com`
   - PHP version: **PHP-84**
   - Database: **No**; FTP: **No**
2. Klik nama situs → **Site directory** → matikan **Anti-XSS attack (open_basedir)**. Kode rilis berada di subfolder yang ditautkan symlink.
3. **URL rewrite** → pilih **laravel5** → *Save*. Isinya:

   ```nginx
   location / {
       try_files $uri $uri/ /index.php?$query_string;
   }
   ```

4. **Config file** → ubah baris `root /www/wwwroot/ayamkremespanjer.com;` menjadi:

   ```nginx
   root /www/wwwroot/ayamkremespanjer.com/current/public;
   ```

   Simpan. Folder `current` dibuat otomatis saat deploy pertama.
5. **SSL → Let's Encrypt** → centang kedua domain → *Apply* → aktifkan **Force HTTPS**. Jika gagal, tunggu DNS (langkah 4) aktif lalu ulangi.

### 6. Siapkan folder dan file rahasia

Di server, melalui SSH sebagai `ubuntu`:

```bash
APP=/www/wwwroot/ayamkremespanjer.com
sudo mkdir -p $APP/releases $APP/shared/storage
sudo nano $APP/shared/.env
```

Isi dengan isi `deploy/.env.production.example`, lalu ubah nilai berikut:

| Variabel | Nilai |
| --- | --- |
| `APP_URL` | `https://ayamkremespanjer.com` |
| `APP_KEY` | Hasil `echo "base64:$(openssl rand -base64 32)"` (jalankan di server) |
| `AI_API_KEY` | Kunci AI kamu |

Simpan (`Ctrl+O`, Enter, `Ctrl+X`). Izin file diatur otomatis saat deploy.

### 7. Hubungkan GitHub Actions ke server

Di repository GitHub: **Settings → Environments → New environment** dengan nama **`production`**.

**Environment secrets:**

| Secret | Isi |
| --- | --- |
| `SSH_HOST` | Elastic IP (misalnya `13.250.10.20`) |
| `SSH_USER` | `ubuntu` |
| `SSH_KEY` | Seluruh isi file `akp-deploy.pem`, termasuk baris `-----BEGIN…` dan `-----END…` |

**Environment variables:**

| Variable | Isi | Wajib? |
| --- | --- | --- |
| `DOMAIN` | `ayamkremespanjer.com` | Ya (untuk cek kesehatan) |
| `APP_DIR` | `/www/wwwroot/ayamkremespanjer.com` | Hanya jika berbeda |
| `PHP_BIN` | `/www/server/php/84/bin/php` | Hanya jika memakai PHP lain (misalnya `.../83/bin/php`) |
| `PHP_FPM_RELOAD` | `/etc/init.d/php-fpm-84 reload` | Hanya jika memakai PHP lain |

### 8. Deploy pertama

1. Repository GitHub → **Actions → Build & Deploy (aaPanel) → Run workflow**.
2. Setelah workflow berwarna hijau, buka **https://ayamkremespanjer.com**.
3. Periksa menu dan foto, peta cabang, serta chat KremesBot.

Struktur folder di server setelah deploy:

```
/www/wwwroot/ayamkremespanjer.com/
├── current -> releases/20261211-a1b2c3d   ← rilis yang aktif
├── releases/                               ← 5 rilis terakhir
└── shared/
    ├── .env                                ← rahasia (tidak pernah di GitHub)
    └── storage/                            ← session, cache, log
```

---

## Topik

### Memperbarui website

Ubah file yang diperlukan (misalnya menu di `resources/data/kremes.json` atau foto di `public/images/`), lalu push:

```bash
git add -A && git commit -m "Update menu" && git push
```

Sekitar 2–4 menit kemudian website sudah diperbarui. Cache data menu dibersihkan otomatis pada setiap deploy.

Untuk mengubah pengaturan, misalnya `AI_API_KEY`, edit `shared/.env` di server lalu jalankan ulang workflow (Actions → *Run workflow*) agar cache konfigurasi ikut diperbarui.

### Rollback

| Cara | Langkah |
| --- | --- |
| Lewat GitHub | Actions → pilih run lama yang sukses → **Re-run all jobs**. |
| Manual di server | ```cd /www/wwwroot/ayamkremespanjer.com``` lalu ```sudo ln -sfn $PWD/releases/<rilis-lama> current && sudo /etc/init.d/php-fpm-84 reload```. Lihat daftar rilis dengan `ls -1t releases/`. |

### Pemecahan masalah

| Gejala | Penyebab dan solusi |
| --- | --- |
| Langkah *Siapkan SSH* atau *Kirim* gagal: `Permission denied` / `timed out` | `SSH_KEY`, `SSH_HOST`, atau `SSH_USER` salah, atau Security group port 22 tidak *Anywhere*. |
| `PHP tidak ditemukan di /www/server/php/84/bin/php` | PHP 8.4 belum terpasang di aaPanel. Atur variable `PHP_BIN` dan `PHP_FPM_RELOAD` sesuai versi. |
| `Belum ada .../shared/.env` | Selesaikan langkah 6. |
| `Call to undefined function putenv()` / `proc_open` | Hapus fungsi tersebut dari *Disabled functions* PHP 8.4 (langkah 3), lalu jalankan ulang workflow. |
| `Cek kesehatan gagal → kembali ke rilis sebelumnya` | Rilis baru error dan situs tetap memakai versi lama. Periksa `shared/storage/logs/` dan `/www/wwwlogs/ayamkremespanjer.com.error.log`. |
| Semua halaman selain beranda 404 | *URL rewrite* belum diatur ke **laravel5** (langkah 5). |
| Halaman 403/404 padahal deploy sukses | Baris `root` belum diubah ke `.../current/public` (langkah 5). |
| `open_basedir restriction in effect` | Matikan *Anti-XSS attack (open_basedir)* (langkah 5). |
| Tampilan tanpa gaya, atau aset `http://` diblokir | Pastikan `APP_URL` di `shared/.env` memakai `https://`, lalu jalankan ulang workflow. |
| Chat hanya menjawab dari data lokal | `AI_API_KEY` kosong atau salah, atau kuota AI habis. Periksa `shared/storage/logs/` (cari "KremesBot"). |

### Keamanan dan biaya

- Rahasia hanya ada di `shared/.env` pada server dan di GitHub Secrets, **tidak** di repository.
- Batasi port panel aaPanel ke **My IP** dan aktifkan 2FA. Jika IP rumah atau kantor berubah, perbarui aturan Security group.
- Ganti API key AI yang pernah dibagikan, lalu perbarui `shared/.env` dan jalankan ulang workflow.
- Aktifkan **AWS Budgets** (Billing → Budgets) dengan peringatan email. Biaya utama: EC2 t3.small, Elastic IP, dan storage 30 GB.
- Untuk backup, buat **snapshot** volume EC2 (EC2 → Volumes → *Create snapshot*) sebelum perubahan besar. Kode dan data menu sudah aman di GitHub.

---

## Lihat juga

- [README.md](README.md) — Menjalankan project di laptop dan penjelasan arsitektur aplikasi.
- [DEPLOY.en.md](DEPLOY.en.md) — English version of this guide.
