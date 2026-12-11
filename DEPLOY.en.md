# Deploy Ayam Kremes Panjer

A guide to publishing the website on AWS EC2 with aaPanel and GitHub Actions: Nginx, PHP 8.4, automatic HTTPS, and zero-downtime releases.

[Bahasa Indonesia](DEPLOY.md) · **English**

> [!TIP]
> To run the website on your laptop, see the [README](README.en.md). This document covers the production server only.

---

## Overview

Every push to `main` triggers GitHub Actions to install production dependencies and build the Vite assets. The release bundle is then sent to the server over SSH. There, `deploy/aapanel-deploy.sh` prepares the new release in its own folder, activates it through the `current` symlink, and checks site health. If the check fails, the server returns to the previous release automatically.

```
Laptop ──git push──▶ GitHub Actions
                        1. composer install --no-dev  +  npm run build
                        2. send the release bundle over SSH
                        3. deploy/aapanel-deploy.sh on EC2:
                           releases/<time>-<commit>  →  Laravel cache  →  "current" symlink
                           →  PHP-FPM reload  →  /up health check  →  rollback on failure
Visitors ──https──▶ aaPanel Nginx (Let's Encrypt SSL) ──▶ PHP 8.4 ──▶ current/public
```

| Principle | Description |
| --- | --- |
| **Build on GitHub** | The server needs neither Composer nor Node; it only receives the finished result. |
| **No downtime** | Each release is prepared in its own folder and switched over at once. |
| **Automatic rollback** | A failed `/up` health check restores the previous release without intervention. |
| **No database** | Content comes from `resources/data/kremes.json`, so MySQL is not needed. |

### Requirements

- A **GitHub** account and an **AWS** account
- A **domain** whose DNS settings you can change
- On your laptop: **Git** (on Windows, use **WSL** or **Git Bash**)

> [!NOTE]
> This guide uses the domain `ayamkremespanjer.com`. Replace it with your own domain in every step.

---

## Guide

