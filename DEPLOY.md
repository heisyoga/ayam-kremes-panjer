# Deploy Ayam Kremes Panjer: GitHub + Docker → AWS

Alurnya:

```
Laptop ──git push──▶ GitHub ──Actions: build image──▶ GHCR (registry GitHub)
                                   └─SSH──▶ AWS EC2: docker compose pull + up
                                             (Caddy: HTTPS otomatis → app: Nginx + PHP-FPM)
```

- **1 server EC2** dengan Docker Compose: murah dan sederhana untuk satu website restoran. Website tidak memakai database (data di `resources/data/kremes.json`).
- **Caddy** mengurus HTTPS (sertifikat Let's Encrypt otomatis & perpanjangan).
- **GitHub Actions**: setiap `git push` ke `main` → image dibangun → server memperbarui diri sendiri.

Yang dibutuhkan: akun **GitHub**, akun **AWS**, **domain** (mis. `ayamkremespanjer.com`) yang DNS-nya bisa diatur, dan di laptop: **Git** + **Docker Desktop**. (Windows: jalankan perintah di **WSL** atau **Git Bash**.)

---

## Langkah 1: Buat project Laravel lengkap (sekali saja)

Folder hasil zip ini masih berupa *overlay* (file khusus Ayam Kremes Panjer). Script berikut membuat project Laravel 13 lengkap + menggabungkan file ini, **cukup dengan Docker**:

```bash
unzip ayam-kremes-panjer-laravel.zip -d akp-overlay
bash akp-overlay/tools/init-project.sh ./ayam-kremes-panjer
cd ayam-kremes-panjer
```

Script ini: membuat Laravel 13, menimpa dengan file website, menggabungkan `.gitignore`, mengaktifkan *trusted proxies* (agar HTTPS benar di belakang Caddy), mengubah session/cache ke `file`, memasang `motion` + build aset uji, lalu `git commit` pertama.

## Langkah 2: Uji di laptop

```bash
# isi kunci AI di .env (salin baris AI_* dari .env.ai bila belum ada)
docker compose up --build
```

Buka **http://localhost:8080**. Cek: menu, peta, chat KremesBot. Hentikan dengan `Ctrl+C`.

## Langkah 3: Simpan ke GitHub

1. Di github.com → **New repository** → nama mis. `ayam-kremes-panjer` → **Private** → *Create* (tanpa README).
2. Di laptop:
   ```bash
   git remote add origin https://github.com/USERNAME/ayam-kremes-panjer.git
   git push -u origin main
   ```
3. Pastikan file rahasia **tidak** ikut: di GitHub tidak boleh ada `.env` atau `.env.ai`.

> Push pertama ini akan menjalankan workflow **Build & Deploy**: job *build* berhasil, job *deploy* gagal karena server belum ada. Itu normal; lanjutkan ke langkah 4.

## Langkah 4: Siapkan server AWS EC2

1. Masuk **AWS Console** → pilih region terdekat dengan pengunjung, mis. **Asia Pacific (Jakarta) `ap-southeast-3`** atau **Singapore `ap-southeast-1`**.
2. **EC2 → Launch instance**:
   - Name: `ayam-kremes-panjer`
   - AMI: **Ubuntu Server 24.04 LTS (x86_64)**
   - Instance type: **t3.small** (2 GB RAM). (Image dibangun untuk `amd64`; jangan pilih tipe ARM/Graviton seperti t4g.)
   - Key pair: **Create new key pair** → `akp-deploy` → tipe ED25519, format `.pem` → simpan baik-baik.
   - Network settings → Security group baru, izinkan:
     - **SSH (22)**: *My IP* saja
     - **HTTP (80)**: Anywhere
     - **HTTPS (443)**: Anywhere
   - Storage: **20 GB gp3**.
   - **Launch**.
3. **Elastic IP**: EC2 → Elastic IPs → *Allocate* → *Associate* ke instance tadi. Catat IP-nya (mis. `13.250.10.20`). IP ini tetap walau server di-restart.
4. Masuk ke server dari laptop:
   ```bash
   chmod 400 akp-deploy.pem
   ssh -i akp-deploy.pem ubuntu@13.250.10.20
   ```
5. Pasang Docker (di server):
   ```bash
   curl -fsSL https://get.docker.com | sudo sh
   sudo usermod -aG docker ubuntu
   exit        # keluar lalu ssh lagi agar grup docker aktif
   ```
6. Siapkan folder aplikasi & file rahasia (di server):
   ```bash
   sudo mkdir -p /opt/ayam-kremes-panjer && sudo chown ubuntu:ubuntu /opt/ayam-kremes-panjer
   cd /opt/ayam-kremes-panjer
   nano .env
   ```
   Isi dengan isi `deploy/.env.production.example`, lalu ubah:
   - `APP_IMAGE=ghcr.io/USERNAME/ayam-kremes-panjer` (huruf kecil semua)
   - `DOMAIN=ayamkremespanjer.com` dan `APP_URL=https://ayamkremespanjer.com`
   - `APP_KEY=`: isi dengan hasil perintah ini (jalankan di server):
     ```bash
     echo "base64:$(openssl rand -base64 32)"
     ```
   - `AI_API_KEY=`: kunci AI kamu

   Simpan (`Ctrl+O`, Enter, `Ctrl+X`), lalu amankan: `chmod 600 .env`.

## Langkah 5: Arahkan domain ke server

Di pengelola DNS domain (Cloudflare/Niagahoster/dll.), buat:

| Tipe | Nama | Isi |
|---|---|---|
| A | `@` | Elastic IP (mis. `13.250.10.20`) |
| A | `www` | Elastic IP yang sama |

Jika memakai Cloudflare, set **DNS only** (awan abu-abu) dulu agar Caddy bisa membuat sertifikat. Tunggu sampai `ping ayamkremespanjer.com` menunjuk ke IP tadi.

## Langkah 6: Hubungkan GitHub Actions ke server

1. Buat token untuk server menarik image (repo private):
   GitHub → **Settings (akun) → Developer settings → Personal access tokens → Tokens (classic) → Generate new token** → centang **`read:packages`** saja → beri masa berlaku → salin token.
2. Di repo GitHub → **Settings → Environments → New environment** → nama **`production`**. Lalu tambahkan **Environment secrets**:

| Secret | Isi |
|---|---|
| `EC2_HOST` | Elastic IP (mis. `13.250.10.20`) |
| `EC2_USER` | `ubuntu` |
| `EC2_SSH_KEY` | seluruh isi file `akp-deploy.pem` (termasuk baris BEGIN/END) |
| `GHCR_READ_TOKEN` | token `read:packages` dari langkah 6.1 |

> Agar GitHub Actions bisa SSH, Security Group port 22 harus mengizinkan IP GitHub. Pilihan paling sederhana: ubah aturan SSH menjadi **Anywhere (0.0.0.0/0)**. Server tetap aman karena hanya bisa dimasuki dengan file kunci `.pem`, bukan password.

## Langkah 7: Deploy pertama

Repo GitHub → **Actions → Build & Deploy → Run workflow** (atau `git push` apa saja ke `main`).

Setelah hijau ✅, buka **https://ayamkremespanjer.com**. Sertifikat HTTPS dibuat otomatis pada kunjungan pertama (±10–30 detik).

## Sehari-hari: memperbarui website

Ubah file (mis. menu di `resources/data/kremes.json`, foto di `public/images/`), lalu:

```bash
git add -A && git commit -m "Update menu" && git push
```

±3–5 menit kemudian website sudah terbarui. Cache data otomatis dibersihkan di setiap deploy.

## Perintah berguna (di server, folder `/opt/ayam-kremes-panjer`)

```bash
docker compose ps                     # status
docker compose logs -f app            # log aplikasi (Ctrl+C untuk keluar)
docker compose logs -f caddy          # log HTTPS / sertifikat
docker compose restart app            # restart aplikasi
nano .env && docker compose up -d     # ubah pengaturan (mis. AI key) lalu terapkan
```

**Rollback** ke versi sebelumnya: di GitHub → Actions → pilih run lama yang sukses → **Re-run all jobs**. Atau di server:
`APP_TAG=<commit-sha-lama> docker compose up -d`.

## Troubleshooting

| Gejala | Penyebab & solusi |
|---|---|
| Job *deploy* gagal `ssh: handshake failed / i/o timeout` | Secret `EC2_HOST`/`EC2_SSH_KEY` salah, atau Security Group port 22 tidak mengizinkan GitHub. |
| `denied` saat `docker compose pull` | `GHCR_READ_TOKEN` salah/kedaluwarsa, atau `APP_IMAGE` di `.env` tidak sama dengan nama repo (huruf kecil). |
| Container app langsung mati, log: `APP_KEY belum diisi` | Isi `APP_KEY` di `.env` server (langkah 4.6). |
| HTTPS gagal / *certificate* error | DNS belum mengarah ke Elastic IP, port 80/443 belum dibuka, atau Cloudflare masih *proxied*. Cek `docker compose logs caddy`. |
| Tampilan tanpa gaya / aset `http://` diblokir | Pastikan `APP_URL` memakai `https://` dan `bootstrap/app.php` berisi `trustProxies(at: "*")` (otomatis oleh `init-project.sh`). |
| Chat menjawab "data lokal" saja | `AI_API_KEY` kosong/salah, atau kuota AI habis. Cek `docker compose logs app | grep KremesBot`. |
| Menu tidak berubah setelah deploy | Pastikan perubahan sudah di-push; cache dibersihkan otomatis saat container start. |

## Keamanan & biaya

- File rahasia hanya di server (`/opt/ayam-kremes-panjer/.env`) dan GitHub Secrets, **tidak** di repo atau image.
- Ganti API key AI yang pernah dibagikan lewat chat, lalu perbarui `.env` di server.
- Aktifkan **AWS Budgets** (Billing → Budgets) dengan peringatan email agar biaya terpantau. Biaya utama: EC2 t3.small + Elastic IP + storage 20 GB; cek perkiraannya di AWS Pricing Calculator untuk region yang dipilih.
- Backup sederhana: EC2 → Volumes → **Create snapshot** sebelum perubahan besar. Kode & data menu sudah aman di GitHub.
