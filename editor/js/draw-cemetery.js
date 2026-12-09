/* Pendrawn editor — Cemeteries (churchyards), drawn when displayed: seen from above and in perspective. */

// --- small pieces ---
// a grave slab seen from above (lid with a cross line)
function cSlab(ctx,r,cx,cy,w=4.2,h=8,rot=0){const q=pRect(cx,cy,w,h,rot);texFill(ctx,q);pFill(ctx,q,.12);pOutline(ctx,q,r,.7);
  const c=Math.cos(rot),s=Math.sin(rot);sketch(ctx,[[cx-s*-h*.3,cy+c*-h*.3],[cx-s*h*.25,cy+c*h*.25]],r,.45,.1,1)}
// a cross seen from above or as a small sign
function cCross(ctx,r,cx,cy,sz=4,w=.9){sketch(ctx,[[cx,cy-sz],[cx,cy+sz]],r,w,.1,1);sketch(ctx,[[cx-sz*.65,cy-sz*.3],[cx+sz*.65,cy-sz*.3]],r,w,.1,1)}
// low churchyard wall seen from above, along a closed or open line, with a gap (gate) between t0 and t1 (0–1 of the length)
function cWallPlan(ctx,r,line,closed,gate){const L=closed?[...line,line[0],line[1]]:line;let tot=0;const seg=[];const nS=closed?L.length-2:L.length-1;for(let i=0;i<nS;i++){const l=Math.hypot(L[i+1][0]-L[i][0],L[i+1][1]-L[i][1]);seg.push(l);tot+=l}
  let acc=0;const parts=[[]];for(let i=0;i<nS;i++){const a=L[i],b=L[i+1],n=Math.max(2,Math.round(seg[i]/3));for(let k=0;k<=n;k++){const t=k/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],u=(acc+seg[i]*t)/tot;
      if(gate&&u>gate[0]&&u<gate[1]){if(parts[parts.length-1].length)parts.push([])}else parts[parts.length-1].push(p)}acc+=seg[i]}
  if(closed&&parts.length>1&&parts[0].length&&parts[parts.length-1].length&&!(gate&&gate[0]<=0)){parts[0]=[...parts.pop(),...parts[0]]}
  const line2=(P,w)=>{ctx.save();ctx.strokeStyle=C.ink;ctx.lineWidth=w;ctx.lineJoin='round';ctx.beginPath();P.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.stroke();ctx.restore()};
  for(let P of parts){if(P.length<2)continue;const A=pOffset(P,-1.6),B=pOffset(P,1.6),poly=[...A,...B.slice().reverse()];pShadow(ctx,poly,1.5,2);texFill(ctx,poly);pFill(ctx,poly,.1);line2(A,.8);line2(B,1.3)}}
// a yew seen from above (small dark crown)
function cYewPlan(ctx,r,cx,cy,R=7){pCrown(ctx,r,cx,cy,R);ctx.save();ctx.globalAlpha=.25;ctx.fillStyle=C.ink;ctx.beginPath();ctx.arc(cx,cy,R*.55,0,7);ctx.fill();ctx.restore()}

// --- seen from above ---
const CEMETERIES_PLAN=[
 // walled square churchyard, rows of slabs, a cross in the middle, two yews
 {box:[78,64],draw(ctx,r){const W2=34,H2=27;cWallPlan(ctx,r,[[-W2,-H2],[W2,-H2],[W2,H2],[-W2,H2]],true,[.6,.67]);
   for(let row=0;row<4;row++)for(let k=0;k<7;k++){const x=-24+k*8+(row%2?2:0),y=-17+row*11;if(Math.abs(x)<6&&Math.abs(y)<8)continue;cSlab(ctx,r,x+(r()-.5),y+(r()-.5),4,7.5,(r()-.5)*.12)}
   cCross(ctx,r,0,-1,5,1.3);cYewPlan(ctx,r,-26,20,6.5);cYewPlan(ctx,r,26,-19,6)}},
 // irregular enclosure, scattered graves and crosses, one tree
 {box:[86,62],draw(ctx,r){cWallPlan(ctx,r,[[-38,-20],[-6,-27],[30,-24],[39,4],[24,26],[-20,25],[-39,10]],true,[.44,.5]);
   const wall=[[-38,-20],[-6,-27],[30,-24],[39,4],[24,26],[-20,25],[-39,10]],inner=pOffset([...wall,wall[0],wall[1]],9).slice(1,-1);   // keep 9 px inside the wall
   const put=[];for(let k=0;k<120&&put.length<14;k++){const x=-30+r()*60,y=-20+r()*42;if(!inPoly([x,y],inner)||Math.hypot(x+22,y+10)<14||put.some(q=>Math.hypot(q[0]-x,q[1]-y)<9))continue;put.push([x,y]);if(r()<.4)cCross(ctx,r,x,y,3.2,.8);else cSlab(ctx,r,x,y,3.6,6.5,(r()-.5)*.6)}
   cYewPlan(ctx,r,-22,-10,7.5)}},
 // small plague pit / burial ground: fence of stakes, crosses only
 {box:[62,48],draw(ctx,r){const pts=[[-26,-18],[26,-18],[26,18],[-26,18]];ctx.save();ctx.setLineDash([2.2,2]);ctx.strokeStyle=C.ink;ctx.lineWidth=1.1;pPath(ctx,pts);ctx.stroke();ctx.restore();
   for(const [x,y] of pts)cCross(ctx,r,x,y,1.6,1);for(let row=0;row<3;row++)for(let k=0;k<5;k++)cCross(ctx,r,-18+k*9+(r()-.5)*1.5,-9+row*9+(r()-.5)*1.5,3,.85)}},
];

