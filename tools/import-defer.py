#!/usr/bin/env python3
"""Import K. M. Alexander's de Fer PNG packs (Settlement, Cartography, Cartography Bonus; CC0) into
Pendrawn's sprites/defer/. Usage: python3 -I defer.py <dir holding the three unzipped packs> <pendrawn/editor/sprites>
Each folder is scaled so its median height matches the median of the category's original symbols
(or the height given here); images are recoloured to brown ink, cropped, and stored as 64-level alpha palettes."""
import sys, os, re, glob, json, statistics
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
INK = (58, 38, 24)
BASE = {'vischer', 'blaeu', 'braun', 'gomboust', 'lisle', 'pendrawn'}
nat = lambda p: [int(x) if x.isdigit() else x.lower() for x in re.split(r'(\d+)', p)]
S = 'settlement-brushes-2.0-png-pack/de Fer Settlement Brushes 2.0 PNG Pack/'
C = 'cartography-brushes-2.0-png-pack/de Fer Cartography Brushes 2.0 PNG Pack/'
B = 'cartography-2.0-bonus-png-pack/de Fer Cartography 2.0 BONUS PNG Pack/'
def files(d, names=None):
    ps = sorted(glob.glob(os.path.join(SRC, d, '*.png')), key=nat)
    return ps if names is None else [p for p in ps if os.path.basename(p)[:-4] in names]

# (folder, category, target median height or None = category's original median, filter)
PLAN = [
 (S + 'Settlements/Mansion', 'manoir', None, None),
 (C + 'Settlements/Unique Settlements', 'manoir', None, {'Mansion 001', 'Mansion 002'}),
 (S + 'Settlements/Unique', 'chateau', 70, {'Castle'}),
 (S + 'Settlements/Village', 'village', 60, None),
 (S + 'Settlements/Town', 'village', 80, None),
 (S + 'Settlements/Combinations', 'village', 70, None),
 (B + 'Other', 'village', 90, {'Large Walled Village', 'Small Walled Village'}),
 (S + 'Settlements/Homesteads', 'maison', None, None),
 (S + 'Settlements/Inn', 'maison', None, None),
 (S + 'Settlements/Unique', 'maison', None, {'Barn', 'Double Barns'}),
 (C + 'Settlements/Individual Structures/Peaked Structures', 'maison', 36, None),
 (C + 'Settlements/Individual Structures/Square Structures', 'maison', 36, None),
 (S + 'Religious Settlements/Churches', 'eglise', None, None),
 (S + 'Religious Settlements/Chapel', 'eglise', None, None),
 (C + 'Settlements/Unique Settlements', 'eglise', None, {'Church 001', 'Church 002', 'Church 003'}),
 (S + 'Religious Settlements/Abbey', 'monastere', 80, None),
 (S + 'Settlements/Unique', 'ruine', 45, {'Ruins 001', 'Ruins 002'}),
 (S + 'Settlements/Unique', 'edifice', 40, {'Monument 001', 'Monument 002'}),
 (S + 'Points of Interest/Windmills', 'moulin', None, None),
 (S + 'Points of Interest/Tiny Windmills', 'moulin', 40, None),
 (S + 'Points of Interest/Mill', 'moulin_plan', 30, None),
 (S + 'Points of Interest/Cross', 'calvaire', 45, None),
 (S + 'Points of Interest/Gallows', 'justice', 45, None),
 (S + 'Points of Interest/Gibbet', 'justice', 45, None),
 (S + 'Points of Interest/Ferry Landings', 'bac', 26, None),
 (S + 'Points of Interest/Fields', 'champ_plan', 110, lambda n: n.startswith('Field')),
 (S + 'Points of Interest/Fields', 'colline_cultivee', 90, {'Orchard and Hill 001'}),
 (S + 'Flora/Forests', 'foret', None, None),
 (C + 'Flora/Forests', 'foret', None, None),
 (S + 'Flora/Big Trees', 'arbre', 40, None),
 (B + 'Other', 'arbre', 40, {'Tree 001', 'Tree 002', 'Tree w_ Birds'}),
 (C + 'Flora/Individual Trees', 'arbre', 32, 'pick12'),
 (C + 'Landforms/Swamps', 'marais', None, None),
 (C + 'Landforms/Mountains', 'colline', 70, None),
 (C + 'Landforms/Mountain Pairs', 'colline', 70, None),
 (C + 'Cartouches/Animals', 'animal', 34, {'Dog 001 (Normal Dog)', 'Dog 002 (Upset Dog)', 'Dog 003 (Skinny Puppy)', 'Elk 001 (Thirsty)', 'Elk 002 (Snooty)', 'Sheep', 'Squirrel'}),
 (B + 'Animals', 'animal', 34, lambda n: re.match(r'(Cow|Dog|Fox|Old Goat|Running Cow|Rearing Elk|Running Elk|Small Elk|Sitting Fox|Weird Cat)', n)),
 (B + 'Watercraft', 'bateau', None, {'Ship 001', 'Ship 002'}),
 (B + 'People', 'personnage', 30, {'Pitchfork Wielder 001'}),
]

