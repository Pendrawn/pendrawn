#!/usr/bin/env python3
"""Import the relief hachures of K. M. Alexander's Zatta set (CC0, .abr only) as 'Collines (plan)'.
Usage: python3 -I abr-extract.py "Zatta Cartography Brushes 2.0.abr" <dir>; python3 -I import-zatta.py <dir> <sprites>
Fragments are grouped by slope direction (N, NE, E, SE, S, SW, W, NW), then summits (crowns, circle)."""
import sys, os, re, json, statistics
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]
INK = (58, 38, 24); TARGET = 70
ORDER = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'crown', 'circle']
def key(name):
    m = re.match(r"\s*((?:north|south|east|west|crown|circle)(?:\s*(?:east|west))?)", name, re.I)
    return re.sub(r"\s+", "", m.group(1).lower()) if m else None
L = json.load(open(os.path.join(SRC, 'names.json')))
sel = [(key(x['name']), x) for x in L]; sel = [(k, x) for k, x in sel if k]
sel.sort(key=lambda t: ORDER.index(t[0]))
def load(p):
    a = np.array(Image.open(p).split()[-1]); ys, xs = np.nonzero(a > 8)
    return None if not len(xs) else Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
PLAN_ONLY = len(sys.argv) > 3 and sys.argv[3] == 'plan'
if PLAN_ONLY: sel = []
ims = [(k, x, load(os.path.join(SRC, x['f']))) for k, x in sel]; ims = [t for t in ims if t[2] is not None]
k0 = 1 if PLAN_ONLY else TARGET / statistics.median(max(a.width, a.height) for _, _, a in ims)
PAL = [*INK] * 64; TRNS = bytes(min(255, i * 4 + (3 if i == 63 else 0)) for i in range(64))
man = json.load(open(os.path.join(OUT, 'manifest.json'))); os.makedirs(os.path.join(OUT, 'zatta'), exist_ok=True)
cat = 'colline_plan'; man.setdefault(cat, []); n = 0
for k, x, a in ims:
    w, h = max(1, round(a.width * k0)), max(1, round(a.height * k0))
    if a.width > 2 * w: a = a.resize((2 * w, 2 * h), Image.LANCZOS)
    n += 1; f = f'zatta/{cat}-{n:03d}.png'
    q = Image.fromarray((np.array(a) // 4).astype('uint8'), 'P'); q.putpalette(PAL); q.save(os.path.join(OUT, f), optimize=True, transparency=TRNS)
    man[cat].append({'f': f, 'w': w, 'h': h, 'set': 'zatta', 'from': 'Zatta (' + x['name'].split('\n')[0][:40] + ')'})
if not PLAN_ONLY: json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter; print(n, Counter(k for k, _, _ in ims))

# --- plan-view woods, field and walled garden (second pass) ---
if len(sys.argv) > 3 and sys.argv[3] == 'plan':
    man = json.load(open(os.path.join(OUT, 'manifest.json')))
    def ok_wood(x):
        n = x['name'].strip()
        if re.match(r'^Trees?\b', n): return True
        return n == '' and Image.open(os.path.join(SRC, x['f'])).width > 50
    groups = [('foret_plan', 80, [x for x in L if ok_wood(x)]),
              ('champ_plan', 100, [x for x in L if x['name'].startswith('Fields') or x['name'].startswith('Walled Garden')])]
    for cat, target, xs in groups:
        ims = [(x, load(os.path.join(SRC, x['f']))) for x in xs]; ims = [(x, a) for x, a in ims if a is not None]
        k = target / statistics.median(a.height for _, a in ims); n = 0
        for x, a in ims:
            w, h = max(1, round(a.width * k)), max(1, round(a.height * k))
            if a.width > 2 * w: a = a.resize((2 * w, 2 * h), Image.LANCZOS)
            n += 1; f = f'zatta/{cat}-{n:02d}.png'
            q = Image.fromarray((np.array(a) // 4).astype('uint8'), 'P'); q.putpalette(PAL); q.save(os.path.join(OUT, f), optimize=True, transparency=TRNS)
            man.setdefault(cat, []).append({'f': f, 'w': w, 'h': h, 'set': 'zatta', 'from': 'Zatta (' + (x['name'].strip() or 'Trees') + ')'})
        print(cat, n)
    json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
