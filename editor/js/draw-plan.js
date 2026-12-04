/* Pendrawn editor — Walls, towers, gates, houses and churches seen from above, drawn when displayed. */
/* ---------- éléments vus de dessus, dessinés à la volée ---------- */
// Each variant has its own box [w,h]; drawings are centred on (0,-h/2), like the other drawn symbols (origin at the bottom).

// --- small helpers ---
function pPath(ctx,pts){ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath()}
function pShadow(ctx,pts,dx=3,dy=3.5){ctx.save();ctx.globalAlpha=.16;ctx.fillStyle=C.ink;pPath(ctx,pts.map(([x,y])=>[x+dx,y+dy]));ctx.fill();ctx.restore()}
function pFill(ctx,pts,a=.1){ctx.save();ctx.globalAlpha=a;ctx.fillStyle=C.ink;pPath(ctx,pts);ctx.fill();ctx.restore()}
function pOutline(ctx,pts,r,w=1){sketch(ctx,[...pts,pts[0]],r,w,.35,2)}
// diagonal hatching inside a polygon (angle in radians, spacing in px)
function pHatch(ctx,pts,r,ang=-.9,gap=2.3,w=.5){ctx.save();pPath(ctx,pts);ctx.clip();
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,
    R=Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys))/2+2,c=Math.cos(ang),s=Math.sin(ang);
  for(let d=-R;d<=R;d+=gap){const ox=cx-s*d,oy=cy+c*d;sketch(ctx,[[ox-c*R,oy-s*R],[ox+c*R,oy+s*R]],r,w,.25,1)}ctx.restore()}
// offset a polyline by d along its normals
function pOffset(pts,d){return pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return [p[0]-dy/l*d,p[1]+dx/l*d]})}
function pArc(cx,cy,R,a0,a1,n=24){const o=[];for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n;o.push([cx+Math.cos(a)*R,cy+Math.sin(a)*R])}return o}
function pRect(cx,cy,w,h,rot=0){const c=Math.cos(rot),s=Math.sin(rot);return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>[cx+x*c-y*s,cy+x*s+y*c])}
// merlons: small squares along a line, on the side given by the sign of `side`
function pMerlons(ctx,r,line,side,gap=11,sz=5){let acc=gap/2;
  for(let i=0;i<line.length-1;i++){const a=line[i],b=line[i+1],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,nx=-uy*side,ny=ux*side;
    while(acc<l){const x=a[0]+ux*acc+nx*sz/2,y=a[1]+uy*acc+ny*sz/2,q=[[x-ux*sz/2-nx*sz/2,y-uy*sz/2-ny*sz/2],[x+ux*sz/2-nx*sz/2,y+uy*sz/2-ny*sz/2],[x+ux*sz/2+nx*sz/2,y+uy*sz/2+ny*sz/2],[x-ux*sz/2+nx*sz/2,y-uy*sz/2+ny*sz/2]];
      texFill(ctx,q);pFill(ctx,q,.08);pOutline(ctx,q,r,.75);acc+=gap}acc-=l}}
// a stretch of wall along a centre line: thickness T, hatched walk, merlons outside, thick inner face
// draw fn() everywhere except inside the given holes (polygons): walls stop at the edge of a tower
function pExcept(ctx,holes,fn){if(!holes||!holes.length)return fn();ctx.save();ctx.beginPath();ctx.rect(-1e4,-1e4,2e4,2e4);
  for(const h of holes){h.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath()}ctx.clip('evenodd');fn();ctx.restore()}
const holeRound=(cx,cy,R)=>pArc(cx,cy,R-.5,0,6.283,36),holeSquare=(cx,cy,S)=>pRect(cx,cy,S-1,S-1);
function pWall(ctx,r,line,T=15,side=-1,merl=true,holes){pExcept(ctx,holes,()=>pWall0(ctx,r,line,T,side,merl))}
function pWall0(ctx,r,line,T,side,merl){const A=pOffset(line,-T/2),B=pOffset(line,T/2),poly=[...A,...B.slice().reverse()];
  pShadow(ctx,poly);pFill(ctx,poly,.08);pHatch(ctx,poly,r,-.95,2.6,.55);
  sketch(ctx,A,r,.8,.3,1);sketch(ctx,B,r,.8,.3,1);sketch(ctx,side<0?B:A,r,1.8,.3,1);
  if(merl)pMerlons(ctx,r,side<0?A:B,side<0?-1:1)}
