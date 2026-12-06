"""Render each brush pattern block (pats/NNN.txt) to a PNG strip; print its size."""
import sys,re,glob,os
from PIL import Image,ImageDraw
num=re.compile(r'^(-?[\d.]+(?: -?[\d.]+)*) ([mlLcCvVyY])$')
def bez(p0,p1,p2,p3,n=8):
  return [((1-t)**3*p0[0]+3*(1-t)**2*t*p1[0]+3*(1-t)*t*t*p2[0]+t**3*p3[0],(1-t)**3*p0[1]+3*(1-t)**2*t*p1[1]+3*(1-t)*t*t*p2[1]+t**3*p3[1]) for t in [i/n for i in range(1,n+1)]]
def parse(T):
  paths=[];cur=[];sub=[];pt=None
  for line in T:
    s=line.strip();m=num.match(s)
    if m:
      v=[float(x) for x in m.group(1).split()];op=m.group(2)
      if op=='m':
        if sub:cur.append(sub)
        sub=[(v[0],v[1])];pt=sub[0]
      elif op in 'lL':sub.append((v[0],v[1]));pt=(v[0],v[1])
      elif op in 'cC':sub+=bez(pt,(v[0],v[1]),(v[2],v[3]),(v[4],v[5]));pt=(v[4],v[5])
      elif op in 'vV':sub+=bez(pt,pt,(v[0],v[1]),(v[2],v[3]));pt=(v[2],v[3])
      elif op in 'yY':sub+=bez(pt,(v[0],v[1]),(v[2],v[3]),(v[2],v[3]));pt=(v[2],v[3])
      continue
    if s in ('f','F','b','B','s','S','n','N'):
      if sub:cur.append(sub);sub=[]
      if s in ('f','F','b','B') and cur:paths.append(cur)
      cur=[]
  return paths
def render(paths,k):
  xs=[p[0] for P in paths for S in P for p in S];ys=[p[1] for P in paths for S in P for p in S]
  x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys);W=int((x1-x0)*k)+4;H=int((y1-y0)*k)+4
  im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im)
  for P in paths:
    for S in P:
      if len(S)>=3:d.polygon([((x-x0)*k+2,(y1-y)*k+2) for x,y in S],fill=255)
  return im,(x1-x0,y1-y0)
if __name__=='__main__':
  out=sys.argv[2];os.makedirs(out,exist_ok=True);k=float(sys.argv[3])
  for f in sorted(glob.glob(sys.argv[1]+'/*.txt')):
    P=parse(open(f,encoding='latin1').read().split('\n'))
    if not P:print(f,'empty');continue
    im,sz=render(P,k);im.save(os.path.join(out,os.path.basename(f)[:-4]+'.png'));print(os.path.basename(f),len(P),'%.0fx%.0f'%sz)
