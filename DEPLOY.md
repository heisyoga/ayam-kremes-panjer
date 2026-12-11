# Deploy Ayam Kremes Panjer: GitHub Actions → AWS EC2 (aaPanel, tanpa Docker)

Alurnya:

```
Laptop ──git push──▶ GitHub Actions
                       1. composer install --no-dev  +  npm run build   (di server GitHub)
                       2. kirim paket rilis lewat SSH
                       3. deploy/aapanel-deploy.sh di EC2:
                          releases/<waktu>-<commit>  →  cache Laravel  →  symlink "current"
                          →  reload PHP-FPM  →  cek /up  →  (gagal? rollback otomatis)
Pengunjung ──https──▶ Nginx aaPanel (SSL Let's Encrypt) ──▶ PHP 8.4 ──▶ /current/public
```

- **aaPanel** mengurus Nginx, PHP, domain, dan SSL lewat tampilan web.
- **Server tidak butuh Composer/Node**: semua dibangun di GitHub. Server hanya menerima hasil jadi.
- **Tanpa downtime**: rilis baru disiapkan di folder terpisah lalu diaktifkan sekaligus. Jika cek kesehatan gagal, otomatis kembali ke rilis sebelumnya.
- Website tidak memakai database (data di `resources/data/kremes.json`), jadi MySQL tidak perlu dipasang.

Yang dibutuhkan: akun **GitHub**, akun **AWS**, **domain** yang DNS-nya bisa diatur, dan di laptop: **Git** (+ **Docker Desktop** hanya untuk Langkah 1). Windows: jalankan perintah di **WSL** atau **Git Bash**.

Contoh di panduan ini memakai domain `ayamkremespanjer.com`. Ganti dengan domainmu.

---

## Langkah 1: Buat project Laravel lengkap & simpan di GitHub (sekali saja)

1. Buat project lengkap dari zip (Docker di laptop hanya dipakai untuk langkah ini):
   ```bash
   unzip ayam-kremes-panjer-laravel.zip -d akp-overlay
   bash akp-overlay/tools/init-project.sh ./ayam-kremes-panjer
   cd ayam-kremes-panjer
   ```
   *Sudah punya PHP 8.4 + Composer + Node di laptop?* Bisa juga manual, lihat bagian "Manual" di README.
2. Di github.com → **New repository** → nama `ayam-kremes-panjer` → **Private** → *Create* (tanpa README).
3. Push:
   ```bash
   git remote add origin https://github.com/USERNAME/ayam-kremes-panjer.git
   git push -u origin main
   ```
4. Pastikan di GitHub **tidak ada** file `.env` atau `.env.ai`.

> Push ini memicu workflow **Build & Deploy (aaPanel)**. Hasilnya gagal di langkah SSH karena server belum ada. Itu normal.

## Langkah 2: Buat server EC2

1. **AWS Console** → pilih region dekat pengunjung, mis. **Asia Pacific (Jakarta) `ap-southeast-3`** atau **Singapore `ap-southeast-1`**.
2. **EC2 → Launch instance**:
   - Name: `ayam-kremes-panjer`
   - AMI: **Ubuntu Server 24.04 LTS**
   - Instance type: **t3.small** (2 GB RAM, cukup untuk aaPanel + Nginx + PHP)
   - Key pair: **Create new key pair** → `akp-deploy`, tipe **ED25519**, format **.pem** → simpan baik-baik
   - Security group baru:
     - **SSH 22**: *Anywhere* (dibutuhkan GitHub Actions; login hanya bisa dengan file `.pem`)
     - **HTTP 80** & **HTTPS 443**: *Anywhere*
   - Storage: **30 GB gp3**
3. **Elastic IP**: EC2 → Elastic IPs → *Allocate* → *Associate* ke instance. Catat IP-nya, mis. `13.250.10.20`.
4. Masuk dari laptop:
   ```bash
   chmod 400 akp-deploy.pem
   ssh -i akp-deploy.pem ubuntu@13.250.10.20
   ```

## Langkah 3: Pasang aaPanel

Di server (sebagai root):

```bash
sudo -i
URL=https://www.aapanel.com/script/install_7.0_en.sh && if [ -f /usr/bin/curl ];then curl -ksSO "$URL" ;else wget --no-check-certificate -O install_7.0_en.sh "$URL";fi;bash install_7.0_en.sh aapanel
```

