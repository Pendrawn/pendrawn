/* Pendrawn editor — Animals, riders and other sketches, drawn procedurally. */
/* ---------- animaux et cavaliers : croquis gribouillés ---------- */
// Repère : pieds à y=0, tête vers la gauche (x négatif), corps vers la droite.
function scrib(ctx,r,pts,w=1,j=.6,p=2){sketch(ctx,pts,r,w,j,p)}
function blob(ctx,r,pts,w=1.1,fill=true,j=.55){const S=spline(pts,true,4);if(fill)texFill(ctx,S);scrib(ctx,r,S,w,j,2);return S}
function legs4(ctx,r,xs,y0,len,o={}){const J=a=>(r()-.5)*a;
  xs.forEach((x,k)=>{const far=k%2===1,sw=(o.walk?(k<2?1:-1)*(k%2?-1:1)*(o.walk):0)+J(.8);
    const knee=[x+sw*.4+J(.6),y0+len*.5],foot=[x+sw+J(.6),0];
    ctx.save();if(far)ctx.globalAlpha=.75;scrib(ctx,r,[[x,y0],knee,foot],o.lw||1,.35,1);
    if(o.hoof)scrib(ctx,r,[[foot[0]-.8,0],[foot[0]+.9,0]],(o.lw||1)*1.1,.1,1);ctx.restore()})}
