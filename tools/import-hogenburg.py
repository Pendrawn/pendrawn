#!/usr/bin/env python3
"""Import K. M. Alexander's Hogenburg PNG pack (CC0) into Pendrawn's sprites/hogenburg/.
Usage: python3 -I hogenburg.py <pack dir> <pendrawn/editor/sprites>
Recolours to brown ink, crops to the drawing, keeps up to 2x the display size;
the manifest's w/h give the display size on the map."""
import sys, os, re, glob, json
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
INK = (58, 38, 24)
nat = lambda p: [int(x) if x.isdigit() else x for x in re.split(r'(\d+)', p)]
def files(d): return sorted(glob.glob(os.path.join(SRC, d, '*.png')), key=nat)

WG = 'Buildings/Walls & Gates/'
# (folder, category, scale, keep: None = all, or set of 1-based indices, or callable)
PLAN = [
 ('Buildings/Castles', 'chateau', .55, None),
 *[(WG + d, 'enceinte', .75, None) for d in ['Horizontal Walls', 'Vertical Walls', 'Corners', 'Short Walls', 'Towerless Walls', 'Unique Walls', 'Fences']],
 *[(WG + d, 'porte', .75, None) for d in ['Gates', 'Horizontal Gates', 'Towers', 'Vertical Towers']],
 ('Buildings/Individual Buildings', 'maison', .6, None),
 ('Buildings/Groups of Buildings', 'village', 1.0, None),
 ('Buildings/Horizontal Rows of Buildings', 'village', 1.0, None),
 ('Buildings/Vertical Rows of Buildings', 'village', 1.0, None),
 ('Buildings/Blocks', 'quartier', .65, None),
 ('Buildings/Open Blocks', 'quartier', .65, None),
 ('Buildings/Unique Blocks', 'quartier', .65, None),
 ('Buildings/Unique Buildings', 'edifice', .55, lambda i: i not in (18, 19, 49, 51, 53)),
 ('Buildings/Unique Buildings', 'tente', .4, {18, 19, 49, 51, 53}),
 ('Buildings/Shrines and Monuments/Monuments', 'edifice', .55, None),
 ('Buildings/Shrines and Monuments/Sepulchres', 'edifice', .55, None),
 ('Buildings/Shrines and Monuments/Shrines', 'edifice', .55, None),
 ('Buildings/Fountains', 'fontaine', .55, None),
 ('Fauna/Animals', 'animal', 1.0, None),
 ('Fauna/People/Individuals', 'personnage', .4, None),
 ('Fauna/People/Pairs', 'personnage', .4, None),
 ('Fauna/People/Crowds', 'personnage', .4, None),
 ('Fauna/People/Angels', 'figure', .9, None),
 ('Fauna/People/Death', 'figure', .9, None),
 ('Fauna/People/Torture', 'calvaire', .6, {1, 2, 3}),
 ('Fauna/People/Torture', 'figure', .9, {4, 5}),
 ('Fauna/People/Objects', 'objet', .6, None),
 ('Flora/Bushes', 'broussaille', 1.0, None),
 ('Flora/Forests', 'foret', .5, None),
 ('Flora/Unique Trees', 'arbre', .45, lambda i: i not in (6, 7, 8)),  # 6-8: palm trees
 ('Flora/Individual Trees', 'arbre', .45, 'pick15'),
 ('Landforms/Caves', 'grotte', .45, None),
 ('Landforms/Ponds', 'mare', .55, None),
 ('Landforms/Rocks', 'rocher', .45, None),
]

def load(p):
    im = Image.open(p).convert('RGBA')
    a = np.array(im)[..., 3]
    ys, xs = np.nonzero(a > 8)
    if not len(xs): return None
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

def ink(im):
    a = im.split()[3]
    out = Image.new('RGBA', im.size, INK + (255,)); out.putalpha(a); return out

def pick(paths, k=15):
    """k most different drawings: farthest-point sampling on small alpha thumbnails."""
    feats = []
    for p in paths:
        im = load(p); t = np.array(im.split()[3].resize((20, 20), Image.LANCZOS), float) / 255
        feats.append(np.concatenate([t.ravel(), [im.width / im.height * 3]]))
    F = np.array(feats); c = F.mean(0)
    sel = [int(np.argmin(((F - c) ** 2).sum(1)))]
    d = ((F - F[sel[0]]) ** 2).sum(1)
    while len(sel) < k:
        j = int(np.argmax(d)); sel.append(j); d = np.minimum(d, ((F - F[j]) ** 2).sum(1))
    return sorted(sel)

man = json.load(open(os.path.join(OUT, 'manifest.json')))
os.makedirs(os.path.join(OUT, 'hogenburg'), exist_ok=True)
count = {}
for folder, cat, k, keep in PLAN:
    ps = files(folder)
    if keep == 'pick15': idx = [i + 1 for i in pick(ps)]
    elif keep is None: idx = range(1, len(ps) + 1)
    elif callable(keep): idx = [i for i in range(1, len(ps) + 1) if keep(i)]
    else: idx = sorted(keep)
    for i in idx:
        p = ps[i - 1]; im = load(p)
        if im is None: continue
        w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
        if im.width > 2 * w: im = im.resize((2 * w, 2 * h), Image.LANCZOS)
        n = count[cat] = count.get(cat, 0) + 1
        f = f'hogenburg/{cat}-{n:02d}.png'
        ink(im).save(os.path.join(OUT, f), optimize=True)
        man.setdefault(cat, []).append({'f': f, 'w': w, 'h': h, 'set': 'hogenburg',
                                        'from': 'Hogenburg (' + os.path.relpath(p, SRC) + ')'})
json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(count, sum(count.values()))