- Jawab `y` saat ditanya memasang ke `/www`.
- Di akhir muncul **alamat panel** (mis. `https://13.250.10.20:12345/abcd1234`), **username**, dan **password**. Simpan.
- **Buka port panel** di AWS: Security group → *Edit inbound rules* → *Add rule* → Custom TCP, port panel (mis. `12345`), Source **My IP**.

Buka alamat panel di browser, login, lalu:

1. Saat diminta memilih paket: pilih **LNMP** → **Nginx** (versi stabil terbaru) + **PHP 8.4**. **MySQL tidak perlu**. Klik *One-click install* dan tunggu sampai selesai.
2. **App Store → Installed → PHP-8.4 → Setting**:
   - **Install extensions**: pasang **fileinfo** dan **opcache**.
   - **Disabled functions**: hapus **`putenv`**, **`proc_open`**, dan **`proc_get_status`** dari daftar (dibutuhkan Laravel).
3. Demi keamanan: **Settings** → aktifkan **Google Authenticator (2FA)** untuk login panel.

## Langkah 4: Arahkan domain ke server

Di pengelola DNS domain (Cloudflare/Niagahoster/dll.):

| Tipe | Nama | Isi |
|---|---|---|
| A | `@` | Elastic IP (mis. `13.250.10.20`) |
| A | `www` | Elastic IP yang sama |

Jika memakai Cloudflare, set **DNS only** (awan abu-abu) dulu agar sertifikat SSL bisa dibuat.

## Langkah 5: Buat situs di aaPanel

1. **Website → Add site**:
   - Domain: `ayamkremespanjer.com` dan `www.ayamkremespanjer.com` (satu per baris)
   - Root directory: `/www/wwwroot/ayamkremespanjer.com`
   - PHP version: **PHP-84**
   - Database: **No**; FTP: **No**
2. Klik nama situs → **Site directory**:
   - **Matikan** *Anti-XSS attack (open_basedir)* (kode rilis berada di subfolder bertautan symlink).
3. **URL rewrite** → pilih **laravel5** → *Save*. Isinya:
   ```nginx
   location / {
       try_files $uri $uri/ /index.php?$query_string;
   }
   ```
4. **Config file** → cari baris `root /www/wwwroot/ayamkremespanjer.com;` lalu ubah menjadi:
   ```nginx
   root /www/wwwroot/ayamkremespanjer.com/current/public;
   ```
   *Save*. (Folder `current` dibuat otomatis saat deploy pertama.)
5. **SSL → Let's Encrypt** → centang kedua domain → *Apply* → aktifkan **Force HTTPS**. Jika gagal, tunggu DNS (Langkah 4) aktif lalu ulangi.

## Langkah 6: Siapkan folder & file rahasia di server

Di server (SSH sebagai `ubuntu`):

```bash
APP=/www/wwwroot/ayamkremespanjer.com
sudo mkdir -p $APP/releases $APP/shared/storage
sudo nano $APP/shared/.env
```

Isi dengan isi file `deploy/.env.production.example` dari repo, lalu ubah:

- `APP_URL=https://ayamkremespanjer.com`
- `APP_KEY=`: isi dengan hasil perintah berikut (jalankan di server):
  ```bash
  echo "base64:$(openssl rand -base64 32)"
  ```
- `AI_API_KEY=`: kunci AI kamu

Simpan (`Ctrl+O`, Enter, `Ctrl+X`). Izin file diatur otomatis saat deploy.

## Langkah 7: Hubungkan GitHub Actions ke server

Repo GitHub → **Settings → Environments → New environment** → nama **`production`**.

**Environment secrets:**

| Secret | Isi |
|---|---|
| `SSH_HOST` | Elastic IP (mis. `13.250.10.20`) |
| `SSH_USER` | `ubuntu` |
| `SSH_KEY` | seluruh isi file `akp-deploy.pem` (termasuk baris `-----BEGIN…` dan `-----END…`) |

**Environment variables:**

| Variable | Isi | Wajib? |
|---|---|---|
| `DOMAIN` | `ayamkremespanjer.com` | Ya (untuk cek kesehatan) |
| `APP_DIR` | `/www/wwwroot/ayamkremespanjer.com` | Hanya jika berbeda |
| `PHP_BIN` | `/www/server/php/84/bin/php` | Hanya jika memakai PHP lain (mis. `.../83/bin/php`) |
| `PHP_FPM_RELOAD` | `/etc/init.d/php-fpm-84 reload` | Hanya jika memakai PHP lain |

