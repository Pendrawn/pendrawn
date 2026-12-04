"""Extract the sampled brushes of a Photoshop .abr (v6, subversion 1 or 2) as PNGs (ink = black, alpha = brush).
Usage: python3 -I abr.py file.abr outdir   -> outdir/NNN.png and outdir/names.json (uuid -> preset name)"""
import sys, struct, os, json, re
import numpy as np
from PIL import Image
d = open(sys.argv[1], 'rb').read(); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
ver, sub = struct.unpack('>HH', d[:4])
def packbits(buf, n):
    o = bytearray(); i = 0
    while len(o) < n:
        c = buf[i]; i += 1
        if c > 127: c = 256 - c; o += bytes([buf[i]]) * (c + 1); i += 1
        else: o += buf[i:i + c + 1]; i += c + 1
    return bytes(o[:n]), i
i = 4; sections = {}
while i < len(d) - 12:
    key = d[i + 4:i + 8]; ln = struct.unpack('>I', d[i + 8:i + 12])[0]; sections[key] = (i + 12, ln); i += 12 + ln + (-ln % 4)
p, ln = sections[b'samp']; end = p + ln; k = 0; ids = []
while p < end - 4:
    bs = struct.unpack('>I', d[p:p + 4])[0]; nxt = p + 4 + bs + (-bs % 4); q = p + 4
    idl = d[q]; uid = d[q + 1:q + 1 + idl].decode('latin1'); q += 1 + idl
    q += 10 if sub == 1 else 264
    t, l, b, r = struct.unpack('>4i', d[q:q + 16]); q += 16
    depth, comp = struct.unpack('>hB', d[q:q + 3]); q += 3
    w, h = r - l, b - t
    if depth == 8 and 0 < w < 20000 and 0 < h < 20000:
        if comp == 0: px = d[q:q + w * h]
        else:
            rl = struct.unpack(f'>{h}H', d[q:q + 2 * h]); q += 2 * h; rows = []
            for n in rl: rows.append(packbits(d[q:q + n], w)[0]); q += n
            px = b''.join(rows)
        a = np.frombuffer(px, np.uint8).reshape(h, w)
        im = Image.new('L', (w, h), 0); im.putalpha(Image.fromarray(a))
        k += 1; im.save(os.path.join(out, f'{k:03d}.png')); ids.append(uid)
    p = nxt
# preset names: the desc section lists, in order, 'Nm  ' names and 'sampledData' uuids
dp, dl = sections.get(b'desc', (0, 0)); desc = d[dp:dp + dl]
names = {}
for m in re.finditer(rb'Nm  TEXT(....)', desc):
    n = struct.unpack('>I', m.group(1))[0]; s = desc[m.end():m.end() + 2 * n].decode('utf-16-be').rstrip('\x00')
    u = re.search(rb'sampledDataTEXT(....)', desc[m.end():m.end() + 4000])
    if u:
        un = struct.unpack('>I', u.group(1))[0]; o = m.end() + u.end()
        names[desc[o:o + 2 * un].decode('utf-16-be').rstrip('\x00')] = s
json.dump([{'f': f'{j + 1:03d}.png', 'uuid': ids[j], 'name': names.get(ids[j], '')} for j in range(len(ids))], open(os.path.join(out, 'names.json'), 'w'), ensure_ascii=False, indent=0)
print(ver, sub, k, 'brushes,', sum(1 for x in ids if x in names), 'named')