function hatchIn(ctx,r,S,x0,x1,y0,y1,step=2.2,a=.5){ctx.save();ctx.beginPath();S.forEach((q,k)=>k?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();
  for(let x=x0;x<x1;x+=step+r()*.8)scrib(ctx,r,[[x,y1],[x+(y1-y0)*a,y0]],.5,.3,1);ctx.restore()}
function groundTick(ctx,r,x0,x1){scrib(ctx,r,[[x0,.6],[(x0+x1)/2,.2+(r()-.5)],[x1,.7]],.6,.5,1)}

const ANIMALS=[
 // 0 vache
 (ctx,r,v)=>{const down=v===1;
   legs4(ctx,r,[-9,-7,7,9],-9,9,{hoof:1,lw:1.15});
   const S=blob(ctx,r,[[-12,-17],[-5,-18.4],[2,-17.4],[9,-18.8],[12.8,-16.6],[13,-12],[10,-9],[0,-8.4],[-9,-8.6],[-12.8,-12]]);
   hatchIn(ctx,r,S,-2,6,-17,-12,1.8,.4);hatchIn(ctx,r,S,7,11,-14,-10,1.8,.4);
   scrib(ctx,r,[[3,-8.8],[3.4,-7.6],[5,-7.7],[5.2,-8.9]],.7,.2,1);// pis
   scrib(ctx,r,[[12.6,-16.5],[14.6,-11],[14.2,-6.5]],.7,.3,1);scrib(ctx,r,[[13.6,-6.8],[14.8,-5.2],[14.3,-6.3]],.9,.2,1);
   const hx=down?-17:-17,hy=down?-5:-17.5;blob(ctx,r,[[-10,-17.2],[hx+3.6,hy-2],[hx+4.4,hy+3.4],[-12.4,-10.6]],1);
   blob(ctx,r,[[hx+4.4,hy-3],[hx,hy-2.6],[hx-3.4,hy+2],[hx-2.2,hy+4.4],[hx+2.4,hy+4],[hx+5,hy+.6]],1.05);
   ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(hx+1.2,hy-.4,.6,0,7);ctx.fill();
   scrib(ctx,r,[[hx+2,hy-2.2],[hx+1.2,hy-4.4],[hx+3.2,hy-5]],.8,.2,1);scrib(ctx,r,[[hx+3.6,hy-1.6],[hx+5.8,hy-2.6]],.8,.2,1);
   if(down)scrib(ctx,r,[[hx-3,0.3],[hx-1.5,-1.5],[hx,0.3],[hx+1.4,-1.2]],.6,.3,1);groundTick(ctx,r,-13,13)},
 // 1 mouton
 (ctx,r,v)=>{const down=v===1;legs4(ctx,r,[-6,-4.5,5,6.5],-6,6,{lw:.9});
   const pts=[];for(let k=0;k<14;k++){const a=k/14*6.283,rr=k%2?1:1.18;pts.push([Math.cos(a)*9.5*rr+.5,-11+Math.sin(a)*5.4*rr])}
   const S=blob(ctx,r,pts,1);
   for(let k=0;k<5;k++){const x=-5+k*2.6+(r()-.5)*1.5,y=-12+(r()-.5)*4;scrib(ctx,r,[[x,y],[x+1.2,y-1],[x+1.8,y+.3],[x+.6,y+.9]],.5,.2,1)}
   const hx=-11.5,hy=down?-5:-14;blob(ctx,r,[[hx+2.5,hy-2],[hx-.5,hy-1.8],[hx-2.6,hy+1.2],[hx-.6,hy+2.6],[hx+2.6,hy+1.2]],.9);
   hatchIn(ctx,r,spline([[hx+2.5,hy-2],[hx-.5,hy-1.8],[hx-2.6,hy+1.2],[hx-.6,hy+2.6],[hx+2.6,hy+1.2]],true,4),hx-3,hx+3,hy-2,hy+3,1.1,.2);
   scrib(ctx,r,[[hx+2,hy-1.4],[hx+4.2,hy-.2]],.8,.2,1);groundTick(ctx,r,-11,10)},
 // 2 cochon
 (ctx,r)=>{legs4(ctx,r,[-6,-4.5,5.5,7],-5,5,{lw:1.1});
   const S=blob(ctx,r,[[-10,-11],[-4,-14.5],[5,-14.6],[10.5,-12],[11.5,-8],[8,-5],[-2,-4.6],[-9,-6],[-11.2,-8.5]]);
   hatchIn(ctx,r,S,-6,10,-9,-5,2,.3);
   scrib(ctx,r,[[-10.5,-11],[-14,-10],[-14.4,-7.4],[-11,-6.6]],1,.3,1);scrib(ctx,r,[[-14.3,-10.2],[-14.6,-7.2]],1.1,.1,1);
   scrib(ctx,r,[[-8.6,-11.8],[-7.4,-15],[-6,-12.4]],.8,.2,1);ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(-10.6,-10.2,.55,0,7);ctx.fill();
   scrib(ctx,r,[[11.2,-10.5],[13,-11.4],[13.4,-9.6],[12,-9.4],[12.8,-12.6]],.6,.15,1);groundTick(ctx,r,-11,11)},
 // 3 cerf
 (ctx,r,v)=>{const down=v===1;legs4(ctx,r,[-7,-5.6,6.5,8],-11,11,{walk:v===2?1.6:0,lw:.85,hoof:1});
   const S=blob(ctx,r,[[-9,-18.5],[-2,-20],[6,-19.8],[10,-18.2],[10.4,-14.5],[7,-11.6],[-3,-11.4],[-8.6,-13],[-9.8,-16]],1);
   hatchIn(ctx,r,S,-6,9,-15,-11.5,2,.3);scrib(ctx,r,[[10,-18.6],[11.4,-19.6],[10.8,-17.4]],.8,.2,1);
   const hx=down?-14.5:-12.5,hy=down?-5.5:-26.5;blob(ctx,r,[[-6.8,-19.4],[hx+2.6,hy-.6],[hx+4,hy+2.4],[-9.8,-14.6]],.95);
   blob(ctx,r,[[hx+3.4,hy-1.8],[hx,hy-1.8],[hx-3.8,hy+.8],[hx-3,hy+2.2],[hx+3.6,hy+2.8]],.95);
   ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(hx+.6,hy-.3,.5,0,7);ctx.fill();
   scrib(ctx,r,[[hx+2.6,hy-1],[hx+4.4,hy-2.4]],.7,.2,1);
   const ax=hx+1.4,ay=hy-1.4,A=(s)=>{scrib(ctx,r,[[ax,ay],[ax+2*s,ay-4],[ax+1.5*s,ay-8],[ax+3*s,ay-11]],.8,.25,1);scrib(ctx,r,[[ax+2*s,ay-4],[ax+4.5*s,ay-5.4]],.6,.2,1);scrib(ctx,r,[[ax+1.6*s,ay-7.4],[ax-1*s,ay-9.8]],.6,.2,1);scrib(ctx,r,[[ax+2.4*s,ay-9.6],[ax+5*s,ay-10.6]],.6,.2,1)};
   A(1);ctx.save();ctx.globalAlpha=.7;ctx.translate(-1.4,.4);A(.8);ctx.restore();groundTick(ctx,r,-12,11)},
 // 4 sanglier
 (ctx,r)=>{legs4(ctx,r,[-6,-4.6,6,7.4],-6,6,{lw:1.15,hoof:1});
   const S=blob(ctx,r,[[-9,-12],[-5,-17],[1,-17.6],[7,-15],[11,-12.5],[11.6,-9],[8,-6],[-2,-5.6],[-8.4,-7],[-10.4,-9.6]],1.2);
   hatchIn(ctx,r,S,-12,12,-18,-5,1.5,.6);
   for(let k=0;k<7;k++){const x=-6+k*2.2,y=-16.8+Math.abs(k-2)*.6;scrib(ctx,r,[[x,y],[x+.6,y-1.8-r()]],.6,.15,1)}
   scrib(ctx,r,[[-9.4,-11.8],[-15,-9.4],[-15.4,-7.8],[-10.4,-7.4]],1.1,.3,1);texFill(ctx,spline([[-9.4,-11.8],[-15,-9.4],[-15.4,-7.8],[-10.4,-7.4]],true,3));
   scrib(ctx,r,[[-13,-8.2],[-14,-10.4],[-12.6,-11]],.8,.1,1);scrib(ctx,r,[[-7.6,-13],[-6.4,-15.6],[-5.6,-13]],.8,.2,1);
   ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(-10.4,-10.6,.55,0,7);ctx.fill();scrib(ctx,r,[[11.2,-11],[12.6,-9],[12,-7.4]],.6,.2,1);groundTick(ctx,r,-12,11)},
 // 5 cheval
 (ctx,r,v)=>{const down=v===1;legs4(ctx,r,[-8,-6.4,7,8.6],-11,11,{walk:v===2?1.8:0,lw:1,hoof:1});
   const S=blob(ctx,r,[[-10,-18.6],[-6,-21],[1.5,-19.8],[8,-20.8],[11.6,-18.2],[11.8,-14.4],[8.4,-11.6],[-2,-11.4],[-9,-12.4],[-10.8,-15.6]],1.1);
   hatchIn(ctx,r,S,-6,10,-15,-11.5,2,.3);
   for(let k=0;k<3;k++)scrib(ctx,r,[[11,-18.6],[13.6+k*.5,-15],[13.4+k*.8,-9-k]],.7,.35,1);
   const hx=down?-17:-15.5,hy=down?-4:-28;blob(ctx,r,down?[[-6,-20.6],[-11,-17],[hx+3.6,hy-1.6],[hx+4.8,hy+2.2],[-10.8,-14.6]]:[[-5.6,-20.8],[-9,-27.4],[hx+3.6,hy-1.8],[hx+5,hy+2.4],[-10.8,-15.4]],1.05);
   blob(ctx,r,[[hx+4.4,hy-2.2],[hx+.4,hy-1.8],[hx-4,hy+3.4],[hx-3,hy+5],[hx+1,hy+4.2],[hx+5,hy+1.8]],1.05);
   ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(hx+1.6,hy+.2,.55,0,7);ctx.fill();
   scrib(ctx,r,[[hx+3.6,hy-1.8],[hx+4.2,hy-4]],.8,.1,1);
   for(let k=0;k<4;k++){const t=k/4;scrib(ctx,r,[[hx+4.2+t*(-8.4-hx-4.2),hy-.6+t*(-20.4-hy)],[hx+5.8+t*(-8.4-hx-4.2),hy+.2+t*(-20.4-hy)]],.6,.2,1)}
   groundTick(ctx,r,-13,13)},
 // 6 chien
 (ctx,r,v)=>{legs4(ctx,r,[-6,-4.8,5,6.4],-7,7,{walk:v===1?1.6:0,lw:.85});
   const S=blob(ctx,r,[[-7.6,-12.2],[-2,-13],[5,-12.6],[7.6,-11.4],[7.6,-8.6],[4,-7],[-3,-7.2],[-7.4,-8.6]],.95);
   hatchIn(ctx,r,S,-4,7,-10,-7,1.8,.3);
   scrib(ctx,r,[[7.4,-11.6],[10,-14],[10.6,-17]],.8,.3,1);
   const hx=-10,hy=-15.6;blob(ctx,r,[[-5.6,-12.6],[hx+2,hy],[hx+3,hy+2.8],[-7.6,-8.8]],.85);
   blob(ctx,r,[[hx+2.6,hy-1.6],[hx-.2,hy-1.4],[hx-4.4,hy+.8],[hx-4.2,hy+2],[hx-.4,hy+2.4],[hx+2.8,hy+1.6]],.85);
   scrib(ctx,r,[[hx+1,hy-1.2],[hx+2.6,hy+.2],[hx+2.8,hy+3]],.8,.2,1);groundTick(ctx,r,-11,9)},
];
const ANIMAL_VARIANTS=[[0,0],[0,1],[1,0],[1,1],[2,0],[3,0],[3,1],[3,2],[4,0],[5,0],[5,1],[5,2],[6,0],[6,1]];
const ANIMAL_NAMES=["Vache","Vache qui broute","Mouton","Mouton qui broute","Cochon","Cerf","Cerf qui broute","Cerf en marche","Sanglier","Cheval","Cheval qui broute","Cheval au pas","Chien","Chien qui trotte"];

// cavaliers gribouillés
function sketchHorse(ctx,r,walk){
  legs4(ctx,r,[-8,-6.4,7,8.6],-11,11,{walk,lw:1,hoof:1});
  const S=blob(ctx,r,[[-10,-18.6],[-6,-21],[1.5,-19.8],[8,-20.8],[11.6,-18.2],[11.8,-14.4],[8.4,-11.6],[-2,-11.4],[-9,-12.4],[-10.8,-15.6]],1.1);
  hatchIn(ctx,r,S,-6,10,-15,-11.5,2,.3);
  for(let k=0;k<3;k++)scrib(ctx,r,[[11,-18.6],[13.6+k*.5,-15],[13.4+k*.8,-9-k]],.7,.35,1);
  const hx=-15.5,hy=-28;blob(ctx,r,[[-5.6,-20.8],[-9,-27.4],[hx+3.6,hy-1.8],[hx+5,hy+2.4],[-10.8,-15.4]],1.05);
  blob(ctx,r,[[hx+4.4,hy-2.2],[hx+.4,hy-1.8],[hx-4,hy+3.4],[hx-3,hy+5],[hx+1,hy+4.2],[hx+5,hy+1.8]],1.05);
  ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(hx+1.6,hy+.2,.55,0,7);ctx.fill();
  scrib(ctx,r,[[hx+3.6,hy-1.8],[hx+4.2,hy-4]],.8,.1,1);
  // rênes
  scrib(ctx,r,[[hx-1.5,hy+3],[-6,-25],[-1,-24]],.5,.3,1);
}
function sketchRider(ctx,r,v){
  const gallop=v===1;sketchHorse(ctx,r,gallop?2.4:v===3?1.2:0);
  // jambe, torse, tête
  scrib(ctx,r,[[-.5,-21],[2,-16],[.4,-12.6],[2.2,-12.4]],1.2,.3,1);
  const T=blob(ctx,r,[[-3.8,-20.6],[2.6,-20.8],[1.8,-30],[-3.2,-30]],1.1);hatchIn(ctx,r,T,-4,3,-30,-21,1.8,.15);
  if(v===3){// cape au vent
    const C1=blob(ctx,r,[[1,-29],[4,-27],[9,-23],[11,-20],[6,-21],[2,-22]],1);hatchIn(ctx,r,C1,1,11,-29,-20,1.8,.4)}
  blob(ctx,r,[[-2.6,-30],[-2.8,-33.6],[-.5,-35.6],[1.9,-33.6],[1.6,-30]],1.05);
  if(v!==3)scrib(ctx,r,[[-.4,-34.4],[-.2,-35.8]],.8,.1,1);
  if(v===0){// lance levée, écu
    scrib(ctx,r,[[3,-19],[-8,-47]],1.1,.3,1);blob(ctx,r,[[-7.6,-45],[-1.6,-44],[-6.2,-41.6]],.7);
    const E=blob(ctx,r,[[-6.6,-26],[-2,-26.2],[-2.4,-20.6],[-4.4,-18],[-6.4,-20.8]],1);scrib(ctx,r,[[-4.3,-25.8],[-4.3,-19]],.6,.1,1)}
  else if(v===1){// galop, lance couchée
    scrib(ctx,r,[[6,-24.4],[-24,-27.6]],1.1,.3,1);
    const E=blob(ctx,r,[[-5.8,-26.4],[-1.4,-26.6],[-1.8,-21],[-3.6,-18.6],[-5.6,-21.2]],1)}
  else if(v===2){// porte-bannière
    scrib(ctx,r,[[1,-20],[1.8,-50]],1.05,.25,1);
    const F=blob(ctx,r,[[1.8,-49.6],[12,-48],[8.6,-45.6],[12.4,-43],[2,-42.6]],.9);hatchIn(ctx,r,F,2,13,-50,-42,2,.2);
    scrib(ctx,r,[[-1.6,-26],[1.2,-23.4]],.9,.2,1)}
  else{// voyageur : capuchon, bâton
    scrib(ctx,r,[[-2.6,-32],[-.4,-35.4],[2,-32]],.9,.2,1);scrib(ctx,r,[[-2,-24],[-6.4,-16]],.9,.2,1)}
  groundTick(ctx,r,-14,14);
}
Object.assign(PROC,{animal:{n:ANIMAL_VARIANTS.length,box:[34,42],draw(ctx,r,i){const [k,v]=ANIMAL_VARIANTS[i];ANIMALS[k](ctx,r,v)}}});
function procThumb(c,i){const cv=document.createElement("canvas");cv.width=90;cv.height=70;const x=cv.getContext("2d");const [bw,bh]=procBox(c,i),s=Math.min(80/bw,60/bh)*.9;
  x.translate(45,64);x.scale(s,s);x.strokeStyle=C.ink;x.lineCap="round";x.lineJoin="round";PROC[c].draw(x,rng(1000+i*7919+c.length*131),i);return cv.toDataURL()}
const LAKE_FR={mare:"Mare",etang:"Étang",lac:"Lac"};
function inPoly(p,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
const RD_DEF={mare:4,etang:2,lac:0};const rdLab=n=>n>0?TF("Roseaux : densité {1} / 20",n):"Pas de roseaux";
function drawLake(ctx,lk){
  const line=spline(lk.pts,true,16);if(line.length<4)return;const k=lk.k||"etang",r=rng(((lk.pts[0][0]*35911)^(lk.pts[0][1]*72253)^lk.pts.length)>>>0);
  const path=()=>{ctx.beginPath();line.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath()};
  ctx.save();path();ctx.fillStyle=C.water;ctx.fill();
  // lignes de rive intérieures, comme les berges des rivières
  ctx.clip();ctx.strokeStyle=C.ink;ctx.lineWidth=1;ctx.globalAlpha=.35;
  const offs=k==="mare"?[6]:k==="lac"?[7,15,25]:[6,13];
  for(const o of offs){const [A,B]=offsetLine(line,()=>o);const inner=inPoly(A[Math.floor(A.length/3)],line)?A:B;ctx.beginPath();inner.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.stroke()}
  ctx.restore();
  ctx.save();ctx.strokeStyle=C.ink;ctx.lineWidth=3;ctx.globalAlpha=.9;path();ctx.stroke();ctx.restore();
  // roseaux sur les rives des mares et étangs
  {let per=0;for(let i=1;i<line.length;i++)per+=dist(line[i-1],line[i]);const n=lk.rd==null?(k==="mare"?3:k==="lac"?0:4):Math.round(per*lk.rd/200);for(let g=0;g<n;g++){const i0=lk.rd==null?Math.floor(r()*line.length):Math.floor((g+r()*.8)/n*line.length)%line.length,q=line[i0];for(let m=0;m<5+Math.floor(r()*4);m++){const x=q[0]+(r()-.5)*16,y=q[1]+(r()-.5)*8,h=5+r()*6;sketch(ctx,[[x,y],[x+(r()-.5)*2.5,y-h]],r,.8,.3,1);if(r()<.35){ctx.save();ctx.translate(x+(r()-.5),y-h);ctx.fillStyle=C.ink;ctx.fillRect(-.8,-2.2,1.6,2.6);ctx.restore()}}}}
}
function drawBorder(ctx,b){
  const line=spline(b.pts,true,24),r=rng(((b.pts[0][0]*48611)^(b.pts[0][1]*95783)^b.pts.length)>>>0),dots=[];let acc=99;
  for(let i=1;i<line.length;i++){acc+=dist(line[i-1],line[i]);if(acc>=22){acc=0;dots.push(line[i])}}
  // repères (drapeaux ou bornes) plantés de loin en loin
  const ev=b.ev??12,mk=b.mk||"drapeau",col=b.col||C.red,marks=new Set();
  if(ev>0){let next=Math.floor(ev/3)+Math.floor(r()*Math.max(1,ev/3));while(next<dots.length){marks.add(next);next+=Math.max(1,ev+Math.round((r()-.5)*ev*.4))}}
  ctx.fillStyle=col;ctx.globalAlpha=0.86;dots.forEach((d,i)=>{if(mk==="borne"&&marks.has(i))return;ctx.beginPath();ctx.arc(d[0],d[1],4,0,7);ctx.fill()});ctx.globalAlpha=1;
  for(const i of marks){const [x,y]=dots[i];if(mk==="borne")drawStone(ctx,x,y,r);else{const h=26+r()*6,lean=(r()-.5)*2.5;drawFlag(ctx,x,y,[x+lean,y-h],r,col)}}
}
function drawStone(ctx,x,y,r){
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=C.ink;
  const w=3.2+r()*1.05,h=18+r()*6,d=2+r()*.6,tl=(r()-.5)*1.6,by=y+2;
  // côté droit (en volume, hachuré)
  const side=[[x+w,by],[x+w+d,by-d*.7],[x+w+d+tl,by-h-d*.7+w*.6],[x+w+tl,by-h+w*.6]];
  ctx.beginPath();side.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.save();ctx.clip();ctx.drawImage(parchment,0,0);ctx.restore();
  for(let k=.2;k<1;k+=.3){sketch(ctx,[[x+w+d*k,by-d*.7*k-.5],[x+w+d*k+tl,by-h+w*.6-d*.7*k+.8]],r,.6,.2,1)}
  // face avant, sommet arrondi
  const face=[[x-w,by],[x-w+(r()-.5)*.8+tl*.4,by-h*.5]];for(let k=0;k<=6;k++){const a=Math.PI+Math.PI*k/6;face.push([x+tl+Math.cos(a)*w*(1+(r()-.5)*.15),by-h+w*.6+Math.sin(a)*w*.38+(r()-.5)*.7])}face.push([x+w+(r()-.5)*.8+tl*.4,by-h*.5],[x+w,by]);
  ctx.beginPath();face.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.save();ctx.clip();ctx.drawImage(parchment,0,0);ctx.restore();
  sketch(ctx,face,r,1.25,.45,2);sketch(ctx,side.slice(1,3),r,1,.3,1);sketch(ctx,[side[0],side[1]],r,.9,.3,1);
  // croix gravée et quelques éclats
  const cx=x+tl*.5,cy=by-h*.5;sketch(ctx,[[cx-w*.55,cy],[cx+w*.5,cy+(r()-.5)*.6]],r,.7,.2,1);if(r()<.7)sketch(ctx,[[cx-w*.3,cy+2.6],[cx+w*.35,cy+2.4]],r,.55,.2,1);
  if(r()<.6)sketch(ctx,[[x-w+1,by-h*.25],[x-w+2.6,by-h*.3]],r,.6,.2,1);
  // herbe au pied
  for(let k=0;k<4;k++){const gx=x-w-2+r()*(2*w+d+4);sketch(ctx,[[gx,by+.5],[gx+(r()-.5)*2,by-2-r()*2]],r,.6,.2,1)}
  sketch(ctx,[[x-w-3,by+.8],[x+w+d+3,by+.3]],r,.7,.4,1);
  ctx.restore();
}
function drawFlag(ctx,x,y,top,r,col=C.red){
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=C.ink;
  // mât
  sketch(ctx,[[x,y],top],r,1.5,.35,2);
  sketch(ctx,[[x-2.5,y+.5],[x+2.5,y+.8]],r,1,.3,1);
  // flamme fourchue qui ondule
  const fw=15+r()*4,fh=9,w1=(r()-.5)*2.4,pts=[];
  const at=(t,v)=>[top[0]+t*fw,top[1]+v+Math.sin(t*Math.PI*1.6)*1.6+w1*t];
  pts.push(at(0,0),at(.35,-.4),at(.7,-.2),at(1,.6),at(.78,fh*.5),at(1,fh+.4),at(.65,fh+.2),at(.3,fh),at(0,fh));
  ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q[0]+(r()-.5)*.5,q[1]+(r()-.5)*.5):ctx.moveTo(...q));ctx.closePath();
  ctx.fillStyle=col;ctx.globalAlpha=.82;ctx.fill();ctx.globalAlpha=1;
  sketch(ctx,[...pts,pts[0]],r,.9,.35,1);
  for(let k=0;k<3;k++){const t=.15+k*.22,a=at(t,1.5),c=at(t+.08,fh-1.5);sketch(ctx,[a,c],r,.55,.2,1)}
  ctx.beginPath();ctx.arc(top[0],top[1]-1.2,1.3,0,7);ctx.fillStyle=C.ink;ctx.fill();
  ctx.restore();
}
// curved text: l.cv from -100 to 100 bends the line along an arc (up to half a circle);
// positive = arched like a bridge, negative = hollow like a bowl
function labelArc(ctx,l){const cv=l.cv||0;if(!cv||!l.t)return null;
  const chars=[...l.t],ws=chars.map(c=>ctx.measureText(c).width),w=ws.reduce((a,b)=>a+b,0);if(!w)return null;
  const th=Math.abs(cv)/100*Math.PI,R=w/th,sg=Math.sign(cv),sag=R*(1-Math.cos(th/2));
  let s=-w/2;return chars.map((c,k)=>{const m=s+ws[k]/2;s+=ws[k];const f=m/R;
    return {c,x:R*Math.sin(f),y:sg*(R*(1-Math.cos(f))-sag/2),r:sg*f}})}