def load(p):
    im = Image.open(p).convert('RGBA'); a = np.array(im)[..., 3]
    ys, xs = np.nonzero(a > 8)
    return None if not len(xs) else im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))

def pick(paths, k):
    feats = []
    for p in paths:
        im = load(p); t = np.array(im.split()[3].resize((20, 20), Image.LANCZOS), float) / 255
        feats.append(np.concatenate([t.ravel(), [im.width / im.height * 3]]))
    F = np.array(feats); sel = [int(np.argmin(((F - F.mean(0)) ** 2).sum(1)))]; d = ((F - F[sel[0]]) ** 2).sum(1)
    while len(sel) < k:
        j = int(np.argmax(d)); sel.append(j); d = np.minimum(d, ((F - F[j]) ** 2).sum(1))
    return [paths[i] for i in sorted(sel)]

PAL = [*INK] * 64; TRNS = bytes(min(255, i * 4 + (3 if i == 63 else 0)) for i in range(64))
def save(im, path):
    a = np.array(im.split()[3]) // 4
    out = Image.fromarray(a.astype('uint8'), 'P'); out.putpalette(PAL); out.save(path, optimize=True, transparency=TRNS)

man = json.load(open(os.path.join(OUT, 'manifest.json')))
os.makedirs(os.path.join(OUT, 'defer'), exist_ok=True)
count = {}
for folder, cat, target, keep in PLAN:
    ps = files(folder)
    if keep == 'pick12': ps = pick(ps, 12)
    elif isinstance(keep, set): ps = [p for p in ps if os.path.basename(p)[:-4] in keep]
    elif callable(keep): ps = [p for p in ps if keep(os.path.basename(p)[:-4])]
    ims = [(p, load(p)) for p in ps]; ims = [(p, im) for p, im in ims if im is not None]
    if not ims: print('rien dans', folder, keep); continue
    if target is None:
        target = statistics.median(e['h'] for e in man[cat] if e.get('set', 'vischer') in BASE)
    k = target / statistics.median(im.height for _, im in ims)
    for p, im in ims:
        w, h = max(1, round(im.width * k)), max(1, round(im.height * k))
        if im.width > 2 * w: im = im.resize((2 * w, 2 * h), Image.LANCZOS)
        n = count[cat] = count.get(cat, 0) + 1
        f = f'defer/{cat}-{n:02d}.png'; save(im, os.path.join(OUT, f))
        man.setdefault(cat, []).append({'f': f, 'w': w, 'h': h, 'set': 'defer', 'from': 'de Fer (' + os.path.relpath(p, SRC).split('PNG Pack/', 1)[-1] + ')'})
json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(count, sum(count.values()))