// --- in perspective (bottom at y=0) ---
function cStone(ctx,r,x,y,h=7,w=4.5){ // headstone with a rounded top
  const q=[[x-w/2,y],[x-w/2,y-h+w/2],...pArc(x,y-h+w/2,w/2,Math.PI,2*Math.PI,8),[x+w/2,y-h+w/2],[x+w/2,y]];texFill(ctx,q);ctx.save();pPath(ctx,q);ctx.clip();sketch(ctx,[[x+w*.2,y],[x+w*.2,y-h]],r,1.4,.1,1);ctx.restore();sketch(ctx,[...q],r,.75,.2,1)}
function cCrossUp(ctx,r,x,y,h=9){sketch(ctx,[[x,y],[x,y-h]],r,1.1,.15,1);sketch(ctx,[[x-h*.3,y-h*.72],[x+h*.3,y-h*.72]],r,1,.12,1)}
function cMound(ctx,r,x,y,w=8){const q=pArc(x,y,w/2,Math.PI,2*Math.PI,10).map(([a,b])=>[a,y-(y-b)*.3]);texFill(ctx,[...q,[x+w/2,y]]);sketch(ctx,q,r,.6,.2,1);for(let k=0;k<3;k++){const a=x-w*.3+k*w*.3;sketch(ctx,[[a,y-.4],[a+1.2,y-1.4]],r,.35,.1,1)}}
const CEMETERIES_PERSP=[
 // rustic graveyard: wooden fence, crosses on mounds
 {box:[70,40],draw(ctx,r){for(let x=-32;x<=32;x+=3)sketch(ctx,[[x,-28],[x+(r()-.5)*.6,-31.5]],r,.5,.1,1);sketch(ctx,[[-32,-30],[32,-30]],r,.45,.2,1);
   for(let row=0;row<3;row++){const sc=.75+row*.12;for(let k=0;k<5;k++){const x=-20+k*10+(row%2?4:0)+(r()-.5)*2,y=-22+row*7;cCrossUp(ctx,r,x,y-.6,(7+r()*2)*sc);cMound(ctx,r,x+1.5*sc,y+.6,8*sc)}}
   for(let x=-32;x<=32;x+=4)sketch(ctx,[[x,-2],[x+(r()-.5),-9]],r,.8,.15,1);sketch(ctx,[[-32,-6],[32,-6]],r,.7,.2,1)}},
 // chapel of the dead (ossuary) with a few graves
 {box:[76,62],draw(ctx,r){const b=[[-12,-6],[12,-6],[12,-26],[-12,-26]];texFill(ctx,b);sketch(ctx,[...b,b[0]],r,1,.3,1);
   const roof=[[-15,-25],[0,-42],[15,-25]];texFill(ctx,roof);ctx.save();pPath(ctx,roof);ctx.clip();for(let x=-15;x<15;x+=1.8)sketch(ctx,[[x,-25],[x+5,-42]],r,.45,.2,1);ctx.restore();sketch(ctx,[...roof,roof[0]],r,1,.3,1);
   cCrossUp(ctx,r,0,-42,9);const d=[[-3.5,-6],[-3.5,-15],[3.5,-15],[3.5,-6]];ctx.save();ctx.fillStyle=C.ink;ctx.globalAlpha=.7;pPath(ctx,d);ctx.fill();ctx.restore();
   for(const [x,y] of [[-26,-12],[-21,-4],[22,-13],[28,-5],[-30,-3],[18,-2]])r()<.5?cStone(ctx,r,x,y,6.5,4.2):cCrossUp(ctx,r,x,y,8);
   sketch(ctx,[[-36,0],[36,0]],r,.6,.4,1)}},
];
Object.assign(PROC,{cimetiere_plan:planProc(CEMETERIES_PLAN),cimetiere:{n:CEMETERIES_PERSP.length,box:CEMETERIES_PERSP[0].box,boxes:CEMETERIES_PERSP.map(v=>v.box),draw(ctx,r,i){ctx.strokeStyle=C.ink;CEMETERIES_PERSP[i].draw(ctx,r)}}});