function pRoundTower(ctx,r,cx,cy,R=14,skip=[]){const out=pArc(cx,cy,R,0,6.283,40),inn=pArc(cx,cy,R*.58,0,6.283,32);
  pShadow(ctx,out);texFill(ctx,out);pFill(ctx,out,.07);
  ctx.save();ctx.beginPath();out.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));inn.slice().reverse().forEach(q=>ctx.lineTo(...q));ctx.closePath();ctx.clip('evenodd');
  pHatch(ctx,out,r,-.95,2.6,.55);ctx.restore();
  pOutline(ctx,out,r,1.2);pOutline(ctx,inn,r,1.4);
  const n=Math.max(6,Math.round(R*.5)),near=a=>skip.some(b=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<9/R);for(let k=0;k<n;k++){const a=k/n*6.283+.2;if(near(a))continue;const x=cx+Math.cos(a)*(R+2.4),y=cy+Math.sin(a)*(R+2.4),q=pRect(x,y,5,5,a);texFill(ctx,q);pFill(ctx,q,.08);pOutline(ctx,q,r,.75)}}
function pSquareTower(ctx,r,cx,cy,S=26,inner=.55,dark=false,skip=[]){const out=pRect(cx,cy,S,S),inn=pRect(cx,cy,S*inner,S*inner);
  pShadow(ctx,out);texFill(ctx,out);pFill(ctx,out,.07);
  ctx.save();pPath(ctx,out);inn.slice().reverse().forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip('evenodd');pHatch(ctx,out,r,-.95,2.6,.55);ctx.restore();
  if(dark)pFill(ctx,inn,.22);pOutline(ctx,out,r,1.2);pOutline(ctx,inn,r,1.3);
  const n=Math.max(3,Math.round(S/11));for(let sd=0;sd<4;sd++)if(!skip.includes(sd))for(let k=0;k<n;k++){const t=(k+.5)/n*S-S/2,o=S/2+2.4,[x,y]=[[t,-o],[o,t],[-t,o],[-o,-t]][sd],q=pRect(cx+x,cy+y,5,5);texFill(ctx,q);pFill(ctx,q,.08);pOutline(ctx,q,r,.75)}}
