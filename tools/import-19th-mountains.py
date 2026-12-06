#!/usr/bin/env python3
"""Import K. M. Alexander's 19th Century Mountains (CC BY 4.0) into sprites/mountains19/: plan-view mountains built by build-19th-mountains.py.
Usage: python3 -I abr-extract.py "19thCenturyMountains_KMAlexander.ai" <dir>   then
       python3 -I import-19th-mountains.py <dir> <pendrawn/editor/sprites>
Brush names decide the category; each category is scaled to a median height, recoloured to brown ink."""
import sys, os, re, json, statistics
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
INK = (58, 38, 24)
RULES = [  # (name pattern, category, target median height)
    (r'^Summit', 'montagne_plan', 70),
    (r'^Ridge', 'montagne_plan', 50),
    (r'^Slope', 'montagne_plan', 38),
]
L = json.load(open(os.path.join(SRC, 'names.json')))
groups = {}
for x in L:
    for pat, cat, target in RULES:
        if re.match(pat, x['name']): groups.setdefault((cat, target), []).append(x); break

def load(p):
    a = np.array(Image.open(p).split()[-1]); ys, xs = np.nonzero(a > 8)
    return None if not len(xs) else Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
PAL = [*INK] * 64; TRNS = bytes(min(255, i * 4 + (3 if i == 63 else 0)) for i in range(64))

man = json.load(open(os.path.join(OUT, 'manifest.json')))
os.makedirs(os.path.join(OUT, 'mountains19'), exist_ok=True)
count = {}
for (cat, target), xs in groups.items():
    ims = [(x, load(os.path.join(SRC, x['f']))) for x in xs]; ims = [(x, a) for x, a in ims if a is not None]
    k = target / statistics.median(a.height for _, a in ims)
    for x, a in ims:
        w, h = max(1, round(a.width * k)), max(1, round(a.height * k))
        if a.width > 2 * w: a = a.resize((2 * w, 2 * h), Image.LANCZOS)
        n = count[cat] = count.get(cat, 0) + 1; f = f'mountains19/{cat}-{n:02d}.png'
        q = Image.fromarray((np.array(a) // 4).astype('uint8'), 'P'); q.putpalette(PAL)
        q.save(os.path.join(OUT, f), optimize=True, transparency=TRNS)
        man.setdefault(cat, []).append({'f': f, 'w': w, 'h': h, 'set': 'mountains19', 'from': '19th Century Mountains (' + x['name'] + ')'})
json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(count, sum(count.values()))