Steps 1 to 8 are done once, when you first set up the server. After that, only pushing is needed (see [Updating the Website](#updating-the-website)).

### 1. Store the Project on GitHub

The repository already exists. If it doesn't:

1. On github.com, create a new repository named `ayam-kremes-panjer`, choose **Private**, then *Create* (without a README).
2. Run on your laptop:

   ```bash
   git remote add origin https://github.com/USERNAME/ayam-kremes-panjer.git
   git push -u origin main
   ```

3. Make sure `.env` and `.env.ai` are **not** on GitHub.

> [!WARNING]
> The first push runs the **Build & Deploy (aaPanel)** workflow right away. The build job succeeds, but the SSH step fails because the server doesn't exist yet. That's expected; continue to the next step.

### 2. Create the EC2 Server

1. Open the **AWS Console** and choose the region closest to your visitors, for example **Asia Pacific (Jakarta) `ap-southeast-3`** or **Singapore `ap-southeast-1`**.
2. **EC2 → Launch instance** with these settings:

   | Setting | Value |
   | --- | --- |
   | Name | `ayam-kremes-panjer` |
   | AMI | **Ubuntu Server 24.04 LTS** |
   | Instance type | **t3.small** (2 GB RAM, enough for aaPanel + Nginx + PHP) |
   | Key pair | **Create new key pair** → `akp-deploy`, type **ED25519**, format **.pem** |
   | Storage | **30 GB gp3** |

3. In the new security group, allow:

   | Port | Source |
   | --- | --- |
   | **SSH 22** | *Anywhere* (needed by GitHub Actions; login still requires the `.pem` file) |
   | **HTTP 80** | *Anywhere* |
   | **HTTPS 443** | *Anywhere* |

4. **Elastic IP**: EC2 → Elastic IPs → *Allocate* → *Associate* with the instance. Note the IP, for example `13.250.10.20`.
5. Connect from your laptop:

   ```bash
   chmod 400 akp-deploy.pem
   ssh -i akp-deploy.pem ubuntu@13.250.10.20
   ```

### 3. Install aaPanel

On the server, as root:

```bash
sudo -i
URL=https://www.aapanel.com/script/install_7.0_en.sh && if [ -f /usr/bin/curl ];then curl -ksSO "$URL" ;else wget --no-check-certificate -O install_7.0_en.sh "$URL";fi;bash install_7.0_en.sh aapanel
```

- Answer `y` when asked to install into `/www`.
- At the end, the installer shows the **panel address** (for example `https://13.250.10.20:12345/abcd1234`), **username**, and **password**. Save all three.
- Open the panel port in AWS: Security group → *Edit inbound rules* → *Add rule* → Custom TCP, panel port (for example `12345`), Source **My IP**.

After logging in to the panel:

1. When asked to choose a package, select **LNMP** → **Nginx** (latest stable) + **PHP 8.4**. **MySQL is not needed.** Click *One-click install* and wait for it to finish.
2. **App Store → Installed → PHP-8.4 → Setting**:
   - **Install extensions**: install **fileinfo** and **opcache**.
   - **Disabled functions**: remove **`putenv`**, **`proc_open`**, and **`proc_get_status`** (required by Laravel).
3. Enable **Google Authenticator (2FA)** under **Settings** to protect panel login.

### 4. Point the Domain to the Server

In your domain's DNS manager (Cloudflare, Niagahoster, and others):

| Type | Name | Value |
| --- | --- | --- |
| A | `@` | Elastic IP (for example `13.250.10.20`) |
| A | `www` | The same Elastic IP |

> [!IMPORTANT]
> If you use Cloudflare, set **DNS only** (grey cloud) first so the SSL certificate can be issued.

### 5. Create the Site in aaPanel

1. **Website → Add site**:
   - Domain: `ayamkremespanjer.com` and `www.ayamkremespanjer.com` (one per line)
   - Root directory: `/www/wwwroot/ayamkremespanjer.com`
   - PHP version: **PHP-84**
   - Database: **No**; FTP: **No**
2. Click the site name → **Site directory** → turn off **Anti-XSS attack (open_basedir)**. Release code lives in a symlinked subfolder.
3. **URL rewrite** → choose **laravel5** → *Save*. Its contents:

   ```nginx
   location / {
       try_files $uri $uri/ /index.php?$query_string;
   }
   ```

4. **Config file** → change the line `root /www/wwwroot/ayamkremespanjer.com;` to:

   ```nginx
   root /www/wwwroot/ayamkremespanjer.com/current/public;
   ```

   Save. The `current` folder is created automatically on the first deploy.
5. **SSL → Let's Encrypt** → tick both domains → *Apply* → enable **Force HTTPS**. If it fails, wait for DNS (step 4) to become active and try again.

### 6. Prepare Folders and Secrets

On the server, over SSH as `ubuntu`:

```bash
APP=/www/wwwroot/ayamkremespanjer.com
sudo mkdir -p $APP/releases $APP/shared/storage
sudo nano $APP/shared/.env
```

Fill it with the contents of `deploy/.env.production.example`, then change these values:

| Variable | Value |
| --- | --- |
| `APP_URL` | `https://ayamkremespanjer.com` |
| `APP_KEY` | Output of `echo "base64:$(openssl rand -base64 32)"` (run on the server) |
| `AI_API_KEY` | Your AI key |

Save (`Ctrl+O`, Enter, `Ctrl+X`). File permissions are set automatically during deploy.

### 7. Connect GitHub Actions to the Server

In the GitHub repository: **Settings → Environments → New environment** named **`production`**.

**Environment secrets:**

| Secret | Value |
| --- | --- |
| `SSH_HOST` | Elastic IP (for example `13.250.10.20`) |
| `SSH_USER` | `ubuntu` |
| `SSH_KEY` | The entire contents of `akp-deploy.pem`, including the `-----BEGIN…` and `-----END…` lines |

**Environment variables:**

| Variable | Value | Required? |
| --- | --- | --- |
| `DOMAIN` | `ayamkremespanjer.com` | Yes (for the health check) |
| `APP_DIR` | `/www/wwwroot/ayamkremespanjer.com` | Only if different |
| `PHP_BIN` | `/www/server/php/84/bin/php` | Only if using another PHP version (for example `.../83/bin/php`) |
| `PHP_FPM_RELOAD` | `/etc/init.d/php-fpm-84 reload` | Only if using another PHP version |

### 8. First Deploy

1. GitHub repository → **Actions → Build & Deploy (aaPanel) → Run workflow**.
2. Once the workflow is green, open **https://ayamkremespanjer.com**.
3. Check the menu and photos, the branch map, and the KremesBot chat.

The server folder structure after deploying:

```
/www/wwwroot/ayamkremespanjer.com/
├── current -> releases/20261211-a1b2c3d   ← active release
├── releases/                               ← the 5 most recent releases
└── shared/
    ├── .env                                ← secrets (never on GitHub)
    └── storage/                            ← sessions, cache, logs
```

---

## Topics

### Updating the Website

Edit the files you need (for example the menu in `resources/data/kremes.json` or photos in `public/images/`), then push:

```bash
git add -A && git commit -m "Update menu" && git push
```

The website updates in about 2–4 minutes. The menu data cache is cleared automatically on every deploy.

To change a setting such as `AI_API_KEY`, edit `shared/.env` on the server and re-run the workflow (Actions → *Run workflow*) so the configuration cache is refreshed too.

### Rollback

| Method | Steps |
| --- | --- |
| Via GitHub | Actions → pick a successful earlier run → **Re-run all jobs**. |
| Manually on the server | ```cd /www/wwwroot/ayamkremespanjer.com``` then ```sudo ln -sfn $PWD/releases/<old-release> current && sudo /etc/init.d/php-fpm-84 reload```. List releases with `ls -1t releases/`. |

### Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| *Set up SSH* or *Send* step fails: `Permission denied` / `timed out` | Wrong `SSH_KEY`, `SSH_HOST`, or `SSH_USER`, or the security group doesn't allow port 22 from *Anywhere*. |
| `PHP tidak ditemukan di /www/server/php/84/bin/php` | PHP 8.4 isn't installed in aaPanel. Set the `PHP_BIN` and `PHP_FPM_RELOAD` variables to match your version. |
| `Belum ada .../shared/.env` | Complete step 6. |
| `Call to undefined function putenv()` / `proc_open` | Remove those functions from PHP 8.4 *Disabled functions* (step 3), then re-run the workflow. |
| `Cek kesehatan gagal → kembali ke rilis sebelumnya` | The new release has an error and the site keeps the old version. Check `shared/storage/logs/` and `/www/wwwlogs/ayamkremespanjer.com.error.log`. |
| 404 on every page except the home page | *URL rewrite* isn't set to **laravel5** (step 5). |
| 403/404 even though the deploy succeeded | The `root` line isn't changed to `.../current/public` (step 5). |
| `open_basedir restriction in effect` | Turn off **Anti-XSS attack (open_basedir)** (step 5). |
| Unstyled page, or `http://` assets blocked | Make sure `APP_URL` in `shared/.env` uses `https://`, then re-run the workflow. |
| Chat only answers from local data | `AI_API_KEY` is empty or wrong, or the AI quota is exhausted. Check `shared/storage/logs/` (search for "KremesBot"). |

### Security and Cost

- Secrets live only in `shared/.env` on the server and in GitHub Secrets, **never** in the repository.
- Restrict the aaPanel port to **My IP** and enable 2FA. If your home or office IP changes, update the security group rule.
- Replace any AI API key that has been shared, then update `shared/.env` and re-run the workflow.
- Enable **AWS Budgets** (Billing → Budgets) with email alerts. The main costs are the EC2 t3.small instance, the Elastic IP, and 30 GB of storage.
- To back up, create a **snapshot** of the EC2 volume (EC2 → Volumes → *Create snapshot*) before major changes. Code and menu data are already safe on GitHub.

---

## See Also

- [README.en.md](README.en.md) — Running the project on your laptop and how the application is built.
- [DEPLOY.md](DEPLOY.md) — Versi Bahasa Indonesia dari panduan ini.
