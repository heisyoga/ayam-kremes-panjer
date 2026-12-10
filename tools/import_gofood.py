"""Ubah data menu GoFood Panjer (gofood_panjer_raw.json) ke format kremes.json."""
import json, re, sys
from pathlib import Path
raw = json.loads(Path(sys.argv[1]).read_text())
target = Path(sys.argv[2]); d = json.loads(target.read_text())
IMG = 'https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/'
CATS = [  # (nama tab, seksi GoFood)
    ('Paket Hemat', ['PAKET HEMAT']),
    ('Paket Besar', ['PAKET BESAR']),
    ('Geprek Jago', ['PAKET GEPREK JAGO', 'GEPREK JAGO']),
    ('Kremes', ['KREMES']),
    ('Bebek', ['PROMO BEBEK']),
    ('Bakar & Saos', ['BAKAR PEDAS', 'SAOS PEDAS', 'Saos Manis']),
    ('Pecak, Penyet & Pesmol', ['SAMBAL PECAK', 'PENYETAN', 'PESMOL']),
    ('Promo + Es Teh', ['PROMO PAKET HEMAT + ES TEH', 'PROMO PAKET BESAR + ES TEH', 'PROMO GEPREK JAGO+ES TEH']),
    ('Minuman & Tambahan', ['Minuman', 'Lain-Lain']),
]
KEEP_UPPER = {'ES', 'HOT'}
def title(s):
    s = re.sub(r'\bBesarr\b', 'Besar', s, flags=re.I)
    words = s.split()
    out = []
    for w in words:
        if re.fullmatch(r'[A-Z]', w) or w.isdigit(): out.append(w)               # PAKET A, BESAR 1
        elif w.upper() == 'PREKGO': out.append('Prekgo')
        else: out.append(w[:1].upper() + w[1:].lower())
    return ' '.join(out).replace('Bkar Pds', 'Bakar Pedas')
def desc(s):
    parts = [p.strip(' ,') for p in re.split(r'\s*\+\s*', s or '') if p.strip(' ,')]
    if not parts: return ''
    t = ', '.join(p.lower() for p in parts)
    t = re.sub(r',(?=\S)', ', ', t)
    return t[:1].upper() + t[1:] + '.'
def section_label(name):
    return {'Saos Manis': 'Saos Manis', 'Lain-Lain': 'Tambahan'}.get(name, title(name.replace('+', ' + ')).replace('  ', ' '))

items = {r[0]: r for r in raw['items']}
murah = set(dict(raw['secs'])['Menu Murah'])
sec_items = dict(raw['secs'])
menus, seen, mid = [], set(), 1
categories = []
for ci, (cname, secs) in enumerate(CATS, start=1):
    categories.append({'id': ci, 'name': cname, 'slug': re.sub(r'[^a-z0-9]+', '-', cname.lower()).strip('-'), 'sort_order': ci, 'gofood_sections': secs})
    for sec in secs:
        for uid in sec_items[sec]:
            if uid in seen: continue
            seen.add(uid)
            _, name, de, price, status, img = items[uid]
            nm = title(name)
            menus.append({
                'id': mid, 'category_id': ci, 'name': nm, 'slug': re.sub(r'[^a-z0-9]+', '-', nm.lower()).strip('-') + f'-{mid}',
                'description': desc(de), 'price': price,
                'image_url': (IMG + img[1:]) if img.startswith('~') else (img or None),
                'spicy_level': 2 if re.search(r'pedas|pecak', name, re.I) else 0,
                'is_best_seller': False, 'is_menu_murah': uid in murah,
                'is_available': status == 1, 'section': section_label(sec), 'gofood_ref': uid,
            })
            mid += 1
missing = [u for u in items if u not in seen]
assert not missing, missing
d['categories'] = categories
d['menus'] = menus
d['store']['menu_source'] = 'GoFood cabang Panjer (Tukad Pakerisan), diambil 8 Desember 2026. Harga = harga GoFood.'
d['store']['gofood_hours_panjer'] = '07.00–23.45'
target.write_text(json.dumps(d, ensure_ascii=False, indent=2))
print(len(menus), 'menu,', len(categories), 'kategori;', sum(m['is_menu_murah'] for m in menus), 'menu murah;', sum(not m['is_available'] for m in menus), 'habis;', sum(1 for m in menus if not m['image_url']), 'tanpa foto')
for c in categories: print(f"  {c['id']}. {c['name']:24s} {sum(1 for m in menus if m['category_id']==c['id'])} item")
for m in menus[:3] + menus[-3:]: print('   ', m['name'], '|', m['description'], '|', m['price'], '|', m['section'])
