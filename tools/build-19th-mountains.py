"""Lay K. M. Alexander's 19th Century Mountains pattern-brush side tiles along new paths (rings, ridges, arcs),
"""Usage: python3 -I ai-private.py file.ai native.txt ; split the %AI8_BeginBrushPattern blocks into pats/NNN.txt ; python3 -I build-19th-mountains.py pats outdir ; python3 -I import-19th-mountains.py outdir <sprites>"""
as Illustrator would with a pattern brush, and render each shape to a PNG (white on black alpha)."""
import sys,os,json,math,random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ai_pat import parse
from PIL import Image,ImageDraw
PAT,OUT=sys.argv[1],sys.argv[2];os.makedirs(OUT,exist_ok=True)
def tile(k):
  P=parse(open(f'{PAT}/{k:03d}.txt',encoding='latin1').read().split('\n'))
  xs=[p[0] for Q in P for S in Q for p in S];ys=[p[1] for Q in P for S in Q for p in S]
  return P,min(xs),max(xs),min(ys),max(ys)
def resample(pts,closed,step=0.5):
  if closed:pts=pts+[pts[0]]
  out=[pts[0]]
  for a,b in zip(pts,pts[1:]):
    d=math.dist(a,b);n=max(1,int(d/step))
    for i in range(1,n+1):out.append((a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))
  return out
def along(path,closed,k,depth,flip=False):
  """pattern brush: tiles side by side along the path; v across (outward when flip=False for a clockwise path)"""
  P,x0,x1,y0,y1=tile(k);L=x1-x0;pts=resample(path,closed)
  cum=[0]
  for a,b in zip(pts,pts[1:]):cum.append(cum[-1]+math.dist(a,b))
  tot=cum[-1];n=max(1,round(tot/L));sc=tot/(n*L);hk=depth/(y1-y0)
  def at(s):
    s=min(max(s,0),tot-1e-6);import bisect;i=max(1,bisect.bisect_right(cum,s));a,b=pts[i-1],pts[i]
    t=(s-cum[i-1])/max(1e-9,cum[i]-cum[i-1]);x,y=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t
    dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1;nx,ny=dy/l,-dx/l
    return x,y,(-nx,-ny) if flip else (nx,ny)
  polys=[]
  for i in range(n):
    for Q in P:
      for S in Q:
        if len(S)<3:continue
        poly=[]
        for (u,v) in S:
          x,y,(nx,ny)=at((i*L+(u-x0))*sc);w=(v-y0)*hk
          poly.append((x+nx*w,y+ny*w))
        polys.append(poly)
  return polys
def blob(rx,ry,R,wob=.12,n=90,pinch=0):
  ph=[R.uniform(0,6.28) for _ in range(3)]
  pts=[]
  for i in range(n):
    a=-2*math.pi*i/n   # clockwise in y-down screen coords -> normal points outward
    r=1+wob*(.5*math.sin(2*a+ph[0])+.3*math.sin(3*a+ph[1])+.2*math.sin(5*a+ph[2]))
    py=ry*math.sin(a)*(1-pinch*math.cos(a)**2*0) ; px=rx*math.cos(a)
    if pinch: py*= (1-pinch*math.exp(-(math.cos(a)*2)**2))
    pts.append((px*r,py*r))
  return pts
def arc(r,a0,a1,R,n=60):
  ph=R.uniform(0,6.28)
  return [(r*math.cos(a)*(1+.06*math.sin(3*a+ph)), r*math.sin(a)*(1+.04*math.sin(2*a+ph))) for a in [a0+(a1-a0)*i/n for i in range(n+1)]]
def save(polys,name,meta):
  xs=[p[0] for Q in polys for p in Q];ys=[p[1] for Q in polys for p in Q];k=6
  x0,y0=min(xs),min(ys);W=int((max(xs)-x0)*k)+8;H=int((max(ys)-y0)*k)+8
  im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im)
  for Q in polys:d.polygon([((x-x0)*k+4,(y-y0)*k+4) for x,y in Q],fill=255)
  rgba=Image.new('LA',(W,H),0);rgba.putalpha(im);rgba.save(f'{OUT}/{name}.png');meta.append({'f':name+'.png','name':name})
R=random.Random(19);meta=[]
SIDE=[2,10,20,32,48,52,55,59,6,17,29,38,49,16,23,56]
# summits: rings, hachures outward
for j,k in enumerate([2,10,20,32,48,52,55,59]):
  r=R.uniform(16,24);save(along(blob(r,r*R.uniform(.75,.95),R),True,k,R.uniform(12,18),flip=True),f'Summit {j+1}',meta)
# ridges: elongated, sometimes pinched (two summits)
for j,k in enumerate([6,17,29,38,49,2,48]):
  rx=R.uniform(45,75);save(along(blob(rx,rx*R.uniform(.28,.4),R,wob=.08,pinch=R.choice([0,.45])),True,k,R.uniform(12,18),flip=True),f'Ridge {j+1}',meta)
# slopes: open arcs, hachures falling outward
for j,k in enumerate([16,23,56,10,20,52,59,6]):
  r=R.uniform(30,55);a=R.uniform(.5,1.2);save(along(arc(r,-math.pi/2-a,-math.pi/2+a,R)[::-1],False,k,R.uniform(10,16),flip=True),f'Slope {j+1}',meta)
json.dump(meta,open(f'{OUT}/names.json','w'));print(len(meta))
