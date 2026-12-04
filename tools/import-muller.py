#!/usr/bin/env python3
"""Import a selection of K. M. Alexander's Müller set (CC0, .abr only) into sprites/muller/.
Usage: python3 -I abr-extract.py "Muller Cartography Brushes.abr" <dir>; python3 -I import-muller.py <dir> <sprites>
After import, 6 misnamed brushes were removed by hand: a town among the hills; a crown, a mill and three ferries among the woods."""
import sys, os, re, json, statistics
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]
INK = (58, 38, 24)
L = json.load(open(os.path.join(SRC, 'names.json')))
base = lambda x: re.sub(r'\s*\d+$', '', x['name'].strip())
GROUPS = [  # (category, target median height, names, how many: None = all, n = n most different)
    ('village_plan', 80, {'Walled City', 'City'}, None),
    ('etang_plan', 60, {'Lake', 'Lake -'}, None),
    ('foret_plan', 60, {'Forest', 'Wilds', ''}, 30),
    ('vigne', 50, {'Vineyard'}, None),
    ('colline', 60, {'Hill', 'Hills', 'Group of Hills'}, 30),
]
def load(p):
    a = np.array(Image.open(p).split()[-1]); ys, xs = np.nonzero(a > 8)
    return None if not len(xs) else Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
def pick(items, k):
    F = np.array([np.concatenate([np.array(a.resize((20, 20), Image.LANCZOS), float).ravel() / 255, [a.width / a.height * 3]]) for _, a in items])
    sel = [int(np.argmin(((F - F.mean(0)) ** 2).sum(1)))]; d = ((F - F[sel[0]]) ** 2).sum(1)
    while len(sel) < k:
        j = int(np.argmax(d)); sel.append(j); d = np.minimum(d, ((F - F[j]) ** 2).sum(1))
    return [items[i] for i in sorted(sel)]
PAL = [*INK] * 64; TRNS = bytes(min(255, i * 4 + (3 if i == 63 else 0)) for i in range(64))
man = json.load(open(os.path.join(OUT, 'manifest.json'))); os.makedirs(os.path.join(OUT, 'muller'), exist_ok=True)
for cat, target, names, n in GROUPS:
    items = [(x, load(os.path.join(SRC, x['f']))) for x in L if base(x) in names]
    items = [(x, a) for x, a in items if a is not None and a.width >= 12 and a.height >= 8]
    if n: items = pick(items, n)
    k = target / statistics.median(a.height for _, a in items); c = 0
    for x, a in items:
        w, h = max(1, round(a.width * k)), max(1, round(a.height * k))
        if a.width > 2 * w: a = a.resize((2 * w, 2 * h), Image.LANCZOS)
        c += 1; f = f'muller/{cat}-{c:02d}.png'
        q = Image.fromarray((np.array(a) // 4).astype('uint8'), 'P'); q.putpalette(PAL); q.save(os.path.join(OUT, f), optimize=True, transparency=TRNS)
        man.setdefault(cat, []).append({'f': f, 'w': w, 'h': h, 'set': 'muller', 'from': 'Müller (' + (x['name'].strip() or 'sans nom') + ')'})
    print(cat, c, 'k=%.2f' % k)
json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