function drawLabel(ctx,l){
  ctx.save();ctx.translate(l.x,l.y);ctx.rotate((l.a||0)*Math.PI/180);ctx.font=labelFont(l);ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.lineWidth=7;ctx.strokeStyle="rgba(236,224,196,0.82)";ctx.lineJoin="round";ctx.fillStyle=l.red?C.red:C.ink;
  const arc=labelArc(ctx,l);
  if(!arc){ctx.strokeText(l.t,0,0);ctx.fillText(l.t,0,0)}
  else for(const pass of ["strokeText","fillText"])for(const g of arc){ctx.save();ctx.translate(g.x,g.y);ctx.rotate(g.r);ctx[pass](g.c,0,0);ctx.restore()}
  ctx.restore();
}
const BLASON_IMG={};
function blasonImg(src){if(!src)return null;let im=BLASON_IMG[src];if(!im){im=new Image();if(/^https?:/.test(src))im.crossOrigin="anonymous";im.onload=()=>{if(doc&&doc.blason&&doc.blason.src===src)render()};im.src=src;BLASON_IMG[src]=im}return im.complete&&im.naturalWidth?im:null}
function drawBlason(ctx){const b=doc.blason;if(!b||!b.on){if(b)b._box=null;return}const im=blasonImg(b.src);
  if(!im){b._box=[b.x-b.h*.4,b.y-b.h/2,b.x+b.h*.4,b.y+b.h/2];if(b.src)return;ctx.save();ctx.setLineDash([8,6]);ctx.strokeStyle="rgba(58,38,24,.5)";ctx.lineWidth=2;ctx.strokeRect(...b._box.slice(0,2),b.h*.8,b.h);ctx.setLineDash([]);ctx.fillStyle="rgba(58,38,24,.6)";ctx.font='italic 22px "Fell"';ctx.textAlign="center";ctx.fillText(T("Blason"),b.x,b.y+8);ctx.restore();return}
  const h=b.h,w=h*im.naturalWidth/im.naturalHeight;ctx.drawImage(im,b.x-w/2,b.y-h/2,w,h);b._box=[b.x-w/2,b.y-h/2,b.x+w/2,b.y+h/2]}
