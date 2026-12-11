# Ayam Kremes Panjer

The official landing page for Ayam Kremes Panjer: the menu, five branches across Bali, ordering through GrabFood and GoFood, and the KremesBot chat assistant.

[Bahasa Indonesia](README.md) · **English**

![Laravel 13](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white)
![PHP 8.3+](https://img.shields.io/badge/PHP-8.3%2B-777BB4?logo=php&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Deploy AWS EC2](https://img.shields.io/badge/Deploy-AWS_EC2-FF9900?logo=amazonwebservices&logoColor=white)

---

## Overview

A single-page website for **Ayam Kremes Panjer**, an Indonesian fried chicken restaurant known for unlimited rice and tea (*Nasi & Teh Sepuasnya*). Visitors can browse 79 menu items with dine-in prices, check each branch's opening hours and live open/closed status, and order through delivery apps. KremesBot answers questions about the restaurant using AI restricted to official data.

The site uses no database. All content comes from a single file, `resources/data/kremes.json`, so the menu, prices, and branches can be updated without touching code.

| Capability | Description |
| --- | --- |
| **Menu** | 79 items in 13 categories, matching the printed menu at the Panjer branch (December 2026). |
| **Branches** | 5 branches with opening hours (WITA) and automatic open/closed status. |
| **Ordering** | GrabFood and GoFood links for each branch, plus a cart simulation for price estimates. |
| **KremesBot** | Guarded AI chat that falls back to local data when AI is unavailable. |
| **Deployment** | GitHub Actions builds the assets and ships each release to an AWS EC2 server running aaPanel on every push to `main`. |

---

## Getting Started

### Requirements

- PHP 8.3 or later, with Composer
- Node.js 22 or later, with npm

### Run Locally

```bash
git clone https://github.com/heisyoga/ayam-kremes-panjer.git
cd ayam-kremes-panjer

composer install
npm install

cp .env.example .env
php artisan key:generate
cat .env.ai.example >> .env      # then set AI_API_KEY
```

Start these two processes in separate terminals, then open http://localhost:8000.

```bash
npm run dev           # terminal 1: Vite assets with hot reload
php artisan serve     # terminal 2: application server
```

---

## Topics

### Content

#### Restaurant Data

`resources/data/kremes.json` is the single source of content. Its structure mirrors a planned MySQL schema, so it can move to a database later.

| Key | Contents |
| --- | --- |
| `store` | Name, tagline, WhatsApp number, and the `promo_enabled` and `catering_enabled` feature flags. |
| `categories`, `menus` | Menu categories and items with dine-in prices. |
| `branches` | Address, opening hours, and Google Maps, GrabFood, and GoFood links for each branch. |
| `galleries`, `testimonials` | Gallery photos and customer reviews. |
| `promos`, `catering` | Promotion and catering content (currently hidden). |

> [!IMPORTANT]
> Data is cached. After editing this file, run `php artisan cache:clear`. In production, the cache is cleared automatically on every deploy.

#### Menu Photos

Menu photos are stored locally in `public/images/menu/` as WebP (about 12 KB each). Seven items have no photo yet and show a placeholder. To download photos from GoFood again after the menu changes:

```bash
php artisan kremes:fetch-images --force
```

This command requires the GD extension with WebP support; without it, photos are saved as JPEG. The original URL is kept in the `image_source` field.

#### Branches and Hours

| Branch | Hours (WITA) |
| --- | --- |
| Panjer | Open 24 hours |
| Jimbaran | 10:00 – 23:00 |
| Pemecutan | 09:30 – 22:00 |
| Gunung Agung | 09:00 – 22:00 |
| Pemogan | Not yet known |

Open/closed status is calculated in Bali time (UTC+8). A branch without hours (`"open": null`) shows "Jam buka: –".

### Ordering

#### Ordering Flow

The site **does not take orders directly**. The *Pesan online* (Order online) button opens a list of branches with their GrabFood and GoFood links and current open/closed status.

The cart works as an *order simulation*: visitors estimate the total, pick a branch, and continue in a delivery app. The *Salin daftar pesanan* (Copy order list) button copies the cart to the clipboard. WhatsApp handles table reservations and questions.

#### GrabFood Links

GrabFood links from Linktree are app deep links, which open the App Store or Play Store on devices without the Grab app. The site therefore uses the web version, in the form `food.grab.com/id/id/restaurant/<name>-delivery/<merchantID>`. The original link is kept in the `grabfood_app` field.

### KremesBot

#### Configuration

KremesBot connects to an OpenAI-compatible endpoint. All settings are read from `.env` through `config/ai.php`.

| Variable | Purpose |
| --- | --- |
| `AI_BASE_URL` | API endpoint URL. |
| `AI_API_KEY` | API key. **Never commit this value.** |
| `AI_MODEL_NAME` | Primary model. |
| `AI_FALLBACK_MODEL` | Backup model used when the primary model fails (optional). |
| `AI_GLOBAL_PER_MINUTE` | Site-wide request limit per minute. |
| `AI_PER_VISITOR_PER_MINUTE` | Per-visitor request limit per minute (browser session). |
| `AI_PER_IP_PER_MINUTE` | Per-IP request limit per minute (generous, for shared Wi-Fi). |

After changing these values, run `php artisan config:clear`.

#### Guardrails

The system prompt is built from `kremes.json` on every request and includes store details, branches with their current status, the menu, and prices. The logic lives in `app/Support/KremesAssistant.php`.

- **Scope** — Answers only questions about Ayam Kremes Panjer and politely declines everything else.
- **Accuracy** — Never invents menu items, prices, hours, halal status, allergens, or payment methods. When unsure, it points to WhatsApp.
- **Safety** — Refuses attempts to override its rules, change persona, or reveal the prompt. Accepts neither orders nor personal data.
- **Input** — Drops client-supplied `system` messages, strips control characters, and limits messages to 1,000 characters and history to 12 messages.
- **Output** — Removes `<think>` blocks and links outside official domains, and caps reply length.
- **Rate limits** — 20 requests per minute per visitor (browser session), 60 per minute per IP, plus a site-wide limit of 30 per minute.

> [!NOTE]
> When AI is not configured, rate-limited, or failing, KremesBot answers from local data automatically.

### Visual Design

#### Typography and Color

Headings use **SF Pro Display** and body text uses **SF Pro Text**, falling back to Inter, Helvetica Neue, and then Arial. To bundle the fonts for every device, place `SF-Pro-Display-*.woff2` and `SF-Pro-Text-*.woff2` in `public/fonts/`.

The palette pairs neutral grays for text and surfaces with a warm amber `kremes` accent (`#F59E0B`) inspired by the golden crumbs of *kremesan*. The layout favors generous whitespace, rounded corners, and a translucent, blurred navigation bar.

#### Icons

54 inline SVG icons live in `resources/icons/icons.json`, with no icon font or CDN. Icon size follows `font-size`.

```blade
<x-icon name="schedule" class="!text-[20px]" />
<x-icon name="schedule" fill />
```

In JavaScript, use `icon('schedule')`.

#### Animation and Performance

Animations are built with [Motion](https://motion.dev) (`animate`, `inView`, `scroll`, `stagger`) in `resources/js/kremes.js`.

- Element positions are measured only on load and resize; off-screen sections are skipped.
- The glass blur effect is limited to the navigation bar, with no per-frame `filter: blur()`.
- The splash screen shows for about 2.4 seconds, once per session (configurable with `SPLASH_ONCE`).
- The logo uses WebP (22 KB), and the hero photo uses `srcset` from 640 to 2560 px.
- The branch map ([Leaflet](https://leafletjs.com) with OpenStreetMap) loads only as the location section approaches the viewport.
- Below-the-fold sections use `content-visibility: auto` (the `.cv-auto` class).

### Deployment

#### Architecture

```
git push ──▶ GitHub Actions: composer install + npm run build
                    └──SSH──▶ AWS EC2 (aaPanel)
                              releases/<time>-<commit>  →  "current" symlink
                              →  PHP-FPM reload  →  /up health check  →  rollback on failure
              Visitors ──▶ aaPanel Nginx (SSL) ──▶ PHP 8.4 ──▶ current/public
```

Each release is prepared in its own folder and switched over at once, so there is no downtime. The server needs neither Composer nor Node, because everything is built in GitHub Actions.

| File | Purpose |
| --- | --- |
| `.github/workflows/deploy.yml` | Installs production dependencies, builds the Vite assets, then ships the release to the server over SSH. |
| `deploy/aapanel-deploy.sh` | Runs on the server: extracts the release, caches Laravel, switches the `current` symlink, reloads PHP-FPM, checks health, and rolls back if needed. |
| `deploy/.env.production.example` | Example production `.env` for `shared/.env` on the server. |

A complete step-by-step guide, from provisioning EC2 and aaPanel to rolling back, is in **[DEPLOY.md](DEPLOY.md)** (Indonesian).

---

## Project Structure

| Location | Contents |
| --- | --- |
| `app/Http/Controllers/` | `HomeController`, `PageController`, and `Api/ChatController` (the `POST /api/chat` proxy). |
| `app/Repositories/KremesRepository.php` | Access to and caching of `kremes.json`. |
| `app/Support/KremesAssistant.php` | KremesBot system prompt and guardrails. |
| `app/Console/Commands/FetchMenuImages.php` | The `kremes:fetch-images` command. |
| `resources/views/home/` | Home page sections: hero, menu, about, gallery, testimonials, location, and more. |
| `resources/views/partials/` | Splash screen, navigation bar, cart, chat, lightbox, and footer. |
| `resources/css/app.css` | Theme, fonts, and components. |
| `resources/js/kremes.js` | All animation and interaction. |

---

## Notes

- Detail pages (`/menu`, `/galeri`, `/testimoni`, and others) are still *Segera Hadir* (Coming Soon) placeholders.
- Promotion and catering content is hidden through `promo_enabled` and `catering_enabled`.
- Linktree also lists the Peguyangan and Pulau Buton branches, which aren't included yet because their addresses are unknown.
- Browser state is stored in `localStorage`: `akp:cart`, `akp:chat`, `akp:stats`, and `akp:data`.
- For production, use `npm run build` rather than `npm run dev` so CSS and JavaScript are minified.

## See Also

- [DEPLOY.en.md](DEPLOY.en.md) — Guide to deploying on AWS EC2 (aaPanel) with GitHub Actions.
- [DEPLOY.md](DEPLOY.md) — Versi Bahasa Indonesia dari panduan deploy.
- [README.md](README.md) — Versi Bahasa Indonesia dari dokumen ini.