function pStakes(ctx,line,r,gap=7.5,R=3.2){let acc=0;ctx.save();ctx.fillStyle=C.ink;
  for(let i=0;i<line.length-1;i++){const a=line[i],b=line[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    while(acc<=l){const x=a[0]+(b[0]-a[0])*acc/l,y=a[1]+(b[1]-a[1])*acc/l;ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(x+(r()-.5)*.6,y+(r()-.5)*.6,R*(.85+r()*.3),0,6.283);ctx.fill();acc+=gap}acc-=l}ctx.restore()}

// --- walls, towers and gates ---
const WALLS_PLAN=[
  {box:[150,36],draw(ctx,r){pWall(ctx,r,[[-72,2],[72,2]],16)}},                                   // mur droit
  {box:[70,70],draw(ctx,r){pRoundTower(ctx,r,-2,-2,26)}},                                          // tour ronde
  {box:[66,66],draw(ctx,r){pSquareTower(ctx,r,-2,-2,48)}},                                         // tour carrée
  {box:[104,108],draw(ctx,r){const h=[holeRound(22,24,21)];pWall(ctx,r,[[-50,24],[22,24]],15,-1,true,h);pWall(ctx,r,[[22,-52],[22,24]],15,1,true,h);pRoundTower(ctx,r,22,24,21)}}, // angle avec tour
  {box:[172,48],draw(ctx,r){const h=[holeRound(-33,0,17),holeRound(33,0,17)];pWall(ctx,r,[[-84,0],[-33,0]],14,-1,true,h);pWall(ctx,r,[[33,0],[84,0]],14,-1,true,h);
    pExcept(ctx,[holeRound(-33,0,17),holeRound(33,0,17)],()=>{const g=pRect(0,0,40,13);pShadow(ctx,g);pFill(ctx,g,.28);for(let x=-19;x<=19;x+=2.4)sketch(ctx,[[x,-6.5],[x,6.5]],r,.45,.2,1);pOutline(ctx,g,r,1)});
    pRoundTower(ctx,r,-33,0,17);pRoundTower(ctx,r,33,0,17)}},                                     // porte entre deux tours
  {box:[100,106],draw(ctx,r){pWall(ctx,r,pArc(-40,46,80,-Math.PI/2,0,20),17,-1)}},                 // mur courbe (quart de cercle)
  {box:[154,50],draw(ctx,r){pWall(ctx,r,pArc(0,158,170,-Math.PI/2-.42,-Math.PI/2+.42,22),17,-1)}},// mur courbe (arc)
  {box:[154,60],draw(ctx,r){pWall(ctx,r,pArc(0,160,170,-Math.PI/2-.43,-Math.PI/2+.43,22),16,-1,true,[holeRound(0,-10,18)]);pRoundTower(ctx,r,0,-10,18)}}, // mur courbe avec tour
  {box:[172,90],draw(ctx,r){const h=[holeSquare(0,-18,42)];pWall(ctx,r,[[-84,-18],[0,-18]],15,-1,false,h);pWall(ctx,r,[[0,-18],[84,-18]],15,-1,false,h);
    for(const sx of [-1,1])pMerlons(ctx,r,pOffset([[84*sx,-18],[30*sx,-18]],7.5*sx),sx);  // no merlon right against the gatehouse
    pExcept(ctx,[holeSquare(0,-18,42)],()=>{const b=pRect(0,22,16,36);pShadow(ctx,b);pFill(ctx,b,.06);sketch(ctx,[[-8,4],[-8,40]],r,.9,.3,1);sketch(ctx,[[8,4],[8,40]],r,.9,.3,1);for(let y=6;y<40;y+=3)sketch(ctx,[[-8,y],[8,y]],r,.55,.2,1)});
    pSquareTower(ctx,r,0,-18,42,.5,true)}},                                                       // porte à pont-levis
  {box:[168,22],draw(ctx,r){pStakes(ctx,[[-82,0],[-24,0]],r);pStakes(ctx,[[24,0],[82,0]],r);
    for(const x of [-18,18]){const q=pRect(x,0,11,11);pShadow(ctx,q,2,2);pFill(ctx,q,.1);pHatch(ctx,q,r,-.95,2,.4);pOutline(ctx,q,r,.9)}
    sketch(ctx,[[-12,0],[-6,5],[0,0]],r,1.6,.2,1);sketch(ctx,[[0,0],[6,5],[12,0]],r,1.6,.2,1)}},  // palissade et porte de bois
  {box:[56,58],draw(ctx,r){const q=pRect(0,0,44,44);pShadow(ctx,q,4,4);pFill(ctx,q,.06);
    for(let k=1;k<7;k++){const s=22*k/7;sketch(ctx,[[-s,-s],[s,-s]],r,.45,.2,1);sketch(ctx,[[s,-s],[s,s]],r,.45,.2,1);sketch(ctx,[[-s,s],[s,s]],r,.45,.2,1);sketch(ctx,[[-s,-s],[-s,s]],r,.45,.2,1)}
    pFill(ctx,[[0,0],[22,-22],[22,22]],.14);pFill(ctx,[[0,0],[22,22],[-22,22]],.2);
    sketch(ctx,[[-22,-22],[22,22]],r,.9,.2,1);sketch(ctx,[[22,-22],[-22,22]],r,.9,.2,1);pOutline(ctx,q,r,1.1);
    ctx.save();ctx.fillStyle=C.ink;ctx.globalAlpha=.9;for(const [x,y] of [[-22,-22],[22,-22],[22,22],[-22,22]])ctx.fillRect(x-3,y-3,6,6);ctx.restore()}}, // tour de bois
  {box:[126,28],draw(ctx,r){pStakes(ctx,pArc(0,120,128,-Math.PI/2-.5,-Math.PI/2+.5,24),r)}},      // palissade courbe
  {box:[146,12],draw(ctx,r){pStakes(ctx,[[-70,-1],[70,-1]],r);sketch(ctx,[[-72,3.5],[-4,3.5]],r,.6,.4,1);sketch(ctx,[[4,3.8],[72,3.4]],r,.6,.4,1)}}, // palissade droite
];

// --- houses and churches ---
// a roof seen from above: outline, ridge along the long side, tiles, the shaded slope darker
function pRoof(ctx,r,cx,cy,w,h,rot=0,hip=false){const q=pRect(cx,cy,w,h,rot),c=Math.cos(rot),s=Math.sin(rot),P=(x,y)=>[cx+x*c-y*s,cy+x*s+y*c],long=w>=h;
  pShadow(ctx,q,2.2,2.6);pFill(ctx,q,.1);
  if(long){pFill(ctx,[P(-w/2,0),P(w/2,0),P(w/2,h/2),P(-w/2,h/2)],.22)}else{pFill(ctx,[P(0,-h/2),P(w/2,-h/2),P(w/2,h/2),P(0,h/2)],.22)}
  ctx.save();pPath(ctx,q);ctx.clip();
  if(long){for(let x=-w/2+2.6;x<w/2;x+=2.4)sketch(ctx,[P(x,-h/2),P(x,h/2)],r,.45,.15,1);for(const y of [-h/4,h/4])sketch(ctx,[P(-w/2,y),P(w/2,y)],r,.45,.15,1)}
  else{for(let y=-h/2+2.6;y<h/2;y+=2.4)sketch(ctx,[P(-w/2,y),P(w/2,y)],r,.45,.15,1);for(const x of [-w/4,w/4])sketch(ctx,[P(x,-h/2),P(x,h/2)],r,.45,.15,1)}
  ctx.restore();
  const m=Math.min(w,h)/2;
  if(hip){if(long){sketch(ctx,[P(-w/2,-h/2),P(-w/2+m,0),P(w/2-m,0),P(w/2,-h/2)],r,.7,.2,1);sketch(ctx,[P(-w/2,h/2),P(-w/2+m,0)],r,.7,.2,1);sketch(ctx,[P(w/2,h/2),P(w/2-m,0)],r,.7,.2,1)}
    else{sketch(ctx,[P(-w/2,-h/2),P(0,-h/2+m),P(0,h/2-m),P(-w/2,h/2)],r,.7,.2,1);sketch(ctx,[P(w/2,-h/2),P(0,-h/2+m)],r,.7,.2,1);sketch(ctx,[P(w/2,h/2),P(0,h/2-m)],r,.7,.2,1)}}
  else sketch(ctx,long?[P(-w/2,0),P(w/2,0)]:[P(0,-h/2),P(0,h/2)],r,1,.2,1);
  pOutline(ctx,q,r,1.5)}
// pyramid roof (tower, apse) seen from above: a square with its diagonals
function pPyramid(ctx,r,cx,cy,S,rot=0){const q=pRect(cx,cy,S,S,rot);pShadow(ctx,q,2.2,2.6);pFill(ctx,q,.06);pFill(ctx,[q[1],q[2],[cx,cy]],.12);pFill(ctx,[q[2],q[3],[cx,cy]],.18);
  sketch(ctx,[q[0],q[2]],r,.7,.2,1);sketch(ctx,[q[1],q[3]],r,.8,.2,1);pOutline(ctx,q,r,1.5)}
function pYard(ctx,r,cx,cy,w,h,rot=0){const q=pRect(cx,cy,w,h,rot);ctx.save();ctx.setLineDash([1.6,2.4]);ctx.strokeStyle=C.ink;ctx.globalAlpha=.6;ctx.lineWidth=.8;pPath(ctx,q);ctx.stroke();ctx.restore()}
const HOUSES_PLAN=[
  {box:[30,24],draw(ctx,r){pRoof(ctx,r,0,0,24,15,-.04)}},
  {box:[34,32],draw(ctx,r){pRoof(ctx,r,4,8,9,12,-.04);pRoof(ctx,r,0,-4,28,13,-.04)}},
  {box:[24,34],draw(ctx,r){pRoof(ctx,r,0,0,13,28,.02)}},
  {box:[32,34],draw(ctx,r){pRoof(ctx,r,3,9,9,13,.25);pRoof(ctx,r,0,-4,23,15,.25,true)}},
  {box:[34,28],draw(ctx,r){pRoof(ctx,r,9,-2,9,13,-.25);pRoof(ctx,r,-3,1,22,13,-.25)}},
  {box:[34,32],draw(ctx,r){pRoof(ctx,r,-8,6,11,8,-.28);pRoof(ctx,r,5,-1,12,24,-.28)}},
  {box:[38,34],draw(ctx,r){pYard(ctx,r,0,0,34,30,.04);pRoof(ctx,r,0,0,22,12,.04)}},
  {box:[40,36],draw(ctx,r){pYard(ctx,r,0,0,35,32,-.18);pRoof(ctx,r,3,5,8,13,-.18);pRoof(ctx,r,-1,-4,21,13,-.18,true)}},
  {box:[32,36],draw(ctx,r){pYard(ctx,r,0,0,28,32,.03);pRoof(ctx,r,0,0,11,24,.03)}},
  {box:[40,38],draw(ctx,r){pYard(ctx,r,0,0,35,33,.16);pRoof(ctx,r,3,4,9,14,.16);pRoof(ctx,r,-1,-4,21,11,.16)}},
];
function pChurch(ctx,r,rot,transept){const c=Math.cos(rot),s=Math.sin(rot),P=(x,y)=>[x*c-y*s,x*s+y*c];
  pYard(ctx,r,0,0,74,40,rot);
  pRoof(ctx,r,...P(-2,-1),44,13,rot);
  if(transept)pRoof(ctx,r,...P(-2,-1),12,34,rot);
  pPyramid(ctx,r,...P(-28,-1),15,rot);pPyramid(ctx,r,...P(24,-1),12,rot);
  ctx.save();ctx.fillStyle=C.ink;ctx.globalAlpha=.85;for(const x of [-18,-6,6,18]){const [px,py]=P(x,14);ctx.beginPath();ctx.arc(px,py,1.1,0,6.283);ctx.fill()}ctx.restore()}
const CHURCHES_PLAN=[
  {box:[76,46],draw(ctx,r){pChurch(ctx,r,0,true)}},
  {box:[78,46],draw(ctx,r){pChurch(ctx,r,.03,false)}},
  {box:[76,44],draw(ctx,r){pChurch(ctx,r,-.02,true)}},
  {box:[80,52],draw(ctx,r){pChurch(ctx,r,.1,false)}},
];

// a drawn category made of variants with their own boxes
function planProc(list){return {n:list.length,box:list[0].box,boxes:list.map(v=>v.box),draw(ctx,r,i){const v=list[i],[,h]=v.box;ctx.save();ctx.translate(0,-h/2);v.draw(ctx,r);ctx.restore()}}}
Object.assign(PROC,{enceinte:planProc(WALLS_PLAN),maison_plan:planProc(HOUSES_PLAN),eglise_plan:planProc(CHURCHES_PLAN)});

// --- manors, ruins, water mills, trees and marshes seen from above ---
// enclosure wall: a thick sketchy line with a few gaps
function pEnclosure(ctx,r,q){for(let k=0;k<4;k++){const a=q[k],b=q[(k+1)%4],n=1+Math.floor(r()*2.2);let t=0;
  for(let m=0;m<n;m++){const t1=Math.min(1,t+(1/n)*(.92+r()*.1));sketch(ctx,[[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],[a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1]],r,2.6,.3,2);t=t1+.03}}}
function pManor(ctx,r,o){const rot=o.rot||0,c=Math.cos(rot),s=Math.sin(rot),P=(x,y)=>[x*c-y*s,x*s+y*c];
  const q=pRect(0,0,104,82,rot);pEnclosure(ctx,r,q);
  pRoof(ctx,r,...P(o.short?0:4,-31),o.short?60:66,10,rot,!!o.hip);
  if(o.left)pRoof(ctx,r,...P(-45,-6),8,40,rot);
  if(o.right)pRoof(ctx,r,...P(45,-2),8,34,rot,true);
  pRoof(ctx,r,...P(18,14),16,8,rot);
  ctx.save();ctx.strokeStyle=C.ink;ctx.lineWidth=.8;ctx.globalAlpha=.8;for(const x of [-12,-5,2]){const [px,py]=P(x,11);ctx.beginPath();ctx.arc(px,py,1.7,0,6.283);ctx.stroke()}ctx.restore();
  pPyramid(ctx,r,...P(0,41),10,rot);if(o.tower)pPyramid(ctx,r,...P(52,-41),10,rot)}
const MANORS_PLAN=[
  {box:[114,96],draw(ctx,r){pManor(ctx,r,{left:true})}},
  {box:[120,100],draw(ctx,r){pManor(ctx,r,{left:true,right:true,hip:true,rot:.02})}},
  {box:[120,98],draw(ctx,r){pManor(ctx,r,{short:true})}},
  {box:[120,100],draw(ctx,r){pManor(ctx,r,{left:true,tower:true,hip:true,rot:-.05})}},
  {box:[120,100],draw(ctx,r){pManor(ctx,r,{left:true,right:true,tower:true,rot:.05})}},
  {box:[116,100],draw(ctx,r){pManor(ctx,r,{tower:true,hip:true,short:true,rot:.07})}},
];
// ruins: broken wall stretches of two rooms, fallen stones
function pRuin(ctx,r,rot,rooms){const c=Math.cos(rot),s=Math.sin(rot),P=(x,y)=>[x*c-y*s,x*s+y*c];
  for(const [x0,y0,w,h] of rooms){const pts=[[x0,y0],[x0+w,y0],[x0+w,y0+h],[x0,y0+h]];
    for(let k=0;k<4;k++){const a=pts[k],b=pts[(k+1)%4];let t=r()*.15;
      while(t<1){const t1=Math.min(1,t+.3+r()*.45);if(r()<.85)sketch(ctx,[P(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t),P(a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1)],r,3.2,.4,2);t=t1+.06+r()*.1}}}
  ctx.save();ctx.fillStyle=C.ink;for(let k=0;k<26;k++){ctx.globalAlpha=.5+r()*.4;const [x,y]=P((r()-.5)*66,(r()-.5)*46);ctx.fillRect(x,y,1+r()*1.2,1+r()*1.2)}ctx.restore()}
const RUINS_PLAN=[
  {box:[70,52],draw(ctx,r){pRuin(ctx,r,.08,[[-30,-20,24,34],[-6,-18,34,36]])}},
  {box:[68,52],draw(ctx,r){pRuin(ctx,r,.12,[[-30,-22,26,40],[-4,-20,32,24]])}},
  {box:[70,50],draw(ctx,r){pRuin(ctx,r,.1,[[-32,-18,20,30],[-12,-20,40,38]])}},
];
// water mill: the race (water band), the mill above, the wheel on the bank
function pMill(ctx,r,hip){const band=[[-35,2],[35,2],[35,14],[-35,14]];
  ctx.save();ctx.fillStyle=C.water;pPath(ctx,band);ctx.fill();ctx.restore();
  sketch(ctx,[[-35,2],[35,2]],r,.9,.3,1);sketch(ctx,[[-35,14],[35,14]],r,.9,.3,1);
  for(let k=0;k<6;k++){const x=-31+k*11+r()*3;sketch(ctx,[[x,8+r()],[x+5,8+r()]],r,.6,.3,1)}
  pRoof(ctx,r,0,-10,25,17,0,hip);const w=pRect(9,6,9,8);pFill(ctx,w,.18);pOutline(ctx,w,r,1.1);for(let x=6;x<13;x+=2)sketch(ctx,[[x,2.5],[x,9.5]],r,.45,.2,1)}
const MILLS_PLAN=[{box:[70,40],draw(ctx,r){pMill(ctx,r,false)}},{box:[70,40],draw(ctx,r){pMill(ctx,r,true)}},{box:[70,38],draw(ctx,r){pMill(ctx,r,false)}}];
// a tree seen from above: scalloped crown, shade on the lower right, soft cast shadow, a few leaf marks
function pCrown(ctx,r,cx,cy,R){const n=11,pts=[];for(let k=0;k<n;k++){const a=k/n*6.283;
    for(let m=0;m<=4;m++){const t=a+m/4*6.283/n,bump=Math.sin(m/4*Math.PI)*R*.13;pts.push([cx+Math.cos(t)*(R+bump+(r()-.5)*.8),cy+Math.sin(t)*(R+bump+(r()-.5)*.8)])}}
  ctx.save();ctx.globalAlpha=.16;ctx.fillStyle=C.ink;ctx.beginPath();ctx.ellipse(cx+R*.35,cy+R*.45,R*1.05,R*.98,0,0,6.283);ctx.fill();ctx.restore();
  texFill(ctx,pts);pFill(ctx,pts,.1);
  ctx.save();pPath(ctx,pts);ctx.clip();ctx.beginPath();ctx.arc(cx-R*.25,cy-R*.3,R*1.05,0,6.283);ctx.rect(cx+R*3,cy-R*3,-R*6,R*6);ctx.clip('evenodd');
  pFill(ctx,pts,.12);pHatch(ctx,pts,r,-.8,1.9,.45);ctx.restore();
  pOutline(ctx,pts,r,.9);
  for(let k=0;k<1+Math.floor(r()*2);k++){const x=cx+(r()-.6)*R*.8,y=cy-R*.2+(r()-.5)*R*.6;sketch(ctx,[[x-R*.16,y+R*.06],[x,y-R*.06],[x+R*.16,y+R*.06]],r,.6,.15,1)}}
const TREES_PLAN=[[35,35,[[0,0,12]]],[35,35,[[0,0,12]]],[29,29,[[0,0,9.5]]],[38,32,[[-6,-3,9],[5,3,9.5]]],[30,30,[[0,0,10]]],
  [38,37,[[0,0,13.5]]],[36,37,[[0,0,13]]],[40,38,[[-6,-4,11],[6,4,11.5]]],[37,37,[[0,0,13.5]]],[37,37,[[0,0,13]]]].map(([w,h,cr])=>({box:[w,h],draw(ctx,r){for(const [x,y,R] of cr)pCrown(ctx,r,x-2,y-2,R)}}));
// a marsh seen from above: tufts of rushes and short strokes of water
function pTuft(ctx,r,x,y,sz){for(const a of [-.9,-.45,0,.45,.9].slice(0,3+Math.floor(r()*3))){sketch(ctx,[[x,y],[x+Math.sin(a)*sz,y-Math.cos(a)*sz*(.8+r()*.4)]],r,.75,.15,1)}}
function pMarsh(ctx,r,w,h,n){for(let k=0;k<n;k++){const a=r()*6.283,d=Math.sqrt(r()),x=Math.cos(a)*d*w/2,y=Math.sin(a)*d*h/2;
    if(r()<.55)pTuft(ctx,r,x,y,3.4+r()*1.6);else sketch(ctx,[[x-3-r()*3,y],[x+3+r()*3,y+(r()-.5)*.6]],r,.7,.2,1)}}
const MARSHES_PLAN=[[97,59,34],[94,55,38],[98,55,36],[97,57,40],[91,59,42]].map(([w,h,n])=>({box:[w,h],draw(ctx,r){pMarsh(ctx,r,w-8,h-8,n)}}));
Object.assign(PROC,{manoir_plan:planProc(MANORS_PLAN),ruine_plan:planProc(RUINS_PLAN),moulin_plan:planProc(MILLS_PLAN),arbre_plan:planProc(TREES_PLAN),marais_plan:planProc(MARSHES_PLAN)});

// village seen from above: a road (two dashed lines) across, houses on both sides along it
function pVillage(ctx,r,w,h,n){
  const y0=(r()-.5)*h*.35,a=(r()-.5)*h*.5,road=spline([[-w/2,y0-a],[-w/6,y0+(r()-.5)*h*.3],[w/6,y0+(r()-.5)*h*.3],[w/2,y0+a]],false,10);
  ctx.save();ctx.setLineDash([3,2.6]);ctx.strokeStyle=C.ink;ctx.lineWidth=.9;
  for(const off of [-4.5,4.5]){ctx.globalAlpha=.75;ctx.beginPath();pOffset(road,off).forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.stroke()}ctx.restore();
  const placed=[],at=t=>{const k=Math.min(road.length-2,Math.floor(t*(road.length-1))),p=road[k],q=road[k+1];return [p,Math.atan2(q[1]-p[1],q[0]-p[0])]};
  for(let tries=0;tries<n*12&&placed.length<n;tries++){
    const t=.06+r()*.88,[p,ang]=at(t),side=r()<.5?-1:1,d=10+r()*Math.min(18,h/2-12),x=p[0]-Math.sin(ang)*d*side,y=p[1]+Math.cos(ang)*d*side;
    const big=r()<.15,bw=big?18+r()*6:9+r()*7,bh=big?7:5.5+r()*2.5,rot=ang+(r()-.5)*.35+(r()<.15?Math.PI/2:0);
    if(Math.abs(x)>w/2-bw/2-1||Math.abs(y)>h/2-6)continue;
    if(placed.some(([px,py,pr])=>Math.hypot(px-x,py-y)<pr+Math.max(bw,bh)/2+2))continue;
    placed.push([x,y,Math.max(bw,bh)/2]);
    if(big){pRoof(ctx,r,x,y,bw,bh,rot);const c=Math.cos(rot),s=Math.sin(rot);pPyramid(ctx,r,x-c*(bw/2+3),y-s*(bw/2+3),7,rot)}
    else pRoof(ctx,r,x,y,bw,bh,rot,r()<.2)}}
const VILLAGES_PLAN=[[142,96,10],[134,66,10],[139,76,11],[134,76,9],[140,83,10],[139,87,10]].map(([w,h,n])=>({box:[w,h],draw(ctx,r){pVillage(ctx,r,w-6,h-6,n)}}));
Object.assign(PROC,{village_plan:planProc(VILLAGES_PLAN)});