function drawCartouche(ctx){
  const k=doc.cartouche,hu=(doc.hundred||"").trim(),yr=(doc.year||"").trim(),sub=[(doc.subtitle||"").trim(),yr].filter(Boolean).join(" — ");
  const first=(doc.title||"").trim().charAt(0),L=first.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase(),lt=k.lt&&PACKS.lettrine&&/^[A-Z]$/.test(L)?PACKS.lettrine(L):null;
  const title=lt?(doc.title||"").trim().slice(1):doc.title;
  ctx.font='52px "Fell SC"';const w1=ctx.measureText(title).width;ctx.font='italic 30px "Fell"';const w2=ctx.measureText(sub).width;ctx.font='34px "Fell"';const w3=hu?ctx.measureText(hu).width:0;
  const h=hu?218:170,ls=lt?h-28:0,lw=lt?(lt.naturalWidth||lt.width)*ls/(lt.naturalHeight||lt.height):0,tw=Math.max(w1,w2,w3),w=lt?14+lw+4+tw+40:tw+80,x0=lt?k.x+(tw+80)/2-w:k.x-w/2,x=Math.max(40,Math.min(W-40-w,x0)),dx=x-x0,y=k.y+85-h,tx=(lt?x0+14+lw+4+tw/2:k.x)+dx,t1x=(lt?x0+14+lw+4:k.x)+dx;
  ctx.fillStyle="rgba(236,224,196,0.94)";ctx.fillRect(x,y,w,h);ctx.strokeStyle=C.ink;ctx.lineWidth=3;ctx.strokeRect(x,y,w,h);ctx.lineWidth=1;ctx.strokeRect(x+8,y+8,w-16,h-16);
  if(lt)ctx.drawImage(lt,x+14,y+14,lw,ls);
  ctx.textAlign=lt?"left":"center";ctx.textBaseline="alphabetic";ctx.fillStyle=C.red;ctx.font='52px "Fell SC"';ctx.fillText(title,t1x,y+80);ctx.textAlign="center";
  if(hu){ctx.fillStyle=C.ink;ctx.font='34px "Fell"';ctx.fillText(hu,tx,y+128);ctx.font='italic 30px "Fell"';ctx.fillText(sub,tx,y+176)}
  else{ctx.fillStyle=C.ink;ctx.font='italic 30px "Fell"';ctx.fillText(sub,tx,y+128)}
  k._box=[x,y,x+w,y+h];
}
function echUnit(e){const u=(e.unit||"").trim(),n=+e.val;return n>1&&u&&!/[sxz]$/i.test(u)&&!/^(km|m)$/i.test(u)?u+"s":u}
function fmtNum(v){const s=(Math.round(v*100)/100).toString();return LANG==="fr"?s.replace(".",","):s}  // 0,25 in French, 0.25 in English
function drawEchelle(ctx){const e=doc.echelle,L=e.len,x0=e.x-L/2,y=e.y,h=13,n=Math.max(1,e.div|0);
  ctx.save();ctx.strokeStyle=C.ink;ctx.fillStyle=C.ink;
  // titre
  ctx.font='italic 26px "Fell"';ctx.textAlign="center";ctx.textBaseline="alphabetic";ctx.fillText(T("Échelle de")+" "+fmtNum(+e.val)+" "+echUnit(e),e.x,y-22);
  // barre graduée
  ctx.fillStyle="rgba(236,224,196,0.9)";ctx.fillRect(x0,y-h,L,h);ctx.fillStyle=C.ink;
  for(let k=0;k<n;k++){const a=x0+L*k/n,w=L/n;if(k%2===0)ctx.fillRect(a,y-h,w,h)}
  ctx.lineWidth=1.8;ctx.strokeRect(x0,y-h,L,h);ctx.lineWidth=.9;ctx.strokeRect(x0-4,y-h-4,L+8,h+8);
  // graduations et chiffres
  ctx.font='20px "Fell"';ctx.textBaseline="top";
  for(let k=0;k<=n;k++){const a=x0+L*k/n;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(a,y-h-4);ctx.lineTo(a,y+6);ctx.stroke();if(n<=6||k%2===0||k===n)ctx.fillText(fmtNum(+e.val*k/n),a,y+9)}
  // petits ornements en bout
  for(const s of [-1,1]){const a=s<0?x0-4:x0+L+4;ctx.beginPath();ctx.arc(a+s*7,y-h/2,3.2,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(a,y-h/2);ctx.lineTo(a+s*4,y-h/2);ctx.lineWidth=1.2;ctx.stroke()}
  ctx.restore();e._box=[x0-18,y-52,x0+L+18,y+32]}
const ROSE_FR={classique:"Classique (8 pointes)",seize:"Seize pointes graduée",lys:"Fleur de lys",rubrique:"Rubriquée (rouge et encre)",cercles:"Cercles et lettres",etoile:"Étoile simple"};
function drawCompass(ctx){
  const c=doc.compass,st=c.st||"classique",sc=c.s||1,rot=(c.r||0)*Math.PI/180,r=80;
  ctx.save();ctx.translate(c.x,c.y);ctx.rotate(rot);ctx.scale(sc,sc);ctx.lineJoin="round";ctx.lineCap="round";
  const P=(ang,len)=>{const a=(ang-90)*Math.PI/180;return [Math.cos(a)*len,Math.sin(a)*len]};
  const point=(ang,len,w,dark,light)=>{const t=P(ang,len),l=P(ang-90,w),rr=P(ang+90,w);
    ctx.beginPath();ctx.moveTo(...l);ctx.lineTo(...t);ctx.lineTo(0,0);ctx.closePath();ctx.fillStyle=dark;ctx.fill();
    ctx.beginPath();ctx.moveTo(...rr);ctx.lineTo(...t);ctx.lineTo(0,0);ctx.closePath();ctx.fillStyle=light;ctx.fill();
    ctx.beginPath();ctx.moveTo(...l);ctx.lineTo(...t);ctx.lineTo(...rr);ctx.strokeStyle=C.ink;ctx.lineWidth=1.2;ctx.stroke()};
  const ring=(rad,lw)=>{ctx.beginPath();ctx.arc(0,0,rad,0,7);ctx.strokeStyle=C.ink;ctx.lineWidth=lw;ctx.stroke()};
  const letter=(t,ang,d,size,col)=>{const q=P(ang,d);ctx.save();ctx.translate(...q);ctx.rotate(ang*Math.PI/180);ctx.fillStyle=col;ctx.font=size+'px "Fell SC"';ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(t,0,0);ctx.restore()};
  const lys=(y,s2)=>{ctx.save();ctx.translate(0,y);ctx.scale(s2,s2);ctx.fillStyle=C.red;ctx.strokeStyle=C.ink;ctx.lineWidth=.8;
    ctx.beginPath();ctx.moveTo(0,-14);ctx.bezierCurveTo(5,-8,5,-2,0,4);ctx.bezierCurveTo(-5,-2,-5,-8,0,-14);ctx.fill();ctx.stroke();
    for(const sd of [-1,1]){ctx.beginPath();ctx.moveTo(sd*1.5,2);ctx.bezierCurveTo(sd*6,-6,sd*13,-4,sd*11,2);ctx.bezierCurveTo(sd*9,-1,sd*6,0,sd*3,5);ctx.closePath();ctx.fill();ctx.stroke()}
    ctx.fillRect(-6,4,12,3);ctx.strokeRect(-6,4,12,3);ctx.beginPath();ctx.moveTo(-3,7);ctx.lineTo(0,12);ctx.lineTo(3,7);ctx.fill();ctx.stroke();ctx.restore()};
  let ext=r+50;
  if(st==="classique"){for(const [ang,ln] of [[0,1],[90,.7],[180,.7],[270,.7],[45,.45],[135,.45],[225,.45],[315,.45]])point(ang,r*ln,10,C.ink,C.parch);ring(r*.35,2);letter("N",0,r+24,38,C.red)}
  else if(st==="seize"){ring(r*1.08,1.6);ring(r*.98,.8);for(let k=0;k<64;k++){const a=k*360/64,q1=P(a,r*.98),q2=P(a,r*(k%4?1.02:1.06));ctx.beginPath();ctx.moveTo(...q1);ctx.lineTo(...q2);ctx.lineWidth=k%4?.6:1.1;ctx.stroke()}
    for(let k=0;k<16;k++){const a=k*22.5;if(k%2)point(a,r*.55,5,C.ink,C.parch)}for(let k=0;k<8;k++){const a=k*45;if(k%2)point(a,r*.72,7,C.ink,C.parch)}for(const a of [0,90,180,270])point(a,r*.96,10,C.ink,C.parch);
    ring(r*.18,1.4);ctx.beginPath();ctx.arc(0,0,r*.08,0,7);ctx.fillStyle=C.red;ctx.fill();letter("N",0,r+26,36,C.red)}
  else if(st==="lys"){ring(r*.86,1.2);for(const [ang,ln] of [[90,.82],[180,.82],[270,.82],[45,.5],[135,.5],[225,.5],[315,.5]])point(ang,r*ln,9,C.ink,C.parch);point(0,r*.7,9,C.ink,C.parch);
    ctx.beginPath();ctx.moveTo(-7,-r*.62);ctx.lineTo(0,-r*.86);ctx.lineTo(7,-r*.62);ctx.strokeStyle=C.ink;ctx.lineWidth=1.2;ctx.stroke();lys(-r*1.05,1.55);
    ring(r*.2,1.6);ctx.beginPath();ctx.arc(0,0,r*.1,0,7);ctx.fillStyle=C.red;ctx.fill();ctx.lineWidth=1;ctx.stroke();ext=r+40}
  else if(st==="rubrique"){ring(r*.92,2.4);ring(r*.84,.9);for(let k=0;k<32;k++){const q1=P(k*11.25,r*.84),q2=P(k*11.25,r*.92);ctx.beginPath();ctx.moveTo(...q1);ctx.lineTo(...q2);ctx.lineWidth=.7;ctx.stroke()}
    for(const [ang,ln,w] of [[45,.62,8],[135,.62,8],[225,.62,8],[315,.62,8]])point(ang,r*ln,w,C.red,C.parch);for(const [ang,ln] of [[0,1.1],[90,.98],[180,.98],[270,.98]])point(ang,r*ln,11,C.ink,C.red);
    ctx.beginPath();ctx.arc(0,0,r*.13,0,7);ctx.fillStyle=C.parch;ctx.fill();ctx.lineWidth=1.6;ctx.stroke();ctx.beginPath();ctx.arc(0,0,r*.05,0,7);ctx.fillStyle=C.red;ctx.fill();letter("N",0,r+28,40,C.red)}
  else if(st==="cercles"){ring(r*.74,1.4);ring(r*.66,.7);ring(r*.36,.8);for(let k=0;k<32;k++){const q=P(k*11.25,r*.36),q2=P(k*11.25,r*.66);ctx.beginPath();ctx.moveTo(...q);ctx.lineTo(...q2);ctx.lineWidth=.45;ctx.globalAlpha=.6;ctx.stroke();ctx.globalAlpha=1}
    for(const [ang,ln,w] of [[0,.86,7],[90,.86,7],[180,.86,7],[270,.86,7],[45,.55,5],[135,.55,5],[225,.55,5],[315,.55,5]])point(ang,r*ln,w,C.ink,C.parch);
    letter("N",0,r*1.02,30,C.red);letter("E",90,r*1.02,24,C.ink);letter("S",180,r*1.02,24,C.ink);letter(LANG==="fr"?"O":"W",270,r*1.02,24,C.ink);ext=r+30}
  else{// étoile simple : 4 pointes et une flèche
    for(const a of [90,180,270])point(a,r*.62,8,C.ink,C.parch);point(0,r*.95,10,C.red,C.parch);ctx.beginPath();ctx.arc(0,0,4,0,7);ctx.fillStyle=C.ink;ctx.fill();letter("N",0,r+16,34,C.ink);ext=r+36}
  ctx.restore();
  const E=ext*sc;doc.compass._box=[c.x-E,c.y-E,c.x+E,c.y+E];
}
const EXP={cv:null,s:1,ox:0,oy:0};
function render(tgt,o){o=o||{};
  {const pk=doc.seed+"|"+(doc.fond||"")+"|"+(doc.gran??GRAN_DEF)+"|"+(doc.trame||0)+"|"+(doc.trameNet??50);if(parchSeed!==pk){parchment=makeParchment(doc.seed,doc.fond,doc.gran,doc.trame||0,doc.trameNet??50);parchSeed=pk}}
  const x=tgt||mctx,S=tgt?EXP.s:1;if(tgt)x.setTransform(EXP.s,0,0,EXP.s,EXP.ox,EXP.oy);x.drawImage(parchment,0,0);
  for(const k of new Set(doc.washes.map(w=>w.c||"vert"))){const wv=washOf(k),list=doc.washes.filter(w=>(w.c||"vert")===k);
    const wc=document.createElement("canvas");wc.width=W/4;wc.height=H/4;const wx=wc.getContext("2d");wx.fillStyle=wv.rgb;
    list.forEach(w=>{wx.beginPath();wx.arc(w.x/4,w.y/4,w.r/4,0,7);wx.fill()});x.save();x.globalAlpha=wv.a;x.filter=`blur(${10*S}px)`;x.drawImage(wc,0,0,W,H);x.restore()}
  (doc.relief||[]).forEach(a=>drawRelief(x,a));
  (doc.earth||[]).forEach(e=>drawEarth(x,e));
  doc.roads.forEach(r=>drawRoad(x,r));
  doc.rivers.forEach(r=>drawRiver(x,r));
  (doc.lakes||[]).forEach(l=>drawLake(x,l));
  (doc.bridges||[]).forEach(b=>drawBridge(x,b));
  (doc.borders||[]).forEach(b=>{if(b.pts.length>2)drawBorder(x,b)});
  [...doc.syms].sort(zOrder).forEach(s=>drawSprite(x,s));
  doc.labels.forEach(l=>drawLabel(x,l));
  if(!o.noDeco){if(doc.cartouche.on)drawCartouche(x);if(doc.compass.on)drawCompass(x);if(doc.echelle&&doc.echelle.on)drawEchelle(x);drawBlason(x)}
  if(tgt){if(o.frame){x.save();x.translate(o.fx,o.fy);drawFrame(x,o.fw,o.fh);x.restore()}return}
  if(doc.frame)drawFrame(x,W,H);
  paint();
}
function paint(){
  if(!doc)return;
  const r=view.getBoundingClientRect(),dpr=devicePixelRatio||1;
  if(view.width!==Math.round(r.width*dpr)||view.height!==Math.round(r.height*dpr)){view.width=Math.round(r.width*dpr);view.height=Math.round(r.height*dpr)}
  const c=vctx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,view.width,view.height);
  c.setTransform(dpr*viewT.s,0,0,dpr*viewT.s,dpr*viewT.x,dpr*viewT.y);
  c.shadowColor="rgba(0,0,0,0.35)";c.shadowBlur=18/viewT.s;c.drawImage(map,0,0);c.shadowBlur=0;
  const u=1/viewT.s;
  // superpositions d'édition
  c.lineWidth=1.5*u;c.strokeStyle="#c0392b";c.setLineDash([6*u,4*u]);
  if(sel){for(const it of (sel.kind==="multi"?sel.items:[sel])){const b=selBox(it);if(b)c.strokeRect(b[0]-4*u,b[1]-4*u,b[2]-b[0]+8*u,b[3]-b[1]+8*u)}}
  if(drag&&drag.rect){const [a,b]=[drag.p0,drag.p1];c.setLineDash([]);c.fillStyle="rgba(192,57,43,0.08)";c.fillRect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));c.setLineDash([6*u,4*u]);c.strokeRect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))}
  c.setLineDash([]);
  const lines=allLines();
  if(tool==="select"&&hoverLine&&allLines().some(L=>L.ref===hoverLine.ref)){const L={kind:hoverLine.lk,ref:hoverLine.ref};const ln=spline(L.ref.pts,isArea(L),10);c.save();c.strokeStyle="rgba(192,57,43,0.75)";c.lineWidth=2.5*u;c.setLineDash([8*u,5*u]);c.beginPath();ln.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();c.setLineDash([]);L.ref.pts.forEach(q=>{c.beginPath();c.arc(q[0],q[1],4*u,0,7);c.fillStyle="rgba(192,57,43,0.45)";c.fill()});c.restore()}
  if(tool==="select"&&sel&&sel.kind==="line"){sel.ref.pts.forEach((p,i)=>{c.beginPath();c.arc(p[0],p[1],(i===sel.v?7:5)*u,0,7);c.fillStyle=i===sel.v?"#c0392b":"rgba(192,57,43,0.55)";c.fill()})}
  if(drawing&&drawing.pts.length){c.strokeStyle="#c0392b";c.lineWidth=2*u;c.beginPath();const p=spline(hover?[...drawing.pts,hover]:drawing.pts,(drawing.kind==="border"||drawing.kind==="lake"||drawing.kind==="relief"||(drawing.kind==="earth"&&opt.earthCl)),10);p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke()}
  if(drag&&drag.dessin){const P=drag.dessin;c.save();c.strokeStyle=c.fillStyle=opt.drawCol;c.lineWidth=opt.drawW;c.lineCap=c.lineJoin="round";c.beginPath();c.moveTo(...P[0]);P.forEach(q=>c.lineTo(...q));if(P.length===1){c.arc(P[0][0],P[0][1],opt.drawW/2,0,7);c.fill()}else c.stroke();c.restore()}
  // drawing: a round cursor the size and colour of the stroke, with a thin outline so that it shows on any ground
  if(hover&&tool==="dessin"&&!cpPicking){const r=Math.max(opt.drawW/2,2.5*u);c.save();c.globalAlpha=.55;c.fillStyle=opt.drawCol;c.beginPath();c.arc(hover[0],hover[1],r,0,7);c.fill();c.globalAlpha=1;c.lineWidth=1*u;c.strokeStyle="rgba(255,255,255,0.9)";c.beginPath();c.arc(hover[0],hover[1],r+1*u,0,7);c.stroke();c.strokeStyle="rgba(58,38,24,0.8)";c.beginPath();c.arc(hover[0],hover[1],r+2*u,0,7);c.stroke();c.restore()}
  if(hover&&(tool==="brush"||tool==="erase"||tool==="wash")){c.strokeStyle=(tool==="erase"||(tool==="wash"&&opt.washErase))?"#c0392b":"rgba(58,38,24,0.8)";c.lineWidth=1.5*u;c.beginPath();c.arc(hover[0],hover[1],opt.radius,0,7);c.stroke()}
}
function allLines(){const out=[];doc.rivers.forEach((r,i)=>out.push({kind:"river",ref:r,pts:r.pts}));doc.roads.forEach(r=>out.push({kind:"road",ref:r,pts:r.pts}));(doc.earth||[]).forEach(r=>out.push({kind:"earth",ref:r,pts:r.pts}));(doc.relief||[]).forEach(r=>out.push({kind:"relief",ref:r,pts:r.pts}));(doc.lakes||[]).forEach(l=>out.push({kind:"lake",ref:l,pts:l.pts}));(doc.borders||[]).forEach(b=>out.push({kind:"border",ref:b,pts:b.pts}));return out}
function selBox(s){
  if(s.kind==="multi")return null;
  if(s.kind==="wash")return [s.ref.x-s.ref.r*.5,s.ref.y-s.ref.r*.5,s.ref.x+s.ref.r*.5,s.ref.y+s.ref.r*.5];
  if(s.kind==="sym")return spriteBox(s.ref);
  if(s.kind==="bridge")return bridgeBox(s.ref);
  if(s.kind==="label"){const b=labelBox(s.ref);return [s.ref.x-b.w/2,s.ref.y-b.h/2,s.ref.x+b.w/2,s.ref.y+b.h/2]}
  if(s.kind==="blason")return doc.blason._box;if(s.kind==="cartouche")return doc.cartouche._box;if(s.kind==="compass")return doc.compass._box;if(s.kind==="echelle")return doc.echelle._box;
  if(s.kind==="line"){const xs=s.ref.pts.map(p=>p[0]),ys=s.ref.pts.map(p=>p[1]);return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}
}