## Langkah 8: Deploy pertama

Repo GitHub → **Actions → Build & Deploy (aaPanel) → Run workflow**.

Setelah hijau ✅, buka **https://ayamkremespanjer.com**. Cek: menu & foto, peta cabang, chat KremesBot.

Di server, strukturnya menjadi:

```
/www/wwwroot/ayamkremespanjer.com/
├── current -> releases/20261211-a1b2c3d   ← yang sedang aktif
├── releases/                               ← 5 rilis terakhir
└── shared/
    ├── .env                                ← rahasia (tidak pernah di GitHub)
    └── storage/                            ← session, cache, log
```

## Sehari-hari: memperbarui website

Ubah file (mis. menu di `resources/data/kremes.json`, foto di `public/images/`), lalu:

```bash
git add -A && git commit -m "Update menu" && git push
```

±2–4 menit kemudian website sudah terbarui. Cache data menu otomatis dibersihkan di setiap deploy.

**Mengubah pengaturan** (mis. AI key): edit `shared/.env` di server, lalu jalankan ulang workflow (Actions → *Run workflow*) agar cache konfigurasi diperbarui.

**Rollback** ke versi sebelumnya:
- GitHub → Actions → pilih run lama yang sukses → **Re-run all jobs**, atau
- Manual di server:
  ```bash
  cd /www/wwwroot/ayamkremespanjer.com
  ls -1t releases/                           # lihat daftar rilis
  sudo ln -sfn $PWD/releases/<rilis-lama> current && sudo /etc/init.d/php-fpm-84 reload
  ```

## Troubleshooting

| Gejala | Penyebab & solusi |
|---|---|
| Langkah "Siapkan SSH"/"Kirim" gagal: `Permission denied` atau `timed out` | `SSH_KEY`/`SSH_HOST`/`SSH_USER` salah, atau Security Group port 22 tidak *Anywhere*. |
| `PHP tidak ditemukan di /www/server/php/84/bin/php` | PHP 8.4 belum terpasang di aaPanel, atau atur variable `PHP_BIN` & `PHP_FPM_RELOAD` sesuai versi. |
| `Belum ada .../shared/.env` | Kerjakan Langkah 6. |
| `Call to undefined function putenv()` / `proc_open` | Hapus fungsi itu dari *Disabled functions* PHP 8.4 (Langkah 3.2), lalu jalankan ulang workflow. |
| `Cek kesehatan gagal → kembali ke rilis sebelumnya` | Rilis baru error; situs tetap memakai versi lama. Lihat log di `shared/storage/logs/` dan `/www/wwwlogs/ayamkremespanjer.com.error.log`. |
| Error 404 di semua halaman selain beranda | *URL rewrite* belum diset ke **laravel5** (Langkah 5.3). |
| Halaman "403/404" padahal deploy sukses | Baris `root` di *Config file* belum diubah ke `.../current/public` (Langkah 5.4). |
| `open_basedir restriction in effect` | Matikan *Anti-XSS attack (open_basedir)* (Langkah 5.2). |
| Tampilan tanpa gaya / aset `http://` diblokir | Pastikan `APP_URL` di `shared/.env` memakai `https://`, lalu jalankan ulang workflow. |
| Chat hanya menjawab dari "data lokal" | `AI_API_KEY` kosong/salah atau kuota AI habis. Cek `shared/storage/logs/` (cari "KremesBot"). |

## Keamanan & biaya

- Rahasia hanya ada di `shared/.env` di server dan GitHub Secrets, **tidak** di repo.
- Port panel aaPanel hanya untuk **My IP**, dan aktifkan 2FA. Jika IP rumah/kantor berubah, perbarui aturan Security Group.
- Ganti API key AI yang pernah dibagikan lewat chat, lalu perbarui `shared/.env` dan jalankan ulang workflow.
- Aktifkan **AWS Budgets** (Billing → Budgets) dengan peringatan email. Biaya utama: EC2 t3.small + Elastic IP + storage 30 GB; cek perkiraannya di AWS Pricing Calculator untuk region yang dipilih.
- Backup: EC2 → Volumes → **Create snapshot** sebelum perubahan besar. Kode & data menu sudah aman di GitHub.
