/**
 * Ayam Kremes Panjer — interaksi & animasi (bahasa desain Apple).
 * Motion (framer-motion vanilla API): animate, inView, stagger.
 * Animasi berbasis scroll dihitung sendiri per frame agar halus & deterministik.
 *
 * State: window.__KREMES__ (Blade @json), localStorage 'akp:data' (override Admin),
 *        'akp:cart', 'akp:chat', 'akp:stats'.
 */
export function boot(M = {}, ICONS = window.__KREMES_ICONS__ || {}) {
    const { animate, inView, stagger } = M;
    const hasMotion = typeof animate === 'function';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = matchMedia('(pointer: fine)').matches;

    /* ------------------------------------------------------------------ utils */
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const rupiah = (n) => new Intl.NumberFormat('id-ID').format(Math.round(n || 0));
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const ls = {
        get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
        set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* mode privat */ } },
        del(k) { try { localStorage.removeItem(k); } catch { /* noop */ } },
    };
    const toEls = (t) => (typeof t === 'string' ? $$(t) : t instanceof Element ? [t] : [...(t || [])]);
    const last = (v) => (Array.isArray(v) ? v[v.length - 1] : v);
    const unit = (v, u) => (typeof v === 'number' ? v + u : v);

    function setFinal(el, kf) {
        const t = [];
        for (const [k, v0] of Object.entries(kf)) {
            const v = last(v0);
            if (k === 'x') t.push(`translateX(${unit(v, 'px')})`);
            else if (k === 'y') t.push(`translateY(${unit(v, 'px')})`);
            else if (k === 'scale' || k === 'scaleX' || k === 'scaleY') t.push(`${k}(${v})`);
            else if (k === 'rotate') t.push(`rotate(${unit(v, 'deg')})`);
            else if (['width', 'height', 'left'].includes(k)) el.style[k] = unit(v, 'px');
            else el.style[k] = v;
        }
        if (t.length) el.style.transform = t.join(' ');
    }
    /** animate() aman: tanpa Motion / reduced-motion → langsung ke state akhir. */
    function anim(target, kf, opts = {}) {
        if (hasMotion) {
            const o = reduce ? { duration: 0.001 } : opts;
            let ctrl;
            try { ctrl = animate(target, kf, o); } catch (e) { toEls(target).forEach((el) => setFinal(el, kf)); return Promise.resolve(); }
            // Batas waktu: jika browser menahan animasi (tab di latar, iframe), alur tetap jalan.
            const maxMs = ((o.duration ?? (o.type === 'spring' ? 1.2 : 0.5)) + (typeof o.delay === 'number' ? o.delay : o.delay ? 1.2 : 0)) * 1000 + 300;
            return Promise.race([Promise.resolve(ctrl), sleep(maxMs)]);
        }
        toEls(target).forEach((el) => setFinal(el, kf));
        return Promise.resolve();
    }
    const setNow = (el, kf) => (hasMotion ? animate(el, kf, { duration: 0 }) : setFinal(el, kf));
    function tween(from, to, opts) {
        if (hasMotion && !reduce) return animate(from, to, opts);
        opts.onUpdate?.(to);
        return Promise.resolve();
    }
    const onView = (el, cb, amount = 0.25) => {
        if (hasMotion && typeof inView === 'function') return inView(el, () => { cb(); }, { amount });
        cb();
    };
    const spring = (stiffness = 200, damping = 26, extra = {}) => ({ type: 'spring', stiffness, damping, ...extra });
    const stag = (d, o) => (hasMotion ? stagger(d, o) : 0);
    const EASE = [0.28, 0.11, 0.32, 1]; // kurva khas apple.com
    const EXPO = [0.16, 1, 0.3, 1];

    /* ------------------------------------------------------------------ data */
    const base = window.__KREMES__ || {};
    const override = ls.get('akp:data', null);
    const D = override ? { ...base, ...override, store: { ...(base.store || {}), ...(override.store || {}) } } : base;
    const S = D.store || {};
    const menus = D.menus || [];
    const cats = Object.fromEntries((D.categories || []).map((c) => [c.id, c]));
    const menuById = Object.fromEntries(menus.map((m) => [m.id, m]));
    const waUrl = (text = '') => `https://wa.me/${S.whatsapp || ''}${text ? '?text=' + encodeURIComponent(text) : ''}`;
    addEventListener('storage', (e) => { if (e.key === 'akp:data') location.reload(); });

    /* ------------------------------------------------------------------ binding info toko */
    $$('[data-store]').forEach((el) => { const v = S[el.dataset.store]; if (v != null && v !== '') el.textContent = v; });
    $$('[data-wa-link]').forEach((a) => (a.href = waUrl('Halo Ayam Kremes Panjer, saya mau bertanya.')));
    $$('[data-wa-reserve]').forEach((a) => (a.href = waUrl('Halo Ayam Kremes Panjer, saya mau reservasi meja.')));
    $$('[data-maps-link]').forEach((a) => (a.href = S.maps_url || '#'));
    $$('[data-tel-link]').forEach((a) => (a.href = 'tel:' + (S.phone || '')));
    $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
    $$('[data-store-href]').forEach((a) => { const v = S[a.dataset.storeHref]; if (v) a.href = v; else a.closest('li')?.remove(); });
    const prettyPhone = (p) => String(p || '').replace(/^\+?62/, '+62 ').replace(/(\d{3})(\d{4})(\d+)$/, '$1-$2-$3');
    $$('[data-store-phone]').forEach((el) => (el.textContent = prettyPhone(S.phone)));
    // Foto Tentang/Refill bisa diganti dari Admin (override)
    $$('[data-store-img]').forEach((img) => { const v = override?.store?.[img.dataset.storeImg]; if (v) img.src = v; });
    const heroBg = $('#hero-bg');
    // Hanya jika Admin mengganti foto hero; selain itu srcset responsif dari server dibiarkan.
    if (heroBg && override?.store?.hero_image && override.store.hero_image !== base.store?.hero_image) {
        heroBg.removeAttribute('srcset');
        heroBg.src = override.store.hero_image;
    }
    if (S.is_open === false) {
        $$('[data-open-label]').forEach((el) => (el.textContent = 'tutup sementara'));
        $$('[data-open-ping]').forEach((el) => el.remove());
        $$('[data-open-dot]').forEach((el) => el.classList.replace('bg-emerald-500', 'bg-chili-600'));
    }

    /* ------------------------------------------------------------------ glyph & foto */
    /** Ikon SVG inline dari resources/icons/icons.json (sama dengan <x-icon> di Blade). */
    const icon = (name, cls = '') => {
        const fill = /\bmsr-fill\b/.test(cls);
        let body = ICONS[name] || ICONS.image || '';
        let fillAttr = 'none';
        if (fill && ICONS[name + '_fill']) body = ICONS[name + '_fill'];
        else if (fill) fillAttr = 'currentColor';
        const c = cls.replace(/\bmsr-fill\b/, '').trim();
        return `<svg class="msr ${c}" viewBox="0 0 24 24" fill="${fillAttr}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
    };
    const GLYPH = { paket: 'rice_bowl', ayam: 'restaurant', ekstra: 'local_fire_department', minuman: 'emoji_food_beverage', outlet: 'storefront', customer: 'groups' };
    const glyph = (k) => icon(GLYPH[k] || 'restaurant');
    const kindOf = (m) => ({ 1: 'paket', 2: 'paket', 3: 'ayam', 4: 'ayam', 5: 'ayam', 6: 'ekstra', 7: 'ayam', 8: 'paket', 9: 'minuman' }[m.category_id] || 'paket');
    // Preview satu file menyimpan foto terpisah (#akp-img). Kartu hanya membawa kunci kecil (data-akp);
    // src data: dipasang langsung ke elemen setelah masuk DOM, jadi HTML tetap ringan dan
    // tetap tampil di viewer yang memblokir blob: URL.
    let IMGMAP = null;
    const dataCache = {};
    const dataSrc = (key) => {
        if (dataCache[key]) return dataCache[key];
        IMGMAP ??= JSON.parse(document.getElementById('akp-img')?.textContent || '{}');
        const b64 = IMGMAP[key];
        return b64 ? (dataCache[key] = 'data:image/webp;base64,' + b64) : '';
    };
    const hydrate = (root) => {
        (root.matches?.('img[data-akp]') ? [root] : root.querySelectorAll?.('img[data-akp]') || []).forEach((img) => {
            const src = dataSrc(img.dataset.akp);
            img.removeAttribute('data-akp');
            if (src) img.src = src; else img.remove();
        });
    };
    if (document.getElementById('akp-img')) {
        new MutationObserver((recs) => recs.forEach((r) => r.addedNodes.forEach((n) => n.nodeType === 1 && hydrate(n))))
            .observe(document.body, { childList: true, subtree: true });
    }
    // Foto (mis. dari GoFood) di atas placeholder: jika gagal dimuat, placeholder tetap tampil.
    const photo = (item, kind, alt) => {
        const u = item.image_url;
        const src = !u ? '' : u.startsWith('akp-img:') ? `data-akp="${esc(u.slice(8))}"`
            : `src="${esc(u)}"${item.image_srcset ? ` srcset="${esc(item.image_srcset)}" sizes="(min-width: 1024px) 60vw, 90vw"` : ''}`;
        return `<div class="ph ph-${kind}">${glyph(kind)}${src
            ? `<img ${src} alt="${esc(alt)}" class="absolute inset-0 z-[2] h-full w-full object-cover" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">`
            : ''}</div>`;
    };
    const CAT_ICON = { 1: 'rice_bowl', 2: 'bolt', 3: 'restaurant', 4: 'local_fire_department', 5: 'restaurant_menu', 6: 'local_fire_department', 7: 'dinner_dining', 8: 'lunch_dining', 9: 'bolt', 10: 'restaurant_menu', 11: 'restaurant', 12: 'local_cafe', 13: 'add' };
    const stars = (n, size = '!text-[16px]') => `<span class="inline-flex" aria-label="${n} dari 5 bintang">${[1, 2, 3, 4, 5].map((i) => icon('star', `msr-fill ${size} ${i <= n ? 'text-kremes-500' : 'text-line'}`)).join('')}</span>`;
    const spicy = (lvl) => (lvl > 0 ? `<span class="inline-flex items-center" title="Level pedas ${lvl}/3">${[1, 2, 3].map((i) => icon('local_fire_department', `msr-fill !text-[15px] ${i <= lvl ? 'text-chili-600' : 'text-line'}`)).join('')}</span>` : '');

    /* ------------------------------------------------------------------ toast */
    function toast(msg) {
        const root = $('#toast-root'); if (!root) return;
        const el = document.createElement('div');
        el.className = 'bg-white pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/70 py-2.5 pl-3 pr-5 text-[14px] font-medium shadow-[0_12px_40px_-8px_rgba(0,0,0,.25)]';
        el.innerHTML = msg;
        root.append(el);
        anim(el, { opacity: [0, 1], y: [-24, 0], scale: [0.9, 1] }, spring(380, 26));
        setTimeout(async () => { await anim(el, { opacity: 0, y: -12, scale: 0.96 }, { duration: 0.25, ease: EASE }); el.remove(); }, 2400);
    }
    const check = icon('check_circle', 'msr-fill !text-[20px] text-emerald-500');

    /* ================================================================== SPLASH */
    async function runSplash() {
        const sp = $('#splash');
        if (!sp) return;
        sp.style.animation = 'none';
        const done = () => { sp.remove(); document.body.classList.remove('is-locked'); };
        // Splash cukup sekali per sesi browser; kunjungan berikutnya langsung masuk.
        const SPLASH_ONCE = true;
        let seen = false;
        try { seen = SPLASH_ONCE && sessionStorage.getItem('akp:splash') === '1'; sessionStorage.setItem('akp:splash', '1'); } catch { /* mode privat */ }
        if (reduce || document.hidden || seen) { done(); return; }
        document.body.classList.add('is-locked');
        const logo = $('#splash-logo'), bg = $('#splash-bg'), cap = $('#splash-caption');
        // Transisi CSS + timer: tidak bergantung pada promise animasi, jadi tidak bisa "macet".
        const T = (el, css, ms, ease = 'cubic-bezier(.16,1,.3,1)') => {
            el.style.transition = `opacity ${ms}ms ${ease}, transform ${ms}ms ${ease}, filter ${ms}ms ${ease}`;
            Object.assign(el.style, css);
        };
        Object.assign(logo.style, { opacity: 0, transform: 'scale(.82)', filter: 'blur(12px)' });
        Object.assign(cap.style, { opacity: 0, transform: 'translateY(8px)' });
        void sp.offsetWidth;
        // 1) logo masuk + latar warna primer
        T(bg, { opacity: 1 }, 600, 'ease');
        await sleep(80);
        T(logo, { opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' }, 750);
        await sleep(650);
        T(cap, { opacity: 1, transform: 'none' }, 400);
        await sleep(450);
        // 2) primer → putih
        T(cap, { opacity: 0 }, 250, 'ease');
        T(bg, { opacity: 0 }, 550, 'ease');
        await sleep(600);
        // 3) logo + latar memudar ke halaman
        T(logo, { opacity: 0, transform: 'scale(1.08)', filter: 'blur(8px)' }, 450, 'ease');
        await sleep(120);
        T(sp, { opacity: 0 }, 480, 'ease');
        await sleep(500);
        done();
    }

    /* ================================================================== NAVBAR */
    function initNavbar() {
        const header = $('#site-header'), nav = $('#navbar');
        if (!header) return;
        let floating = null;
        const update = () => {
            const f = scrollY > 40;
            if (f === floating) return;
            const first = floating === null;
            floating = f;
            header.classList.toggle('is-floating', f);
            header.classList.toggle('on-dark', !f && !!$('[data-dark-hero]'));
            if (!first && f) anim(nav, { y: [-18, 0], scale: [0.96, 1] }, spring(260, 20));
        };
        addEventListener('scroll', update, { passive: true });
        update();

        // Indikator aktif yang meluncur di antara tautan navbar
        const links = $$('#navbar .nav-link');
        const indicator = $('#nav-indicator');
        let activeLink = null;
        const placeIndicator = (a, instant = false) => {
            if (!indicator) return;
            if (!a || !a.offsetWidth) { anim(indicator, { opacity: 0 }, { duration: 0.2 }); return; }
            const kf = { left: a.offsetLeft, width: a.offsetWidth, opacity: 1 };
            instant ? setFinal(indicator, kf) : anim(indicator, kf, spring(380, 32));
        };
        const setActive = (a) => {
            if (a === activeLink) return;
            activeLink = a;
            links.forEach((l) => l.classList.toggle('is-active', l === a));
            placeIndicator(a);
        };
        if ('IntersectionObserver' in window) {
            const secs = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
            const visible = new Set();
            const io = new IntersectionObserver((entries) => {
                entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
                const cur = secs.filter((sec) => visible.has(sec)).pop();
                setActive(cur ? links[secs.indexOf(cur)] : null);
            }, { rootMargin: '-40% 0px -55% 0px' });
            secs.forEach((sec) => io.observe(sec));
        }
        addEventListener('resize', () => placeIndicator(activeLink, true));
        document.fonts?.ready.then(() => placeIndicator(activeLink, true));

        const btn = $('#menu-toggle'), panel = $('#mobile-menu');
        if (!btn || !panel) return;
        const ic = $('[data-menu-icon]', btn);
        let open = false;
        const toggle = async (force) => {
            open = force ?? !open;
            btn.setAttribute('aria-expanded', open);
            if (ic) ic.innerHTML = icon(open ? 'close' : 'menu', '!text-[22px]');
            if (ic) anim(ic, { rotate: [open ? -90 : 90, 0], opacity: [0, 1] }, { duration: 0.3, ease: EXPO });
            if (open) {
                panel.classList.remove('hidden');
                anim(panel, { opacity: [0, 1], y: [-10, 0], scale: [0.98, 1] }, { duration: 0.35, ease: EXPO });
                anim($$('li', panel), { opacity: [0, 1], y: [-8, 0] }, { delay: stag(0.035), duration: 0.4, ease: EXPO });
            } else {
                await anim(panel, { opacity: 0, y: -8 }, { duration: 0.2, ease: EASE });
                panel.classList.add('hidden');
            }
        };
        btn.addEventListener('click', () => toggle());
        panel.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false); });
    }

    /* ================================================================== HERO */
    function prepHero() {
        if (!hasMotion || reduce) return;
        $$('[data-hero], [data-hero-line], #hero-bg').forEach((el) => (el.style.opacity = 0));
    }
    async function heroIntro() {
        // Foto latar: fade + zoom-out pelan (Ken Burns)
        anim('#hero-bg', { opacity: [0, 1], scale: [1.18, 1.04] }, { duration: 2.6, ease: EXPO });
        anim('[data-hero-line]', { opacity: [0, 1], y: [40, 0], filter: ['blur(14px)', 'blur(0px)'] }, { duration: 1.1, ease: EXPO, delay: stag(0.12, { startDelay: 0.25 }) });
        await anim('[data-hero]', { opacity: [0, 1], y: [24, 0] }, { duration: 1, ease: EXPO, delay: stag(0.1, { startDelay: 0.4 }) });
        $$('[data-count]', $('#top')).forEach(countUp);
        const cue = $('[data-scroll-cue]');
        if (cue && hasMotion && !reduce) animate(cue, { y: [0, 5, 0] }, { duration: 1.8, repeat: Infinity, ease: 'easeInOut' });
    }

    /* ================================================================== MESIN SCROLL */
    function initScrollScenes() {
        const hero = $('#top'), heroWrap = $('#hero-bg-wrap'), heroContent = $('#hero-content'), heroShade = $('#hero-shade');
        const parallax = $$('[data-parallax]');

        // Teks pernyataan: kata demi kata
        const statement = $('#statement');
        let words = [], lit = -1;
        if (statement) {
            statement.innerHTML = statement.textContent.trim().split(/\s+/).map((w) => `<span data-word style="color:#d2d2d7;transition:color .25s">${esc(w)}</span>`).join(' ');
            words = $$('[data-word]', statement);
        }

        // Scrollytelling keunggulan (hanya opacity + transform: murah untuk GPU)
        const pillarSec = $('#keunggulan');
        const pillars = $$('[data-pillar]');
        pillars.forEach((el) => (el.style.willChange = 'transform, opacity'));
        const steps = $$('#pillar-steps [data-step]');
        const bar = $('#pillar-progress');
        let activeStep = -1;

        // Posisi diukur hanya saat load/resize — tidak ada getBoundingClientRect per frame.
        const G = { vh: 0, heroH: 0, par: [], st: null, pil: null };
        const docTop = (el) => el.getBoundingClientRect().top + scrollY;
        const measure = () => {
            G.vh = innerHeight;
            G.heroH = hero?.offsetHeight || 0;
            G.par = parallax.map((el) => ({ el, top: docTop(el.parentElement), h: el.parentElement.offsetHeight, k: +el.dataset.parallax || 0, last: '' }));
            G.st = statement ? { top: docTop(statement), h: statement.offsetHeight } : null;
            G.pil = pillarSec ? { top: docTop(pillarSec), h: pillarSec.offsetHeight } : null;
        };
        const set = (el, prop, v) => { if (el._v?.[prop] !== v) { (el._v ||= {})[prop] = v; el.style[prop] = v; } };

        const frame = () => {
            const y = scrollY, vh = G.vh;
            // 1) Hero: hanya selama hero masih terlihat
            if (hero && heroWrap && y <= G.heroH + 40) {
                const p = clamp(y / G.heroH);
                set(heroWrap, 'transform', `translate3d(0,${(p * G.heroH * 0.35).toFixed(1)}px,0)`);
                set(heroContent, 'transform', `translate3d(0,${(p * -60).toFixed(1)}px,0)`);
                set(heroContent, 'opacity', (1 - p * 1.4).toFixed(3));
                set(heroShade, 'opacity', (p * 0.6).toFixed(3));
            }
            // 2) Parallax kecil
            for (const o of G.par) {
                if (y + vh < o.top - 100 || y > o.top + o.h + 100) continue;
                const p = clamp((y + vh - o.top) / (vh + o.h));
                set(o.el, 'translate', `0 ${((p - 0.5) * o.k).toFixed(1)}px`);
            }
            // 3) Kalimat yang "menyala" — ubah hanya kata yang berganti status
            if (G.st && y + vh > G.st.top - 100 && y < G.st.top + G.st.h + vh) {
                const p = clamp((y + vh * 0.85 - G.st.top) / (G.st.h + vh * 0.35));
                const n = Math.round(p * words.length);
                if (n !== lit) {
                    const a = Math.min(n, lit < 0 ? 0 : lit), b = Math.max(n, lit < 0 ? words.length : lit);
                    for (let i = a; i < b; i++) words[i].style.color = i < n ? '#1d1d1f' : '#d2d2d7';
                    lit = n;
                }
            }
            // 4) Tiga keunggulan (section dipin)
            if (G.pil && pillars.length && y + vh > G.pil.top && y < G.pil.top + G.pil.h) {
                const p = clamp((y - G.pil.top) / (G.pil.h - vh));
                const pos = p * pillars.length;
                pillars.forEach((el, i) => {
                    const d = pos - (i + 0.5);
                    const a = clamp(1 - Math.abs(d) * 1.6);
                    set(el, 'opacity', a.toFixed(3));
                    set(el, 'transform', `translate3d(0,${(-d * 70).toFixed(1)}px,0) scale(${lerp(0.94, 1, a).toFixed(3)})`);
                    set(el, 'visibility', a < 0.01 ? 'hidden' : 'visible');
                });
                const idx = Math.min(pillars.length - 1, Math.floor(pos));
                if (idx !== activeStep) {
                    activeStep = idx;
                    steps.forEach((s, i) => {
                        s.style.color = i === idx ? '#fff' : '';
                        s.firstElementChild.style.width = i === idx ? '3.5rem' : '';
                    });
                }
                if (bar) set(bar, 'transform', `scaleX(${p.toFixed(3)})`);
            }
        };
        let ticking = false;
        const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); } };
        const remeasure = () => { measure(); frame(); };
        addEventListener('scroll', onScroll, { passive: true });
        addEventListener('resize', remeasure);
        addEventListener('load', remeasure);
        if ('ResizeObserver' in window) {
            let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(remeasure, 120); }).observe(document.body);
        }
        measure();
        frame();
    }

    /* ================================================================== REVEAL */
    function prepReveal(root = document) {
        if (!hasMotion || reduce) return;
        $$('[data-motion]', root).forEach((el) => (el.style.opacity = 0));
        $$('[data-stagger]', root).forEach((c) => [...c.children].forEach((el) => (el.style.opacity = 0)));
    }
    function reveal(root = document) {
        if (!hasMotion || reduce) {
            $$('[data-motion], [data-stagger] > *', root).forEach((el) => (el.style.opacity = 1));
            $$('[data-count]', root).forEach(countUp);
            return;
        }
        $$('[data-motion]', root).forEach((el) => onView(el, () => {
            const dir = { left: { x: [60, 0] }, right: { x: [-60, 0] }, zoom: { scale: [0.92, 1] } }[el.dataset.motion] || { y: [40, 0] };
            animate(el, { opacity: [0, 1], ...dir }, { duration: 0.9, ease: EXPO, delay: +(el.dataset.delay || 0) });
        }, 0.2));
        $$('[data-stagger]', root).forEach((c) => onView(c, () => {
            animate([...c.children], { opacity: [0, 1], y: [50, 0], scale: [0.97, 1] }, { duration: 1, ease: EXPO, delay: stagger(0.08) });
        }, 0.12));
        $$('[data-count]', root).forEach((el) => { if (!el.closest('#top')) onView(el, () => countUp(el), 0.6); });
    }
    function countUp(el) {
        if (el.dataset.counted) return;
        el.dataset.counted = 1;
        tween(+(el.dataset.countFrom || 0), +el.dataset.count, { duration: 1.6, ease: EXPO, onUpdate: (v) => (el.textContent = Math.round(v)) });
    }
    /** Kartu dalam rak masuk dari kanan. */
    function revealShelf(shelf, again = false) {
        const all = [...shelf.children];
        if (!hasMotion || reduce) { all.forEach((c) => (c.style.opacity = 1)); return; }
        // Hanya kartu yang terlihat (±6) yang dianimasikan; sisanya langsung tampil.
        const cards = all.slice(0, 6);
        all.slice(6).forEach((c) => (c.style.opacity = 1));
        cards.forEach((c) => (c.style.opacity = 0));
        const go = () => animate(cards, { opacity: [0, 1], x: [80, 0] }, { duration: 0.8, ease: EXPO, delay: stagger(0.06) });
        again ? go() : onView(shelf, go, 0.15);
    }
    function initShelfPaddles() {
        document.addEventListener('click', (e) => {
            const b = e.target.closest('[data-shelf-prev], [data-shelf-next]');
            if (!b) return;
            const shelf = $('#' + (b.dataset.shelfPrev || b.dataset.shelfNext));
            const card = shelf?.firstElementChild;
            if (!card) return;
            const step = (card.getBoundingClientRect().width + 20) * (innerWidth < 640 ? 1 : 2);
            shelf.scrollBy({ left: b.dataset.shelfPrev ? -step : step, behavior: 'smooth' });
        });
    }

    /* ------------------------------------------------------------------ segmented control */
    function initSegmented(seg, onChange) {
        const thumb = $('.seg-thumb', seg);
        const btns = $$('button', seg);
        const place = (b, instant) => {
            const kf = { left: b.offsetLeft, width: b.offsetWidth };
            instant ? setFinal(thumb, kf) : anim(thumb, kf, spring(420, 34));
        };
        const select = (b, instant = false) => {
            btns.forEach((x) => x.setAttribute('aria-pressed', x === b));
            place(b, instant);
            if (!instant) onChange?.(b.dataset.value);
        };
        seg.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.getAttribute('aria-pressed') !== 'true') select(b); });
        const init = () => place(btns.find((b) => b.getAttribute('aria-pressed') === 'true') || btns[0], true);
        init();
        addEventListener('resize', init);
        document.fonts?.ready.then(init);
        return { init };
    }

    /* ================================================================== MENU */
    function menuCard(m) {
        const kind = kindOf(m), sold = !m.is_available;
        return `<article class="tile tile-shadow flex w-[78vw] max-w-[330px] flex-col sm:w-[330px]">
          <div class="px-7 pt-7">
            <p class="flex items-center gap-1 text-[12px] font-semibold ${m.is_menu_murah ? 'text-kremes-700' : 'text-ink-3'}">${m.is_menu_murah ? icon('sell', '!text-[14px]') + 'Menu Murah' : esc(m.section || cats[m.category_id]?.name || '')}</p>
            <h3 class="t-card mt-1">${esc(m.name)}</h3>
            <p class="mt-2 min-h-[3em] text-[15px] leading-snug text-ink-2">${esc(m.description)}</p>
          </div>
          <div class="relative mx-4 mt-5 aspect-square overflow-hidden rounded-[18px] bg-white" data-thumb>
            ${photo(m, kind, m.name)}
            ${sold ? `<div class="absolute inset-0 z-[3] grid place-items-center bg-white/75"><span class="inline-flex items-center gap-1 rounded-full bg-ink py-1 pl-2 pr-3 text-[12px] font-semibold text-white">${icon('block', '!text-[14px]')}Habis</span></div>` : ''}
          </div>
          <div class="flex items-center justify-between gap-3 px-7 pb-6 pt-5">
            <div>
              <p class="text-[17px] font-semibold tracking-tight">Rp${rupiah(m.price)}</p>
              ${spicy(m.spicy_level)}
            </div>
            <button type="button" data-add="${m.id}" ${sold ? 'disabled' : ''} class="grid h-10 w-10 place-items-center rounded-full bg-chili-600 text-white transition hover:bg-chili-700 active:scale-90 disabled:bg-fill-2 disabled:text-ink-3" aria-label="Tambah ${esc(m.name)} ke keranjang">
              ${icon('add', 'msr-bold !text-[22px]')}
            </button>
          </div>
        </article>`;
    }
    function initMenu() {
        const shelf = $('#menu-shelf'); if (!shelf) return;
        const tabs = $('#menu-tabs');
        const catList = (D.categories || []).filter((c) => menus.some((m) => m.category_id === c.id));
        if (tabs) tabs.insertAdjacentHTML('beforeend', catList.map((c, i) => `<button type="button" data-value="${c.id}" class="inline-flex items-center gap-1.5" aria-pressed="${i === 0}">${icon(CAT_ICON[c.id] || 'restaurant', '!text-[17px]')}${esc(c.name)}</button>`).join(''));
        const pick = (f) => menus.filter((m) => String(m.category_id) === String(f));
        const render = (f) => { shelf.innerHTML = pick(f).map(menuCard).join(''); };
        render(catList[0]?.id);
        revealShelf(shelf);
        const seg = $('[data-segmented="menu"]');
        seg && initSegmented(seg, async (f) => {
            const old = [...shelf.children];
            old.slice(6).forEach((c) => (c.style.opacity = 0));
            await anim(old.slice(0, 6), { opacity: 0, x: -30 }, { duration: 0.2, ease: EASE });
            render(f);
            shelf.scrollTo({ left: 0 });
            revealShelf(shelf, true);
        });
    }

    /* ================================================================== KERANJANG */
    // Versi data menu: keranjang lama (menu dummy) dikosongkan saat menu diganti ke data GoFood.
    if (ls.get('akp:cart-v', 0) !== 2) { ls.del('akp:cart'); ls.set('akp:cart-v', 2); }
    let cart = ls.get('akp:cart', []).filter((it) => menuById[it.id]);
    const cartCount = () => cart.reduce((a, it) => a + it.qty, 0);
    const cartTotal = () => cart.reduce((a, it) => a + it.qty * (menuById[it.id]?.price || 0), 0);
    const saveCart = () => ls.set('akp:cart', cart);

    function updateBadge(bounce = false) {
        const n = cartCount(), badge = $('#cart-count');
        if (!badge) return;
        badge.textContent = n > 99 ? '99+' : n;
        badge.style.visibility = n ? 'visible' : 'hidden';
        anim(badge, { scale: bounce ? [1.5, 1] : n ? 1 : 0 }, spring(500, bounce ? 14 : 30));
        $('#cart-count-label').textContent = `${n} item`;
        const total = $('#cart-total');
        const prev = +(total.dataset.v || 0), next = cartTotal();
        total.dataset.v = next;
        tween(prev, next, { duration: 0.5, ease: EXPO, onUpdate: (v) => (total.textContent = rupiah(v)) });
        $('#cart-empty').classList.toggle('hidden', n > 0);
        $('#checkout-form').classList.toggle('hidden', n === 0);
    }
    function cartItemHTML(it) {
        const m = menuById[it.id];
        return `<li data-cart-id="${m.id}" class="py-5">
          <div class="flex gap-4">
            <div class="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-[14px]">${photo(m, kindOf(m), m.name)}</div>
            <div class="min-w-0 flex-1">
              <div class="flex items-start justify-between gap-3">
                <p class="text-[17px] font-semibold leading-tight tracking-tight">${esc(m.name)}</p>
                <p data-line-total class="shrink-0 text-[17px] font-semibold">Rp${rupiah(m.price * it.qty)}</p>
              </div>
              <div class="mt-3 flex items-center justify-between">
                <div class="stepper">
                  <button type="button" data-qty="-1" aria-label="Kurangi">${icon(it.qty > 1 ? 'remove' : 'delete', '!text-[18px]')}</button>
                  <span data-qty-val class="w-7 text-center text-[15px] font-semibold">${it.qty}</span>
                  <button type="button" data-qty="1" aria-label="Tambah">${icon('add', '!text-[18px]')}</button>
                </div>
                <button type="button" data-remove class="icon-btn !h-8 !w-8 !bg-transparent text-chili-600 hover:!bg-red-50" aria-label="Hapus ${esc(m.name)}">${icon('delete', '!text-[20px]')}</button>
              </div>
            </div>
          </div>
          <label class="mt-3 flex items-center gap-2 rounded-[12px] border border-line px-3 focus-within:border-kremes-600">${icon('edit_note', '!text-[20px] text-ink-3')}<input data-note class="min-h-[40px] flex-1 bg-transparent text-[14px] outline-none" placeholder="Catatan (mis. sambal dipisah)" value="${esc(it.note || '')}" maxlength="120"></label>
        </li>`;
    }
    function renderCart() { $('#cart-items').innerHTML = cart.map(cartItemHTML).join(''); updateBadge(); }

    function flyToCart(fromEl) {
        const btn = $('#cart-button');
        const bump = () => { updateBadge(true); anim(btn, { scale: [1, 1.25, 1], rotate: [0, -10, 0] }, { duration: 0.5, ease: EASE }); };
        if (!fromEl || !hasMotion || reduce) { bump(); return; }
        const a = fromEl.getBoundingClientRect(), b = btn.getBoundingClientRect();
        const dot = document.createElement('span');
        dot.style.cssText = `position:fixed;left:${a.left + a.width / 2 - 9}px;top:${a.top + a.height / 2 - 9}px;width:18px;height:18px;border-radius:99px;background:#DC2626;z-index:300;pointer-events:none;box-shadow:0 6px 16px rgba(220,38,38,.45)`;
        document.body.append(dot);
        const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
        anim(fromEl, { scale: [0.85, 1] }, spring(500, 15));
        anim(dot, { x: [0, dx * 0.45, dx], y: [0, Math.min(dy, 0) - 90, dy], scale: [1, 1.15, 0.4] }, { duration: 0.75, ease: 'easeInOut', times: [0, 0.45, 1] })
            .then(() => { dot.remove(); bump(); });
    }
    function addToCart(id, fromEl) {
        const m = menuById[id];
        if (!m || !m.is_available) return;
        const it = cart.find((x) => x.id === m.id);
        it ? it.qty++ : cart.push({ id: m.id, qty: 1, note: '' });
        saveCart(); renderCart(); flyToCart(fromEl);
        toast(`${check}<span>${esc(m.name)} masuk simulasi</span>`);
    }

    function initCart() {
        const drawer = $('#cart-drawer'), overlay = $('#cart-overlay');
        if (!drawer) return;
        let open = false;
        const openCart = async () => {
            if (open) return; open = true;
            document.body.classList.add('is-locked');
            overlay.classList.remove('hidden');
            drawer.setAttribute('aria-hidden', 'false');
            anim(overlay, { opacity: [0, 1] }, { duration: 0.35, ease: EASE });
            await anim(drawer, { x: ['110%', '0%'] }, spring(300, 34));
            anim($$('#cart-items > li'), { opacity: [0, 1], y: [16, 0] }, { delay: stag(0.05), duration: 0.5, ease: EXPO });
        };
        const closeCart = async () => {
            if (!open) return; open = false;
            drawer.setAttribute('aria-hidden', 'true');
            anim(overlay, { opacity: 0 }, { duration: 0.3, ease: EASE });
            await anim(drawer, { x: '110%' }, { duration: 0.4, ease: [0.4, 0, 1, 1] });
            overlay.classList.add('hidden');
            document.body.classList.remove('is-locked');
        };
        $('#cart-button').addEventListener('click', openCart);
        $('#cart-close').addEventListener('click', closeCart);
        overlay.addEventListener('click', closeCart);
        drawer.addEventListener('click', (e) => { if (e.target.closest('[data-close-cart]')) closeCart(); });
        addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCart(); });
        document.addEventListener('click', (e) => { const add = e.target.closest('[data-add]'); if (add) addToCart(+add.dataset.add, add); });

        const ul = $('#cart-items');
        ul.addEventListener('click', async (e) => {
            const li = e.target.closest('[data-cart-id]'); if (!li) return;
            const id = +li.dataset.cartId, it = cart.find((x) => x.id === id); if (!it) return;
            const q = e.target.closest('[data-qty]');
            if (q) {
                it.qty += +q.dataset.qty;
                if (it.qty > 0) {
                    saveCart();
                    const val = $('[data-qty-val]', li);
                    val.textContent = it.qty;
                    $('[data-qty="-1"] .msr', li).outerHTML = icon(it.qty > 1 ? 'remove' : 'delete', '!text-[18px]');
                    anim(val, { y: [+q.dataset.qty > 0 ? 8 : -8, 0], opacity: [0, 1] }, { duration: 0.3, ease: EXPO });
                    $('[data-line-total]', li).textContent = 'Rp' + rupiah(it.qty * menuById[id].price);
                    updateBadge();
                    return;
                }
            }
            if (q || e.target.closest('[data-remove]')) {
                cart = cart.filter((x) => x.id !== id);
                saveCart();
                await anim(li, { opacity: 0, x: 40 }, { duration: 0.25, ease: EASE });
                await anim(li, { height: 0, paddingTop: 0, paddingBottom: 0 }, { duration: 0.3, ease: EASE });
                li.remove();
                updateBadge();
            }
        });
        ul.addEventListener('input', (e) => {
            if (!e.target.matches('[data-note]')) return;
            const it = cart.find((x) => x.id === +e.target.closest('[data-cart-id]').dataset.cartId);
            if (it) { it.note = e.target.value; saveCart(); }
        });

        // Simulasi pesanan: tidak ada checkout di web — lanjut ke GrabFood / GoFood cabang pilihan.
        const form = $('#checkout-form');
        const main = branches.find((b) => b.is_main) || branches[0] || {};
        fillBranchSelect(form.branch, main.id);
        const syncApps = () => {
            const b = branches.find((x) => x.id === form.branch.value) || main;
            $$('[data-app]', form).forEach((a) => {
                const url = b[a.dataset.app];
                a.href = url || '#';
                a.classList.toggle('hidden', !url);
                a.setAttribute('aria-label', `${a.textContent.trim()} — Cabang ${b.name}`);
            });
        };
        form.addEventListener('change', (e) => { if (e.target.name === 'branch') { syncApps(); anim($$('[data-app]', form), { scale: [0.94, 1] }, spring(500, 20)); } });
        syncApps();
        const orderText = () => {
            const b = branches.find((x) => x.id === form.branch.value) || main;
            return [
                `Pesanan Ayam Kremes Panjer — Cabang ${b.name || ''}`,
                ...cart.map((it) => { const m = menuById[it.id]; return `- ${m.name} x${it.qty}${it.note ? ` (${it.note})` : ''}`; }),
                `Estimasi (harga makan di tempat, cabang Panjer): Rp${rupiah(cartTotal())}`,
            ].join('\n');
        };
        $$('[data-app]', form).forEach((a) => a.addEventListener('click', () => {
            const stats = ls.get('akp:stats', {}), today = new Date().toISOString().slice(0, 10);
            stats[today] = (stats[today] || 0) + 1;
            ls.set('akp:stats', stats); // dipakai dashboard admin (simulasi klik pesanan)
            navigator.clipboard?.writeText(orderText()).catch(() => {});
        }));
        $('#cart-copy').addEventListener('click', async () => {
            const text = orderText();
            try { await navigator.clipboard.writeText(text); }
            catch {
                const ta = Object.assign(document.createElement('textarea'), { value: text });
                ta.style.cssText = 'position:fixed;opacity:0'; document.body.append(ta); ta.select();
                try { document.execCommand('copy'); } catch { /* noop */ }
                ta.remove();
            }
            toast(`${check}<span>Daftar pesanan disalin — tempel di catatan aplikasi.</span>`);
        });
        renderCart();
    }

    /* ================================================================== PROMO & KATERING */
    const promoIcon = (p) => {
        const t = `${p.badge_text} ${p.title}`.toLowerCase();
        return /mahasiswa|kampus/.test(t) ? 'school' : /malam|begadang/.test(t) ? 'bedtime' : /rombongan|berempat|teman/.test(t) ? 'groups' : 'sell';
    };
    function initPromos() {
        const shelf = $('#promo-shelf'); if (!shelf) return;
        shelf.innerHTML = (D.promos || []).map((p, i) => `
          <article class="tile tile-shadow relative flex w-[78vw] max-w-[400px] flex-col overflow-hidden p-8 sm:w-[400px] ${i === 0 ? 'bg-ink text-white' : ''}">
            <p class="relative flex items-center gap-1.5 text-[12px] font-semibold ${i === 0 ? 'text-kremes-400' : 'text-kremes-700'}">${icon(promoIcon(p), '!text-[17px]')}${esc(p.badge_text)}</p>
            <h3 class="t-title relative mt-1">${esc(p.title)}</h3>
            <p class="relative mt-3 flex-1 text-[15px] leading-relaxed ${i === 0 ? 'text-white/65' : 'text-ink-2'}">${esc(p.description)}</p>
            <div class="relative mt-8 flex items-end justify-between gap-3">
              <p class="font-display text-[34px] font-semibold leading-none tracking-tight">Rp${rupiah(p.discount_price)}</p>
              <a href="#lokasi" data-order class="btn-pill btn-pill-sm !min-h-[36px] !px-4 !text-[14px]">Pesan online</a>
            </div>
          </article>`).join('');
        revealShelf(shelf);
    }
    function initCatering() {
        const form = $('#catering-form'); if (!form) return;
        const cfg = D.catering || { min_portion: 10, packages: [] };
        const min = cfg.min_portion || 10;
        $$('[data-catering-min]').forEach((el) => (el.textContent = min));
        $('#catering-packages').innerHTML = cfg.packages.map((p, i) => `
          <label class="choice relative">
            <input type="radio" name="pkg" value="${esc(p.id)}" ${i === 0 ? 'checked' : ''}>
            <span class="choice-body">
              <span class="flex items-baseline justify-between gap-3"><span class="flex items-center gap-2 text-[17px] font-semibold">${icon(i === 0 ? 'lunch_dining' : 'dinner_dining', '!text-[20px] text-kremes-700')}${esc(p.name)}</span><span class="text-[15px]">Rp${rupiah(p.price)}<span class="text-ink-3">/porsi</span></span></span>
              <span class="mt-1 block text-[13px] text-ink-2">${esc(p.items)}</span>
            </span>
          </label>`).join('');
        const qty = $('#catering-qty'), range = $('#catering-range'), date = $('#catering-date'), total = $('#catering-total'), note = $('#catering-note');
        qty.min = min; range.min = min;
        date.min = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
        let shown = 0;
        const pkgNow = () => cfg.packages.find((p) => p.id === form.pkg.value) || cfg.packages[0];
        const calc = () => {
            const q = Math.max(0, Math.floor(+qty.value || 0));
            const sum = (pkgNow()?.price || 0) * q;
            const from = shown; shown = sum;
            tween(from, sum, { duration: 0.6, ease: EXPO, onUpdate: (v) => (total.textContent = rupiah(v)) });
            note.textContent = q < min ? `Minimal ${min} porsi` : `${q} porsi × Rp${rupiah(pkgNow()?.price)}`;
            note.classList.toggle('!text-chili-600', q < min);
        };
        qty.addEventListener('input', () => { range.value = qty.value; calc(); });
        range.addEventListener('input', () => { qty.value = range.value; calc(); });
        form.addEventListener('change', (e) => { if (e.target.name === 'pkg') { calc(); anim(e.target.nextElementSibling, { scale: [0.98, 1] }, spring(500, 20)); } });
        $$('[data-portion]', form).forEach((b) => b.addEventListener('click', () => {
            qty.value = Math.max(min, (+qty.value || 0) + +b.dataset.portion); range.value = qty.value; calc();
            anim(qty, { scale: [1.15, 1] }, spring(500, 18));
        }));
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const q = Math.floor(+qty.value || 0);
            if (q < min) { anim(qty.parentElement, { x: [0, -6, 6, -4, 4, 0] }, { duration: 0.4 }); return; }
            const p = pkgNow();
            const tgl = date.value ? new Date(date.value + 'T00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '(belum ditentukan)';
            const msg = `*Permintaan Katering — ${S.name || 'Ayam Kremes Panjer'}*\n\nPaket: ${p.name}\nIsi: ${p.items}\nJumlah: ${q} porsi × Rp${rupiah(p.price)}\nTanggal acara: ${tgl}\n*Estimasi total: Rp${rupiah(q * p.price)}*\n\nMohon info ketersediaan dan ongkos kirimnya. Terima kasih.`;
            window.open(waUrl(msg), '_blank', 'noopener');
        });
        calc();
    }

    /* ================================================================== GALERI */
    const galleries = D.galleries || [];
    const gKind = (g) => {
        const t = g.title.toLowerCase();
        if (g.category === 'menu') return t.includes('sambal') ? 'ekstra' : t.includes('paket') ? 'paket' : 'ayam';
        if (g.category === 'outlet') return /refill|teh|minum/.test(t) ? 'minuman' : 'outlet';
        return 'customer';
    };
    const catLabel = { menu: 'Sajian menu', outlet: 'Suasana outlet', customer: 'Momen pelanggan' };
    const catIcon = { menu: 'restaurant', outlet: 'storefront', customer: 'groups' };
    function initGallery() {
        const stage = $('#gallery-stage'), track = $('#gallery-track'), dots = $('#gallery-dots'), playBtn = $('#gallery-play');
        if (!track || !galleries.length) return;
        const n = galleries.length;
        track.innerHTML = galleries.map((g, i) => `
          <figure class="cf-card" data-cf-i="${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} dari ${n}: ${esc(g.title)}">
            ${photo(g, gKind(g), g.title)}
            <div class="cf-shade"></div>
            <figcaption class="cf-caption">
              <p class="text-[13px] font-semibold tracking-tight text-kremes-300">${catLabel[g.category] || ''}</p>
              <p class="mt-1 max-w-[18ch] font-display text-[clamp(1.6rem,3.6vw,2.75rem)] font-semibold leading-[1.06] tracking-[-0.025em]">${esc(g.title)}</p>
            </figcaption>
            <div class="cf-wash"></div>
          </figure>`).join('');
        const cards = [...track.children];
        dots.innerHTML = galleries.map((_, i) => `<button type="button" data-dot="${i}" class="h-2 w-2 rounded-full bg-ink-3/50 transition-all duration-500" aria-label="Foto ${i + 1}"></button>`).join('');
        const dotEls = $$('[data-dot]', dots);

        let active = 0, W = 0, H = 0;
        // Ukuran kartu aktif: lebar ±46% layar (desktop) / 78% (ponsel)
        const size = () => {
            const vw = stage.clientWidth, mobile = vw < 640;
            W = Math.round(Math.min(vw * (mobile ? 0.78 : 0.46), 660));
            H = Math.round(W * (mobile ? 1.05 : 0.58));
            track.style.setProperty('--cf-h', `${Math.round(H + 24)}px`);
            cards.forEach((c) => Object.assign(c.style, { width: `${W}px`, height: `${H}px`, marginLeft: `${-W / 2}px`, marginTop: `${-H / 2}px` }));
        };
        const offset = (i) => { let d = i - active; if (d > n / 2) d -= n; if (d < -n / 2) d += n; return d; };
        const SCALE = [1, 0.8, 0.64, 0.5], WASH = [0, 0.5, 0.66, 1];
        const X = [0, 0.77, 1.27, 1.6];
        const layout = (instant = false) => {
            cards.forEach((c, i) => {
                const d = offset(i), a = Math.min(Math.abs(d), 3);
                const kf = { x: Math.sign(d) * X[a] * W, scale: SCALE[a], opacity: a >= 3 ? 0 : 1 };
                c.style.zIndex = 30 - a * 10;
                c.style.pointerEvents = a >= 3 ? 'none' : 'auto';
                c.setAttribute('aria-hidden', a !== 0);
                const wash = $('.cf-wash', c), cap = $('.cf-caption', c);
                if (instant) { setNow(c, kf); setNow(wash, { opacity: WASH[a] }); setNow(cap, { opacity: a === 0 ? 1 : 0 }); return; }
                anim(c, kf, spring(210, 30));
                anim(wash, { opacity: WASH[a] }, { duration: 0.5, ease: EASE });
                anim(cap, { opacity: a === 0 ? 1 : 0 }, { duration: a === 0 ? 0.4 : 0.2, ease: EASE });
            });
            dotEls.forEach((d, j) => { d.style.width = j === active ? '28px' : ''; d.classList.toggle('!bg-ink', j === active); });
        };
        const go = (i) => {
            const next = (i + n) % n;
            if (next === active) return;
            active = next;
            layout();
            // Teks keterangan foto aktif naik berurutan
            anim($$('.cf-caption > *', cards[active]), { opacity: [0, 1], y: [18, 0] }, { duration: 0.6, ease: EXPO, delay: stag(0.07, { startDelay: 0.15 }) });
        };

        // Interaksi
        let autoplay = !reduce, hovering = false, inViewNow = false, timer = null;
        const restart = () => { clearInterval(timer); timer = setInterval(() => { if (autoplay && !hovering && inViewNow && !document.hidden && !lbOpen) go(active + 1); }, 5000); };
        const userGo = (i) => { go(i); restart(); };
        track.addEventListener('click', (e) => {
            const c = e.target.closest('[data-cf-i]'); if (!c || dragged) return;
            const i = +c.dataset.cfI;
            i === active ? openLightbox(i) : userGo(i);
        });
        $('[data-cf="prev"]', stage).addEventListener('click', () => userGo(active - 1));
        $('[data-cf="next"]', stage).addEventListener('click', () => userGo(active + 1));
        dots.addEventListener('click', (e) => { const d = e.target.closest('[data-dot]'); if (d) userGo(+d.dataset.dot); });
        stage.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); userGo(active + 1); }
            if (e.key === 'ArrowLeft') { e.preventDefault(); userGo(active - 1); }
            if (e.key === 'Enter') openLightbox(active);
        });
        let sx = null, dragged = false;
        track.addEventListener('pointerdown', (e) => { sx = e.clientX; dragged = false; });
        track.addEventListener('pointerup', (e) => {
            if (sx !== null && Math.abs(e.clientX - sx) > 45) { dragged = true; userGo(active + (e.clientX < sx ? 1 : -1)); setTimeout(() => (dragged = false), 50); }
            sx = null;
        });
        stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hovering = true; });
        stage.addEventListener('pointerleave', () => (hovering = false));
        if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => (inViewNow = en.isIntersecting), { threshold: 0.4 }).observe(stage);
        const paintPlay = () => {
            playBtn.innerHTML = icon(autoplay ? 'pause' : 'play_arrow', '!text-[16px]');
            playBtn.setAttribute('aria-pressed', autoplay);
            playBtn.setAttribute('aria-label', autoplay ? 'Jeda putar otomatis' : 'Putar otomatis');
        };
        playBtn?.addEventListener('click', () => { autoplay = !autoplay; paintPlay(); restart(); });
        if (playBtn) paintPlay();

        size(); layout(true); restart();
        addEventListener('resize', () => { size(); layout(true); });
    }
    let lbIndex = 0, lbOpen = false;
    const paintLightbox = () => {
        const g = galleries[lbIndex];
        $('#lb-media').innerHTML = photo(g, gKind(g), g.title);
        $('#lb-caption').textContent = g.title;
        $('#lb-count').textContent = `${lbIndex + 1} dari ${galleries.length}`;
    };
    function openLightbox(i) {
        const lb = $('#lightbox');
        lbIndex = i; lbOpen = true; paintLightbox();
        lb.classList.remove('hidden'); lb.classList.add('flex');
        document.body.classList.add('is-locked');
        anim(lb, { opacity: [0, 1] }, { duration: 0.35, ease: EASE });
        anim('#lb-figure', { opacity: [0, 1], scale: [0.92, 1] }, { duration: 0.6, ease: EXPO });
    }
    async function closeLightbox() {
        if (!lbOpen) return; lbOpen = false;
        const lb = $('#lightbox');
        anim('#lb-figure', { scale: 0.95, opacity: 0 }, { duration: 0.2, ease: EASE });
        await anim(lb, { opacity: 0 }, { duration: 0.3, ease: EASE });
        lb.classList.add('hidden'); lb.classList.remove('flex');
        document.body.classList.remove('is-locked');
    }
    async function stepLightbox(dir) {
        await anim('#lb-figure', { x: -dir * 40, opacity: 0 }, { duration: 0.18, ease: EASE });
        lbIndex = (lbIndex + dir + galleries.length) % galleries.length;
        paintLightbox();
        anim('#lb-figure', { x: [dir * 40, 0], opacity: [0, 1] }, { duration: 0.45, ease: EXPO });
    }
    function initLightbox() {
        const lb = $('#lightbox'); if (!lb) return;
        lb.addEventListener('click', (e) => {
            const a = e.target.closest('[data-lb]')?.dataset.lb;
            if (a === 'close' || e.target === lb) closeLightbox();
            else if (a === 'next') stepLightbox(1);
            else if (a === 'prev') stepLightbox(-1);
        });
        addEventListener('keydown', (e) => {
            if (!lbOpen) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') stepLightbox(1);
            if (e.key === 'ArrowLeft') stepLightbox(-1);
        });
    }

    /* ================================================================== ULASAN */
    function initTestimonials() {
        const shelf = $('#testi-shelf'); if (!shelf) return;
        const all = D.testimonials || [];
        const list = [...all].sort((a, b) => (b.is_featured === true) - (a.is_featured === true));
        // Ringkasan: rata-rata rating Google Maps semua cabang + jumlah ulasan.
        const g = D.store?.google_rating;
        const avg = g ? g.avg : all.reduce((a, t) => a + t.rating, 0) / (all.length || 1);
        const total = g ? g.count : all.length;
        const avgEl = $('#rating-avg');
        onView(avgEl, () => tween(0, avg, { duration: 1.4, ease: EXPO, onUpdate: (v) => (avgEl.textContent = v.toFixed(1).replace('.', ',')) }), 0.6);
        $('#rating-stars').innerHTML = stars(Math.round(avg), '!text-[20px]');
        $('#rating-count').textContent = total.toLocaleString('id-ID');
        if (g?.branches) $('#rating-branches').textContent = g.branches;
        const branchName = (id) => branches.find((b) => b.id === id)?.name;

        const fmtDate = (d) => { try { return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return d; } };
        // Foto profil Google (dimuat dari server Google); jika gagal, tampilkan inisial.
        const initials = (n = '') => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();
        const reviewer = (t) => {
            const fallback = `<span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-fill-2 text-[13px] font-semibold text-ink-2" aria-hidden="true">${esc(initials(t.customer_name))}</span>`;
            const img = t.author_photo
                ? `<img src="${esc(t.author_photo)}" alt="Foto profil ${esc(t.customer_name)}" width="40" height="40" class="h-10 w-10 shrink-0 rounded-full bg-fill-2 object-cover" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.outerHTML=this.dataset.fb" data-fb="${esc(fallback)}">`
                : fallback;
            return t.author_url ? `<a href="${esc(t.author_url)}" target="_blank" rel="noopener" class="shrink-0" aria-label="Profil Google Maps ${esc(t.customer_name)}">${img}</a>` : img;
        };
        const clip = (t, n = 230) => (t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)) + '…');
        shelf.innerHTML = list.map((t) => `
          <article class="tile flex w-[78vw] max-w-[360px] flex-col p-8 sm:w-[360px]">
            <div class="flex">${stars(t.rating, '!text-[18px]')}</div>
            <p class="mt-5 flex-1 text-[17px] font-medium leading-[1.45] tracking-tight">“${esc(clip(t.comment))}”</p>
            <div class="mt-8 flex items-center gap-3 border-t border-black/10 pt-4">
              ${reviewer(t)}
              <div class="min-w-0">
                <div class="flex min-w-0 items-center gap-2"><p class="truncate text-[15px] font-semibold">${t.author_url ? `<a href="${esc(t.author_url)}" target="_blank" rel="noopener" class="hover:underline" title="Lihat profil Google Maps ${esc(t.customer_name)}">${esc(t.customer_name)}</a>` : esc(t.customer_name)}</p>${t.is_local_guide ? `<span class="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-kremes-100 py-0.5 pl-1.5 pr-2 text-[11px] font-semibold leading-none text-kremes-700" title="Local Guide Google Maps">${icon('star', 'msr-fill !text-[12px]')}Local Guide</span>` : ''}</div>
                ${branchName(t.branch_id) ? `<p class="text-[13px] text-ink-2">Cabang ${esc(branchName(t.branch_id))}</p>` : ''}
                <p class="text-[13px] text-ink-3">${esc(t.date_label || fmtDate(t.created_at))}</p>
              </div>
            </div>
          </article>`).join('');
        revealShelf(shelf);
    }

    /* ================================================================== PICKERS
       Dropdown, tanggal & jam kustom. Input asli tetap ada (tersembunyi) sebagai sumber nilai
       untuk form & validasi; UI kustom hanya tampilan + interaksi. */
    const CHECK_SVG = '<svg class="ui-check" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
    let openPicker = null;
    const closePicker = () => openPicker?.close();
    document.addEventListener('pointerdown', (e) => {
        if (openPicker && !openPicker.pop.contains(e.target) && !openPicker.trigger.contains(e.target)) closePicker();
    }, true);
    addEventListener('resize', closePicker);
    addEventListener('scroll', (e) => { if (openPicker && !openPicker.pop.contains(e.target)) openPicker.place(); }, { passive: true, capture: true });

    // Nilai yang di-set lewat kode (el.value = …) ikut memperbarui tampilan.
    const watchValue = (el, onSet) => {
        const proto = Object.getPrototypeOf(el);
        const d = Object.getOwnPropertyDescriptor(proto, 'value');
        Object.defineProperty(el, 'value', { configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, v); onSet(); } });
    };
    const fire = (el) => { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };

    function makePicker(native, { iconName, render, label, popClass = '' }) {
        const id = 'ui-' + Math.random().toString(36).slice(2, 8);
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'ui-trigger';
        trigger.setAttribute('aria-haspopup', 'dialog');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.setAttribute('aria-controls', id);
        trigger.setAttribute('aria-label', native.getAttribute('aria-label') || native.name || '');
        trigger.innerHTML = `<span class="flex min-w-0 items-center gap-2">${iconName ? icon(iconName, '!text-[18px] shrink-0 text-ink-3') : ''}<span class="ui-value"></span></span>${icon('expand_more', 'ui-chev !text-[18px]')}`;
        native.classList.add('ui-native');
        native.tabIndex = -1;
        native.setAttribute('aria-hidden', 'true');
        native.after(trigger);
        native._ui = trigger;
        // Kelas validasi pada input asli diteruskan ke tampilan kustom.
        new MutationObserver(() => trigger.classList.toggle('is-invalid', native.classList.contains('is-invalid'))).observe(native, { attributes: true, attributeFilter: ['class'] });
        native.focus = () => trigger.focus();

        const pop = document.createElement('div');
        pop.id = id;
        pop.className = `ui-pop ${popClass}`;
        pop.setAttribute('role', 'dialog');
        pop.setAttribute('aria-label', label || trigger.getAttribute('aria-label'));
        pop.hidden = true;

        const api = {
            trigger, pop, native,
            sync() {
                const v = render.value();
                const el = trigger.querySelector('.ui-value');
                el.textContent = v || render.placeholder || '';
                el.classList.toggle('is-placeholder', !v);
            },
            place() {
                const r = trigger.getBoundingClientRect();
                const w = Math.max(r.width, pop.offsetWidth || 0);
                const h = pop.offsetHeight;
                const below = innerHeight - r.bottom - 8, above = r.top - 8;
                const up = h > below && above > below;
                pop.classList.toggle('is-up', up);
                pop.style.minWidth = `${r.width}px`;
                pop.style.left = `${Math.max(8, Math.min(r.left, innerWidth - w - 8))}px`;
                pop.style.top = up ? `${Math.max(8, r.top - h - 6)}px` : `${r.bottom + 6}px`;
            },
            open() {
                if (openPicker && openPicker !== api) openPicker.close();
                render.build(pop, api);
                document.body.append(pop);
                pop.hidden = false;
                api.place();
                trigger.setAttribute('aria-expanded', 'true');
                openPicker = api;
                requestAnimationFrame(() => { pop.classList.add('is-open'); render.focus?.(pop); });
            },
            close(refocus = false) {
                if (openPicker !== api) return;
                openPicker = null;
                trigger.setAttribute('aria-expanded', 'false');
                pop.classList.remove('is-open');
                setTimeout(() => { if (openPicker !== api) { pop.hidden = true; pop.remove(); } }, 180);
                if (refocus) trigger.focus();
            },
            choose(v) {
                native.value = v;
                fire(native);
                api.close(true);
            },
        };
        trigger.addEventListener('click', () => (openPicker === api ? api.close() : api.open()));
        trigger.addEventListener('keydown', (e) => { if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); api.open(); } });
        pop.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') { e.preventDefault(); api.close(true); }
            if (e.key === 'Tab') api.close();
            render.key?.(e, pop, api);
        });
        watchValue(native, () => api.sync());
        api.sync();
        return api;
    }

    // Navigasi panah/Enter untuk daftar opsi.
    const listKeys = (sel) => (e, pop, api) => {
        const items = $$(sel, pop).filter((o) => o.getAttribute('aria-disabled') !== 'true');
        let i = items.findIndex((o) => o.classList.contains('is-active'));
        const go = (n) => { items.forEach((o) => o.classList.remove('is-active')); const o = items[Math.max(0, Math.min(items.length - 1, n))]; o?.classList.add('is-active'); o?.focus(); o?.scrollIntoView({ block: 'nearest' }); };
        if (e.key === 'ArrowDown') { e.preventDefault(); go(i + 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); go(i - 1); }
        else if (e.key === 'Home') { e.preventDefault(); go(0); }
        else if (e.key === 'End') { e.preventDefault(); go(items.length - 1); }
        else if (e.key === 'Enter' || e.key === ' ') { if (document.activeElement?.dataset.v != null) { e.preventDefault(); api.choose(document.activeElement.dataset.v); } }
    };

    function enhanceSelect(sel) {
        const api = makePicker(sel, {
            render: {
                value: () => sel.selectedOptions[0]?.textContent.trim() || '',
                placeholder: sel.getAttribute('placeholder') || 'Pilih',
                build(pop, api) {
                    pop.setAttribute('role', 'listbox');
                    pop.innerHTML = [...sel.options].map((o) => `<button type="button" role="option" tabindex="-1" class="ui-opt${o.selected ? ' is-active' : ''}" data-v="${esc(o.value)}" aria-selected="${o.selected}" ${o.disabled ? 'aria-disabled="true"' : ''}><span>${esc(o.textContent.trim())}</span>${CHECK_SVG}</button>`).join('');
                    pop.onclick = (e) => { const o = e.target.closest('.ui-opt'); if (o && o.getAttribute('aria-disabled') !== 'true') api.choose(o.dataset.v); };
                    pop.onmousemove = (e) => { const o = e.target.closest('.ui-opt'); if (o && !o.classList.contains('is-active')) { $$('.ui-opt', pop).forEach((x) => x.classList.remove('is-active')); o.classList.add('is-active'); } };
                },
                focus: (pop) => { const o = $('.ui-opt.is-active', pop) || $('.ui-opt', pop); o?.classList.add('is-active'); o?.focus(); o?.scrollIntoView({ block: 'nearest' }); },
                key: listKeys('.ui-opt'),
            },
        });
        api.trigger.setAttribute('aria-haspopup', 'listbox');
        // Opsi diisi/diubah belakangan (mis. daftar cabang) → perbarui tampilan.
        new MutationObserver(() => api.sync()).observe(sel, { childList: true, subtree: true });
        sel.addEventListener('change', () => api.sync());
    }

    const pad2 = (n) => String(n).padStart(2, '0');
    const isoDate = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    const parseIso = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };

    function enhanceDate(inp) {
        let view = null;
        makePicker(inp, {
            iconName: 'event',
            popClass: 'ui-cal',
            label: 'Pilih tanggal',
            render: {
                value: () => { const d = parseIso(inp.value); return d ? d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : ''; },
                placeholder: 'Pilih tanggal',
                build(pop, api) {
                    const sel = parseIso(inp.value);
                    const min = parseIso(inp.min), max = parseIso(inp.max);
                    const today = new Date(); today.setHours(0, 0, 0, 0);
                    view = new Date((sel || min || today).getFullYear(), (sel || min || today).getMonth(), 1);
                    const draw = (focusIso) => {
                        const y = view.getFullYear(), m = view.getMonth();
                        const first = (new Date(y, m, 1).getDay() + 6) % 7; // Senin = 0
                        const days = new Date(y, m + 1, 0).getDate();
                        const prevOk = !min || new Date(y, m, 0) >= min;
                        const nextOk = !max || new Date(y, m + 1, 1) <= max;
                        const dows = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
                        let cells = '';
                        for (let i = 0; i < first; i++) cells += '<span class="ui-day is-out"></span>';
                        for (let d = 1; d <= days; d++) {
                            const dt = new Date(y, m, d), iso = isoDate(dt);
                            const off = (min && dt < min) || (max && dt > max);
                            cells += `<button type="button" class="ui-day${+dt === +today ? ' is-today' : ''}" data-v="${iso}" aria-selected="${sel && +dt === +sel}" ${off ? 'disabled' : ''} tabindex="-1" aria-label="${dt.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}">${d}</button>`;
                        }
                        pop.innerHTML = `<div class="ui-cal-head"><button type="button" class="ui-cal-nav" data-nav="-1" aria-label="Bulan sebelumnya" ${prevOk ? '' : 'disabled'}>${icon('chevron_left', '!text-[18px]')}</button><p aria-live="polite">${view.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</p><button type="button" class="ui-cal-nav" data-nav="1" aria-label="Bulan berikutnya" ${nextOk ? '' : 'disabled'}>${icon('chevron_right', '!text-[18px]')}</button></div><div class="ui-cal-grid">${dows.map((w) => `<span class="dow">${w}</span>`).join('')}${cells}</div>`;
                        const target = (focusIso && $(`.ui-day[data-v="${focusIso}"]:not(:disabled)`, pop)) || $('.ui-day[aria-selected="true"]', pop) || $('.ui-day.is-today:not(:disabled)', pop) || $('.ui-day:not(:disabled):not(.is-out)', pop);
                        target?.classList.add('is-active');
                        if (focusIso !== undefined) target?.focus();
                    };
                    api.draw = draw;
                    draw();
                    pop.onclick = (e) => {
                        const nav = e.target.closest('[data-nav]');
                        if (nav && !nav.disabled) { view.setMonth(view.getMonth() + +nav.dataset.nav); draw(null); api.place(); return; }
                        const d = e.target.closest('.ui-day');
                        if (d && !d.disabled && d.dataset.v) api.choose(d.dataset.v);
                    };
                },
                focus: (pop) => $('.ui-day.is-active', pop)?.focus(),
                key(e, pop, api) {
                    const cur = document.activeElement?.classList.contains('ui-day') ? document.activeElement : $('.ui-day.is-active', pop);
                    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
                    if (step && cur?.dataset.v) {
                        e.preventDefault();
                        const d = parseIso(cur.dataset.v); d.setDate(d.getDate() + step);
                        const min = parseIso(inp.min), max = parseIso(inp.max);
                        if ((min && d < min) || (max && d > max)) return;
                        if (d.getMonth() !== view.getMonth() || d.getFullYear() !== view.getFullYear()) view = new Date(d.getFullYear(), d.getMonth(), 1);
                        api.draw(isoDate(d));
                    } else if ((e.key === 'Enter' || e.key === ' ') && cur?.dataset.v && !cur.disabled) { e.preventDefault(); api.choose(cur.dataset.v); }
                },
            },
        });
    }

    function enhanceTime(inp) {
        const step = Math.max(15, Math.round((+inp.step || 1800) / 60)); // menit
        makePicker(inp, {
            iconName: 'schedule',
            popClass: 'ui-time',
            label: 'Pilih jam',
            render: {
                value: () => (inp.value ? `${inp.value.slice(0, 5).replace(':', '.')}` : ''),
                placeholder: 'Pilih jam',
                build(pop, api) {
                    pop.setAttribute('role', 'listbox');
                    const cur = (inp.value || '').slice(0, 5);
                    const opts = [];
                    for (let t = 0; t < 24 * 60; t += step) {
                        const v = `${pad2(Math.floor(t / 60))}:${pad2(t % 60)}`;
                        opts.push(`<button type="button" role="option" tabindex="-1" class="ui-opt${v === cur ? ' is-active' : ''}" data-v="${v}" aria-selected="${v === cur}"><span>${v.replace(':', '.')}</span>${CHECK_SVG}</button>`);
                    }
                    pop.innerHTML = opts.join('');
                    pop.onclick = (e) => { const o = e.target.closest('.ui-opt'); if (o) api.choose(o.dataset.v); };
                    pop.onmousemove = (e) => { const o = e.target.closest('.ui-opt'); if (o && !o.classList.contains('is-active')) { $$('.ui-opt', pop).forEach((x) => x.classList.remove('is-active')); o.classList.add('is-active'); } };
                },
                focus: (pop) => { const o = $('.ui-opt.is-active', pop) || $('.ui-opt[data-v="19:00"]', pop); o?.classList.add('is-active'); o?.focus(); o?.scrollIntoView({ block: 'center' }); },
                key: listKeys('.ui-opt'),
            },
        });
    }

    function initPickers() {
        $$('select.field').forEach((el) => safe(() => enhanceSelect(el)));
        $$('input[type="date"].field').forEach((el) => safe(() => enhanceDate(el)));
        $$('input[type="time"].field').forEach((el) => safe(() => enhanceTime(el)));
    }

    /* ================================================================== AI CHAT */
    function fmtChat(text) {
        const safe = esc(text)
            .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
            .replace(/(^|[\s(])\*(?!\s)(.+?)\*(?=[\s).,!?]|$)/g, '$1<b>$2</b>')
            .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">buka tautan</a>');
        const out = []; let list = null;
        safe.split('\n').forEach((line) => {
            const m = line.match(/^\s*(?:[-•*]|\d+\.)\s+(.*)/);
            if (m) { (list ||= []).push(`<li>${m[1]}</li>`); return; }
            if (list) { out.push(`<ul>${list.join('')}</ul>`); list = null; }
            if (line.trim()) out.push(`<p>${line}</p>`);
        });
        if (list) out.push(`<ul>${list.join('')}</ul>`);
        return out.join('');
    }
    function localReply(q) {
        const t = q.toLowerCase();
        const rp = (n) => 'Rp' + rupiah(n);
        const avail = menus.filter((m) => m.is_available);
        if (/refill|nambah nasi|tambah nasi|isi ulang/.test(t)) return `**Free refill** nasi & es teh.\n${S.free_refill_rules}`;
        if (/pedas|sambal|spicy|level/.test(t)) {
            const hot = avail.filter((m) => m.spicy_level >= 2).sort((a, b) => a.price - b.price).slice(0, 6);
            return hot.length ? `Yang paling pedas:\n${hot.map((m) => `- **${m.name}** — ${rp(m.price)} (pedas)`).join('\n')}\nSambal bisa dipisah, tulis saja di catatan pesanan.` : 'Sambal bisa diminta ekstra pedas di kasir.';
        }
        if (/reserv|booking|pesan meja|meja/.test(t)) return `Reservasi meja bisa lewat formulir **Reservasi** di bagian Cabang, atau langsung WhatsApp kami: ${waUrl()}`;
        if (branches.length && /cabang|lokasi|alamat|di ?mana|maps|rute|arah|terdekat/.test(t)) return `Kami punya **${branches.length} cabang**:\n${branches.map((b) => `- **${b.name}** — ${b.address} (${b.hours ? (b.hours.startsWith('Buka') ? b.hours : b.hours + ' WITA') : 'jam buka: –'})`).join('\n')}\nPilih cabang di bagian **Cabang** untuk peta & petunjuk arah.`;
        if (/lokasi|alamat|di ?mana|maps|rute|arah/.test(t)) return `**${S.address}**\n${S.hours}\nParkir: ${S.parking}\nPetunjuk arah: ${S.maps_url}`;
        if (/katering|nasi kotak|catering/.test(t)) return `Info katering/nasi kotak belum tersedia di website. Untuk tanya langsung, hubungi WhatsApp kami: ${waUrl()}`;
        if (/promo|diskon/.test(t)) return (D.promos || []).length
            ? `Promo yang sedang berlaku:\n${D.promos.map((p) => `- **${p.title}** — ${rp(p.discount_price)}: ${p.description}`).join('\n')}`
            : `Saat ini belum ada promo yang diumumkan di website. Yang pasti, **nasi & es teh sepuasnya** untuk makan di tempat. Info terbaru bisa ditanyakan lewat WhatsApp: ${waUrl()}`;
        if (/parkir/.test(t)) return S.parking;
        if (/deliver|antar|kirim|ongkir|gojek|grab|gofood|pesan|order|beli/.test(t)) return `Pemesanan online lewat **GrabFood** atau **GoFood** — tekan tombol **Pesan online** lalu pilih cabang terdekat. Mau makan di tempat? Reservasi meja via WhatsApp: ${waUrl()}`;
        if (/jam|buka|tutup|24|malam|pagi/.test(t)) return `Kami **${S.is_open === false ? 'sedang tutup sementara' : 'buka 24 jam'}**, setiap hari. Paling ramai pukul 12.00–13.30 dan 19.00–21.00.`;
        if (/hemat|rekomen|paket|mahasiswa|murah|budget|kenyang/.test(t)) {
            const pk = avail.filter((m) => m.category_id === 1).sort((a, b) => a.price - b.price).slice(0, 4);
            return `Rekomendasi paket hemat:\n${pk.map((m) => `- **${m.name}** — ${rp(m.price)}`).join('\n')}\nMakan di tempat dapat free refill nasi & es teh.`;
        }
        if (/menu|harga|daftar|jual/.test(t)) return `Menu andalan kami:\n${avail.filter((m) => m.is_menu_murah || m.category_id === 1).slice(0, 8).map((m) => `- **${m.name}** — ${rp(m.price)}`).join('\n')}`;
        if (/halo|hai|hi\b|hello|pagi|siang|sore|malam|permisi/.test(t)) return 'Halo! Mau cari menu hemat, cek free refill, atau cari cabang terdekat?';
        if (/makasih|terima kasih|thanks|thx/.test(t)) return 'Sama-sama. Selamat makan!';
        return `Maaf, saya belum yakin soal itu. Coba tanya tentang **menu, free refill,** atau **lokasi cabang**. Atau hubungi kami langsung: ${waUrl()}`;
    }
    function initChat() {
        const root = $('#chat-root'); if (!root) return;
        const bar = $('#chat-bar'), panel = $('#chat-panel'), msgs = $('#chat-messages'), form = $('#chat-form'), input = $('#chat-input');
        const label = $('[data-chat-label]', bar), closeIc = $('[data-chat-close]', bar), icon = $('[data-chat-icon]', bar), dot = $('[data-chat-dot]', bar);
        const teaser = $('#chat-teaser');
        const endpoint = window.__KREMES_ENDPOINTS__?.chat || '/api/chat';
        let history = ls.get('akp:chat', []);
        let open = false, busy = false, animating = false;

        const scrollDown = () => msgs.scrollTo({ top: msgs.scrollHeight, behavior: 'smooth' });
        const bubble = (role, text, animateIn = true) => {
            const w = document.createElement('div');
            w.className = 'flex';
            w.innerHTML = `<div class="bubble ${role === 'user' ? 'bubble-out' : 'bubble-in'}">${fmtChat(text)}</div>`;
            msgs.append(w);
            if (animateIn) anim(w.firstElementChild, { opacity: [0, 1], y: [12, 0], scale: [0.92, 1] }, spring(420, 30));
            scrollDown();
        };
        const typing = () => {
            const w = document.createElement('div');
            w.className = 'flex';
            w.innerHTML = '<div class="bubble bubble-in typing flex gap-1 !py-3"><span></span><span></span><span></span></div>';
            msgs.append(w);
            anim(w.firstElementChild, { opacity: [0, 1], scale: [0.8, 1] }, spring(420, 28));
            scrollDown();
            return w;
        };
        const greet = async () => {
            const t = typing(); await sleep(700); t.remove();
            const hello = `Halo, saya **KremesBot**, asisten ${S.name || 'Ayam Kremes Panjer'}.\nAda yang bisa saya bantu? Pilih salah satu pertanyaan di bawah atau ketik sendiri.`;
            bubble('assistant', hello);
            history.push({ role: 'assistant', content: hello });
            ls.set('akp:chat', history);
        };
        const paintHistory = () => { msgs.innerHTML = ''; history.forEach((m) => bubble(m.role, m.content, false)); };

        async function ask(text) {
            text = text.trim();
            if (!text || busy) return;
            busy = true;
            bubble('user', text);
            history.push({ role: 'user', content: text });
            const t = typing();
            const started = Date.now();
            let reply = null;
            try {
                const res = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': $('meta[name="csrf-token"]')?.content || '' },
                    body: JSON.stringify({ messages: history.slice(-12).map(({ role, content }) => ({ role, content: content.slice(0, 1500) })) }),
                });
                if (res.ok) reply = (await res.json()).reply || null;
            } catch { /* fallback lokal */ }
            if (!reply) { console.info('[KremesBot] memakai jawaban lokal'); reply = localReply(text); }
            const wait = 650 - (Date.now() - started);
            if (wait > 0) await sleep(wait);
            t.remove();
            bubble('assistant', reply);
            history.push({ role: 'assistant', content: reply });
            history = history.slice(-30);
            ls.set('akp:chat', history);
            busy = false;
        }

        const targetW = () => Math.min(380, innerWidth - 32);
        async function openChat() {
            if (open || animating) return;
            open = animating = true;
            bar.setAttribute('aria-expanded', 'true');
            hideTeaser();
            dot.style.display = 'none';
            // 1) kapsul melebar ke kiri
            anim(label, { opacity: [0, 1], x: [-10, 0] }, { duration: 0.4, delay: 0.12, ease: EXPO });
            anim(closeIc, { opacity: [0, 1], rotate: [-90, 0] }, { duration: 0.45, delay: 0.15, ease: EXPO });
            await anim(bar, { width: [56, targetW()] }, spring(260, 30));
            // 2) panel chat terbuka
            panel.classList.remove('hidden'); panel.classList.add('flex');
            if (!msgs.children.length) paintHistory();
            await anim(panel, { opacity: [0, 1], scale: [0.6, 1], y: [24, 0] }, spring(300, 30));
            anim($$('#chat-quick > button'), { opacity: [0, 1], x: [16, 0] }, { delay: stag(0.04), duration: 0.4, ease: EXPO });
            animating = false;
            if (!history.length) greet();
            if (finePointer) input.focus();
            scrollDown();
        }
        async function closeChat() {
            if (!open || animating) return;
            open = false; animating = true;
            bar.setAttribute('aria-expanded', 'false');
            await anim(panel, { opacity: 0, scale: 0.7, y: 20 }, { duration: 0.25, ease: EASE });
            panel.classList.add('hidden'); panel.classList.remove('flex');
            anim(label, { opacity: 0 }, { duration: 0.15 });
            anim(closeIc, { opacity: 0 }, { duration: 0.15 });
            await anim(bar, { width: 56 }, spring(320, 32));
            animating = false;
        }
        bar.addEventListener('click', () => (open ? closeChat() : openChat()));
        addEventListener('keydown', (e) => { if (e.key === 'Escape' && open && !lbOpen) closeChat(); });
        addEventListener('resize', () => { if (open && !animating) bar.style.width = targetW() + 'px'; });
        form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); });
        $('#chat-quick').addEventListener('click', (e) => { const b = e.target.closest('[data-prompt]'); if (b) ask(b.dataset.prompt); });
        $('#chat-reset').addEventListener('click', () => { history = []; ls.del('akp:chat'); msgs.innerHTML = ''; greet(); });

        function hideTeaser() {
            if (teaser.classList.contains('hidden')) return;
            anim(teaser, { opacity: 0, y: 8, scale: 0.96 }, { duration: 0.2, ease: EASE }).then(() => teaser.classList.add('hidden'));
        }
        teaser.querySelector('[data-teaser-close]').addEventListener('click', (e) => { e.stopPropagation(); hideTeaser(); sessionStorage.setItem('akp:teaser', '1'); });
        teaser.addEventListener('click', openChat);
        root.style.opacity = 0;
        document.addEventListener('akp:ready', async () => {
            await anim(root, { opacity: [0, 1], scale: [0.5, 1], y: [20, 0] }, spring(260, 20, { delay: 1.2 }));
            setTimeout(() => {
                if (open || sessionStorage.getItem('akp:teaser')) return;
                teaser.classList.remove('hidden');
                anim(teaser, { opacity: [0, 1], y: [12, 0], scale: [0.94, 1] }, spring(300, 24));
                setTimeout(hideTeaser, 9000);
            }, 4000);
        }, { once: true });
        icon.setAttribute('aria-hidden', 'true');
    }

    /* ================================================================== TRANSISI ANTAR-SECTION */
    let navScrolling = false;
    function arrive(sec) {
        if (!hasMotion || reduce) return;
        // Konten section "menyapa" saat tiba: judul & blok utama naik halus berurutan.
        const els = $$('h2, [data-motion], [data-stagger] > *', sec).filter((el) => el.offsetParent !== null).slice(0, 10);
        animate(els, { opacity: [0.25, 1], y: [26, 0] }, { duration: 0.8, ease: EXPO, delay: stagger(0.06) });
    }
    function scrollToSection(sec, hash) {
        const header = 72;
        const targetY = () => Math.max(0, Math.min(sec.getBoundingClientRect().top + scrollY - (sec.id === 'top' ? 0 : header), document.documentElement.scrollHeight - innerHeight));
        if (reduce) { scrollTo(0, targetY()); return; }
        const startY = scrollY;
        const dist = Math.abs(targetY() - startY);
        const dur = Math.min(1400, Math.max(600, 450 + dist * 0.22));
        const ease = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2); // easeInOutQuart
        let t0 = null, cancelled = false;
        const stop = () => { cancelled = true; };
        ['wheel', 'touchstart', 'keydown'].forEach((ev) => addEventListener(ev, stop, { once: true, passive: true }));
        navScrolling = true;
        const step = (now) => {
            if (cancelled) { navScrolling = false; return; }
            t0 ??= now;
            const t = Math.min(1, (now - t0) / dur);
            // Target dihitung ulang tiap frame: section ber-content-visibility bisa berubah tinggi saat dirender.
            scrollTo(0, startY + (targetY() - startY) * ease(t));
            if (t < 1) requestAnimationFrame(step);
            else { navScrolling = false; if (hash) history.replaceState(null, '', hash); arrive(sec); }
        };
        requestAnimationFrame(step);
    }
    function initSectionNav() {
        document.addEventListener('click', (e) => {
            const a = e.target.closest('a[href^="#"]');
            if (!a || a.hasAttribute('data-order') || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
            const hash = a.getAttribute('href');
            if (hash.length < 2) return;
            const sec = $(hash);
            if (!sec) return;
            e.preventDefault();
            // Tutup panel yang menutupi halaman dulu
            if (a.closest('#cart-drawer')) $('#cart-close')?.click();
            scrollToSection(sec, hash);
        });
    }


    /* ================================================================== PESAN ONLINE (GrabFood / GoFood) */
    function initOrderSheet() {
        const sheet = $('#order-sheet'), overlay = $('#order-overlay'), list = $('#order-branches');
        if (!sheet || !branches.length) return;
        const tone = { open: 'text-emerald-600', closed: 'text-chili-600', muted: 'text-ink-3' };
        const appBtn = (url, label, color) => {
            if (!url) return '';
            const app = S.apps?.[label === 'GoFood' ? 'gofood' : 'grabfood'];
            const inner = app?.logo
                ? `<img src="${esc(app.logo)}" alt="${label}" height="${label === 'GoFood' ? 19 : 17}" class="block w-auto" style="height:${label === 'GoFood' ? 19 : 17}px" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'${label}'}))">`
                : label;
            return `<a href="${esc(url)}" target="_blank" rel="noopener" data-app-out aria-label="Pesan lewat ${label}" class="inline-flex min-h-[36px] items-center justify-center rounded-full px-4 text-[14px] font-medium transition active:scale-95 bg-white text-ink shadow-[inset_0_0_0_1px_rgba(0,0,0,.1)] hover:shadow-[inset_0_0_0_1px_rgba(0,0,0,.18),0_3px_10px_rgba(0,0,0,.08)]">${inner}</a>`;
        };
        const paint = () => {
            list.innerHTML = branches.map((b) => {
                const st = branchStatus(b);
                return `<li class="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div class="min-w-0 flex-1">
                    <p class="text-[17px] font-semibold tracking-tight">Cabang ${esc(b.name)}</p>
                    <p class="truncate text-[13px] text-ink-2">${esc(b.address)}</p>
                    <p class="mt-0.5 text-[12px] font-medium ${tone[st.tone]}">${esc(st.text)}</p>
                  </div>
                  <div class="flex shrink-0 gap-2">${appBtn(b.grabfood, 'GrabFood', '#00B14F')}${appBtn(b.gofood, 'GoFood', '#EE2737')}</div>
                </li>`;
            }).join('');
        };
        let open = false;
        const isDesktop = () => matchMedia('(min-width: 640px)').matches;
        const show = async () => {
            if (open) return; open = true;
            paint();
            document.body.classList.add('is-locked');
            overlay.classList.remove('hidden'); sheet.classList.remove('hidden'); sheet.classList.add('flex');
            anim(overlay, { opacity: [0, 1] }, { duration: 0.3, ease: EASE });
            await anim(sheet, isDesktop() ? { opacity: [0, 1], scale: [0.94, 1] } : { y: ['100%', '0%'] }, isDesktop() ? { duration: 0.35, ease: EXPO } : spring(300, 32));
            anim($$('li', list), { opacity: [0, 1], y: [14, 0] }, { duration: 0.45, ease: EXPO, delay: stag(0.05) });
        };
        const hide = async () => {
            if (!open) return; open = false;
            anim(overlay, { opacity: 0 }, { duration: 0.25, ease: EASE });
            await anim(sheet, isDesktop() ? { opacity: 0, scale: 0.96 } : { y: '100%' }, { duration: 0.25, ease: EASE });
            overlay.classList.add('hidden'); sheet.classList.add('hidden'); sheet.classList.remove('flex');
            document.body.classList.remove('is-locked');
        };
        document.addEventListener('click', (e) => {
            const t = e.target.closest('[data-order]');
            if (t) { e.preventDefault(); show(); return; }
            if (e.target.closest('[data-order-close]') || e.target === overlay) hide();
            if (e.target.closest('[data-app-out]')) {
                const stats = ls.get('akp:stats', {}), today = new Date().toISOString().slice(0, 10);
                stats[today] = (stats[today] || 0) + 1; ls.set('akp:stats', stats);
            }
        });
        addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
    }

    /* ================================================================== CABANG & RESERVASI */
    const branches = D.branches || [];
    const branchName = (b) => `Ayam Kremes Panjer — Cabang ${b.name}`;
        // Status buka/tutup memakai waktu Bali (WITA, UTC+8), bukan zona waktu perangkat.
    const branchStatus = (b) => {
        if (!b.open || !b.close) return { text: 'Jam buka: –', tone: 'muted' };
        if (b.open === '00:00' && b.close === '24:00') return { text: 'Buka 24 jam', tone: 'open' };
        const now = new Date(Date.now() + 8 * 3600e3);
        const mins = now.getUTCHours() * 60 + now.getUTCMinutes();
        const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
        const o = toMin(b.open), c = toMin(b.close);
        const isOpen = c > o ? mins >= o && mins < c : mins >= o || mins < c;
        return isOpen
            ? { text: `Buka · ${b.hours} WITA`, tone: 'open' }
            : { text: `Tutup · buka ${b.open.replace(':', '.')} WITA`, tone: 'closed' };
    };

    function fillBranchSelect(sel, selectedId) {
        if (!sel || !branches.length) { sel?.closest('label, div')?.remove(); return; }
        sel.innerHTML = branches.map((b) => `<option value="${esc(b.id)}" ${b.id === selectedId ? 'selected' : ''}>Cabang ${esc(b.name)}</option>`).join('');
    }
    // Leaflet 1.9.4 dari CDN resmi (hash integritas dari leafletjs.com/install.html)
    let leafletP = null;
    function loadLeaflet() {
        if (window.L?.map) return Promise.resolve(window.L);
        return (leafletP ??= new Promise((resolve, reject) => {
            const css = document.createElement('link');
            Object.assign(css, { rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css', integrity: 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=', crossOrigin: 'anonymous' });
            const js = document.createElement('script');
            Object.assign(js, { src: 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js', integrity: 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=', crossOrigin: 'anonymous', async: true });
            js.onload = () => (window.L?.map ? resolve(window.L) : reject(new Error('Leaflet tidak tersedia')));
            js.onerror = () => { leafletP = null; reject(new Error('Leaflet gagal dimuat')); };
            document.head.append(css, js);
        }));
    }
    function branchMap(L, el, list, first, onPick) {
        const pts = list.filter((b) => Number.isFinite(b.lat) && Number.isFinite(b.lng));
        const touch = matchMedia('(pointer: coarse)').matches;
        const map = L.map(el, { zoomControl: false, scrollWheelZoom: false, dragging: !touch, tap: false, attributionControl: true })
            .setView([first.lat, first.lng], 15);
        map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
        const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            referrerPolicy: 'strict-origin-when-cross-origin', // OSM mensyaratkan Referer yang valid
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
        }).addTo(map);
        // Jika gambar peta diblokir (mis. dibuka di viewer/pratinjau yang membatasi host), beri tahu dengan jelas.
        let loaded = 0, failed = 0;
        tiles.on('tileload', () => { loaded++; el.querySelector('.map-tile-note')?.remove(); });
        tiles.on('tileerror', () => { failed++; });
        setTimeout(() => {
            if (loaded || !failed || el.querySelector('.map-tile-note')) return;
            el.insertAdjacentHTML('beforeend', '<div class="map-tile-note pointer-events-none absolute inset-x-4 top-4 z-[600] rounded-[14px] bg-white/95 px-4 py-3 text-[13px] leading-snug text-ink-2 shadow-[0_8px_24px_-8px_rgba(0,0,0,.2)]">Gambar peta tidak dapat dimuat di tampilan ini. Di website yang sudah online, peta tampil normal. Gunakan <b>Buka di Google Maps</b> untuk navigasi.</div>');
        }, 5000);
        L.control.zoom({ position: 'topright' }).addTo(map);
        const logo = el.dataset.pinLogo || '';
        const markers = {};
        pts.forEach((b) => {
            const icon = L.divIcon({
                className: 'akp-pin-wrap',
                iconSize: [44, 54], iconAnchor: [22, 52],
                html: `<div class="akp-pin${b.id === first.id ? ' is-active' : ''}" data-pin="${esc(b.id)}"><span class="akp-pin__label">Cabang ${esc(b.name)}</span><span class="akp-pin__tail"></span><span class="akp-pin__head"><img src="${esc(logo)}" alt="" draggable="false"></span></div>`,
            });
            markers[b.id] = L.marker([b.lat, b.lng], { icon, title: `Cabang ${b.name}`, keyboard: true, riseOnHover: true })
                .on('click', () => onPick(b.id)).addTo(map);
        });
        const setActive = (id) => Object.entries(markers).forEach(([k, m]) => {
            m.getElement()?.querySelector('.akp-pin')?.classList.toggle('is-active', k === id);
            m.setZIndexOffset(k === id ? 1000 : 0);
        });
        setActive(first.id);
        // Ukuran tile bisa berubah setelah animasi masuk.
        setTimeout(() => map.invalidateSize(), 400);
        return {
            focus(b) {
                if (!Number.isFinite(b?.lat)) return;
                setActive(b.id);
                const far = map.distance(map.getCenter(), [b.lat, b.lng]) > 3000;
                if (reduce) map.setView([b.lat, b.lng], 15);
                else map.flyTo([b.lat, b.lng], 15, { duration: far ? 1.1 : 0.6, easeLinearity: 0.2 });
            },
        };
    }
    function initBranches() {
        const tabs = $('#branch-tabs');
        if (!tabs || !branches.length) return;
        tabs.insertAdjacentHTML('beforeend', branches.map((b, i) => `<button type="button" data-value="${esc(b.id)}" aria-pressed="${i === 0}">${esc(b.name)}</button>`).join(''));
        let current = branches.find((b) => b.is_main) || branches[0];
        const hoursEl = $('#branch-hours');
        const paint = (b) => {
            const st = branchStatus(b);
            $$('[data-branch]').forEach((el) => {
                const k = el.dataset.branch;
                el.textContent = k === 'hours' ? st.text : (b[k] ?? '');
            });
            hoursEl?.classList.toggle('text-emerald-600', st.tone === 'open');
            hoursEl?.classList.toggle('text-chili-600', st.tone === 'closed');
            hoursEl?.classList.toggle('text-ink-3', st.tone === 'muted');
            $$('[data-branch-link]').forEach((a) => {
                const url = b[a.dataset.branchLink];
                a.href = url || '#';
                a.classList.toggle('hidden', !url);
            });
            const res = $('#reservasi');
            if (res?.branch) res.branch.value = b.id;
        };
        const show = (id) => {
            current = branches.find((b) => b.id === id) || current;
            paint(current);
            anim($$('[data-branch-anim]'), { opacity: [0, 1], y: [10, 0] }, { duration: 0.45, ease: EXPO, delay: stag(0.05) });
            map?.focus(current);
        };
        paint(current);
        const seg = initSegmented(tabs, show);
        const mainBtn = $$('button', tabs).find((x) => x.dataset.value === current.id);
        if (mainBtn) { $$('button', tabs).forEach((x) => x.setAttribute('aria-pressed', x === mainBtn)); seg.init(); }

        // Peta asli: Leaflet + OpenStreetMap, pin berlogo untuk tiap cabang. Dimuat saat bagian ini hampir terlihat.
        let map = null;
        const mapEl = $('#branch-map');
        if (mapEl) {
            const start = () => loadLeaflet().then((L) => {
                map = branchMap(L, mapEl, branches, current, (id) => $$('button', tabs).find((x) => x.dataset.value === id)?.click());
                $('#map-loading')?.classList.add('opacity-0');
                setTimeout(() => $('#map-loading')?.remove(), 600);
            }).catch(() => {
                const l = $('#map-loading');
                if (l) l.innerHTML = 'Peta tidak dapat dimuat. Gunakan tombol <b>Buka di Google Maps</b>.';
            });
            if ('IntersectionObserver' in window) {
                const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: '400px 0px' });
                io.observe(mapEl);
            } else start();
        }

        // Reservasi meja → WhatsApp
        const form = $('#reservasi');
        if (!form) return;
        fillBranchSelect(form.branch, current.id);
        form.date.min = new Date().toISOString().slice(0, 10);
        form.date.value = form.date.min;
        form.addEventListener('change', (e) => { if (e.target.name === 'branch') { const btn = $$('button', tabs).find((x) => x.dataset.value === e.target.value); btn?.click(); } });
        $$('[data-people]', form).forEach((b) => b.addEventListener('click', () => {
            form.people.value = Math.min(200, Math.max(1, (+form.people.value || 1) + +b.dataset.people));
            anim(form.people, { scale: [1.2, 1] }, spring(500, 18));
        }));
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const bad = [];
            if (!form.name.value.trim()) bad.push(form.name);
            if (!form.date.value) bad.push(form.date);
            if (!form.time.value) bad.push(form.time);
            if (bad.length) {
                bad.forEach((el) => { el.classList.add('is-invalid'); anim(el._ui || el, { x: [0, -6, 6, -4, 4, 0] }, { duration: 0.4 }); setTimeout(() => el.classList.remove('is-invalid'), 2000); });
                bad[0].focus();
                return;
            }
            const b = branches.find((x) => x.id === form.branch.value) || current;
            const tgl = new Date(form.date.value + 'T00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            const msg = [
                `*Reservasi Meja — ${branchName(b)}*`, '',
                `Nama: ${form.name.value.trim()}`,
                `Tanggal: ${tgl}`,
                `Jam: ${form.time.value}`,
                `Jumlah orang: ${form.people.value}`,
                form.note.value.trim() ? `Catatan: ${form.note.value.trim()}` : null,
                `Alamat cabang: ${b.address}`, '',
                'Mohon konfirmasi ketersediaan mejanya. Terima kasih!',
            ].filter((l) => l !== null).join('\n');
            window.open(waUrl(msg), '_blank', 'noopener');
            toast(`${check}<span>Membuka WhatsApp untuk reservasi…</span>`);
        });
    }

    /* ================================================================== BOOT */
    let rescued = false;
    const rescue = (err) => {
        if (rescued) return; rescued = true;
        if (err) console.error('[Kremes] animasi dimatikan karena error:', err);
        $$('[data-motion], [data-stagger] > *, [data-hero], [data-hero-line], #hero-bg, #chat-root, .shelf > *').forEach((el) => { el.style.opacity = 1; el.style.filter = 'none'; });
        $('#splash')?.remove();
        document.body.classList.remove('is-locked');
    };
    const safe = (fn) => { try { fn(); } catch (e) { rescue(e); } };
    [prepHero, prepReveal, initNavbar, initScrollScenes, initShelfPaddles, initMenu, initCart, initPromos, initCatering, initGallery, initLightbox, initTestimonials, initChat, initBranches, initSectionNav, initOrderSheet, initPickers].forEach(safe);

    let started = false;
    const start = () => {
        if (started) return; started = true;
        const sp = $('#splash');
        if (sp) { sp.remove(); document.body.classList.remove('is-locked'); }
        document.dispatchEvent(new CustomEvent('akp:ready'));
        safe(() => heroIntro().catch(rescue));
        safe(reveal);
    };
    // Splash ±2,4 dtk (sekali per sesi); batas 5 dtk hanya menutup splash, animasi tetap aktif.
    Promise.race([runSplash(), sleep(5000)]).then(start, start);
}
