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
      pFill(ctx,q,.08);pOutline(ctx,q,r,.75);acc+=gap}acc-=l}}
// a stretch of wall along a centre line: thickness T, hatched walk, merlons outside, thick inner face
// draw fn() everywhere except inside the given holes (polygons): walls stop at the edge of a tower
function pExcept(ctx,holes,fn){if(!holes||!holes.length)return fn();ctx.save();ctx.beginPath();ctx.rect(-1e4,-1e4,2e4,2e4);
  for(const h of holes){h.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath()}ctx.clip('evenodd');fn();ctx.restore()}
const holeRound=(cx,cy,R)=>pArc(cx,cy,R+4.5,0,6.283,36),holeSquare=(cx,cy,S)=>pRect(cx,cy,S+9,S+9);
function pWall(ctx,r,line,T=15,side=-1,merl=true,holes){pExcept(ctx,holes,()=>pWall0(ctx,r,line,T,side,merl))}
function pWall0(ctx,r,line,T,side,merl){const A=pOffset(line,-T/2),B=pOffset(line,T/2),poly=[...A,...B.slice().reverse()];
  pShadow(ctx,poly);pFill(ctx,poly,.08);pHatch(ctx,poly,r,-.95,2.6,.55);
  sketch(ctx,A,r,.8,.3,1);sketch(ctx,B,r,.8,.3,1);sketch(ctx,side<0?B:A,r,1.8,.3,1);
  if(merl)pMerlons(ctx,r,side<0?A:B,side<0?-1:1)}
function pRoundTower(ctx,r,cx,cy,R=14){const out=pArc(cx,cy,R,0,6.283,40),inn=pArc(cx,cy,R*.58,0,6.283,32);
  pShadow(ctx,out);texFill(ctx,out);pFill(ctx,out,.07);
  ctx.save();ctx.beginPath();out.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));inn.slice().reverse().forEach(q=>ctx.lineTo(...q));ctx.closePath();ctx.clip('evenodd');
  pHatch(ctx,out,r,-.95,2.6,.55);ctx.restore();
  pOutline(ctx,out,r,1.2);pOutline(ctx,inn,r,1.4);
  const n=Math.max(6,Math.round(R*.5));for(let k=0;k<n;k++){const a=k/n*6.283+.2,x=cx+Math.cos(a)*(R+2.4),y=cy+Math.sin(a)*(R+2.4),q=pRect(x,y,5,5,a);pFill(ctx,q,.08);pOutline(ctx,q,r,.75)}}
function pSquareTower(ctx,r,cx,cy,S=26,inner=.55,dark=false){const out=pRect(cx,cy,S,S),inn=pRect(cx,cy,S*inner,S*inner);
  pShadow(ctx,out);texFill(ctx,out);pFill(ctx,out,.07);
  ctx.save();pPath(ctx,out);inn.slice().reverse().forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip('evenodd');pHatch(ctx,out,r,-.95,2.6,.55);ctx.restore();
  if(dark)pFill(ctx,inn,.22);pOutline(ctx,out,r,1.2);pOutline(ctx,inn,r,1.3);
  const n=Math.max(3,Math.round(S/11));for(let sd=0;sd<4;sd++)for(let k=0;k<n;k++){const t=(k+.5)/n*S-S/2,o=S/2+2.4,[x,y]=[[t,-o],[o,t],[-t,o],[-o,-t]][sd],q=pRect(cx+x,cy+y,5,5);pFill(ctx,q,.08);pOutline(ctx,q,r,.75)}}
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
  {box:[172,90],draw(ctx,r){const h=[holeSquare(0,-18,42)];pWall(ctx,r,[[-84,-18],[0,-18]],15,-1,true,h);pWall(ctx,r,[[0,-18],[84,-18]],15,-1,true,h);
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
