/* Pendrawn editor — Map rendering: water, roads, symbols, labels, cartouche, compass, scale; relief contour lines. */
/* ---------- rendu ---------- */
// a free drawing is kept as a symbol "dessin": its points are relative to (x, y), the bottom centre of its box,
// so it moves, scales, rotates and stacks like any other symbol
function dessinBox(s){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,y] of s.pts){if(x<a)a=x;if(y<b)b=y;if(x>c)c=x;if(y>d)d=y}const m=(s.w||4)/2;return [a-m,b-m,c+m,d+m]}
// a drawing is picked on its stroke only, not anywhere in its box (it would hide what lies under it)
function dessinHit(s,p){const b=dessinBox(s),cy=(b[1]+b[3])/2*s.s;let x=p[0]-s.x,y=p[1]-s.y;
  if(s.r){const a=-s.r*Math.PI/180,yy=y-cy;[x,y]=[x*Math.cos(a)-yy*Math.sin(a),x*Math.sin(a)+yy*Math.cos(a)+cy]}
  x/=s.f?-s.s:s.s;y/=s.s;const tol=(s.w||4)/2+8/(viewT.s*s.s),P=s.pts;
  for(let i=0;i<P.length;i++){const a=P[i],c=P[Math.min(i+1,P.length-1)],dx=c[0]-a[0],dy=c[1]-a[1],L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/L)):0;if(Math.hypot(a[0]+t*dx-x,a[1]+t*dy-y)<tol)return true}
  return false}
function drawDessin(ctx,s){const P=s.pts;if(!P||!P.length)return;const b=dessinBox(s),cy=(b[1]+b[3])/2*s.s;
  ctx.save();ctx.translate(s.x,s.y);if(s.r){ctx.translate(0,cy);ctx.rotate(s.r*Math.PI/180);ctx.translate(0,-cy)}ctx.scale(s.f?-s.s:s.s,s.s);
  ctx.strokeStyle=ctx.fillStyle=s.col||C.ink;ctx.lineWidth=s.w||4;ctx.lineCap=ctx.lineJoin="round";
  if(P.length===1){ctx.beginPath();ctx.arc(P[0][0],P[0][1],(s.w||4)/2,0,7);ctx.fill()}
  else{ctx.beginPath();ctx.moveTo(...P[0]);for(let i=1;i<P.length-1;i++){const m=[(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2];ctx.quadraticCurveTo(P[i][0],P[i][1],m[0],m[1])}ctx.lineTo(...P[P.length-1]);ctx.stroke()}
  ctx.restore()}
function drawSprite(ctx,s){
  if(s.c==="dessin")return drawDessin(ctx,s);
  if(isProc(s.c,s.i)){ctx.save();ctx.translate(s.x,s.y);if(s.r){const cy=-procBox(s.c,s.i)[1]*s.s/2;ctx.translate(0,cy);ctx.rotate(s.r*Math.PI/180);ctx.translate(0,-cy)}ctx.scale(s.f?-s.s:s.s,s.s);ctx.strokeStyle=C.ink;ctx.lineCap="round";ctx.lineJoin="round";PROC[s.c].draw(ctx,rng(1000+(s.i%PROC[s.c].n)*7919+s.c.length*131),s.i%PROC[s.c].n);ctx.restore();return}
  const im=spriteImg(s.c,s.i);if(!im)return;
  const [w0,h0]=spriteSize(s.c,s.i),w=w0*s.s,h=h0*s.s;
  ctx.save();ctx.globalAlpha=LAYER(s.c)===0?0.85:1;ctx.translate(s.x,s.y);if(s.r){ctx.translate(0,-h/2);ctx.rotate(s.r*Math.PI/180);ctx.translate(0,h/2)}if(s.f)ctx.scale(-1,1);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();
}
function spriteBox(s){const b=spriteBox0(s);if(!s.r)return b;const cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,a=s.r*Math.PI/180,c=Math.abs(Math.cos(a)),n=Math.abs(Math.sin(a)),hw=(b[2]-b[0])/2,hh=(b[3]-b[1])/2,W=hw*c+hh*n,H=hw*n+hh*c;return [cx-W,cy-H,cx+W,cy+H]}
function spriteBox0(s){if(s.c==="dessin"){const b=dessinBox(s);return [s.x+b[0]*s.s,s.y+b[1]*s.s,s.x+b[2]*s.s,s.y+b[3]*s.s]}if(isProc(s.c,s.i)){const [bw,bh]=procBox(s.c,s.i);return [s.x-bw*s.s/2,s.y-bh*s.s,s.x+bw*s.s/2,s.y+3*s.s]}const [w0,h0]=spriteSize(s.c,s.i),w=w0*s.s,h=h0*s.s;return [s.x-w/2,s.y-h,s.x+w/2,s.y]}
function labelFont(l){return FONTS[l.f].replace("{s}",l.size)}
function labelBox(l){mctx.font=labelFont(l);const w=mctx.measureText(l.t).width,cv=Math.abs(l.cv||0);if(!cv||!w)return {w,h:l.size};
  const th=cv/100*Math.PI,R=w/th;return {w:2*R*Math.sin(Math.min(th,Math.PI)/2)+l.size*.4,h:l.size+R*(1-Math.cos(th/2))}}
function dashed(ctx,pts){ctx.setLineDash([14,9]);ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();ctx.setLineDash([])}
function drawRiver(ctx,r){
  const line=spline(r.pts,false,18);if(line.length<2)return;
  const wf=t=>r.w0+(r.w1-r.w0)*t,avg=(r.w0+r.w1)/2,wmax=Math.max(r.w0,r.w1);
  const path=s=>{ctx.beginPath();s.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke()};
  ctx.lineCap="round";ctx.lineJoin="round";
  if(wmax<=2){ // ruisseau : un seul trait d'encre
    ctx.strokeStyle=C.water;ctx.lineWidth=wmax+3;ctx.globalAlpha=0.9;path(line);
    ctx.strokeStyle=C.ink;ctx.lineWidth=0.9+wmax*0.5;ctx.globalAlpha=0.9;path(line);ctx.globalAlpha=1;ctx.lineCap="butt";ctx.lineJoin="miter";return}
  const [L,Rr]=offsetLine(line,wf);
  ctx.beginPath();[...L,...Rr.reverse()].forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fillStyle=C.water;ctx.fill();Rr.reverse();
  ctx.strokeStyle=C.ink;ctx.lineWidth=avg<4?1.3:avg<8?2:3;ctx.globalAlpha=0.9;[L,Rr].forEach(path);
  ctx.lineWidth=1;ctx.globalAlpha=0.35;
  for(const k of (avg>=14?[6,12]:avg>=7?[5]:[])){const [a,b]=offsetLine(line,t=>wf(t)+k);[a,b].forEach(s=>{ctx.beginPath();s.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke()})}
  ctx.globalAlpha=1;ctx.lineCap="butt";ctx.lineJoin="miter";
}
function bridgeGeom(b){const L=b.len,w=b.w||10;return {L,w}}
function sketch(ctx,pts,r,w,jit,passes=2){
  for(let p=0;p<passes;p++){
    ctx.lineWidth=w*(0.65+0.55*r());ctx.globalAlpha=0.55+0.4*r();
    let v=(r()-.5)*jit,pen=false;ctx.beginPath();
    const o=[(r()-.5)*jit*.8,(r()-.5)*jit*.8];
    for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,n=Math.max(1,Math.ceil(len/4));
      for(let k=0;k<=n;k++){if(i>0&&k===0)continue;const t=k/n;v=v*0.78+(r()-.5)*jit;const x=a[0]+dx*t+nx*v+o[0],y=a[1]+dy*t+ny*v+o[1];
        if(!pen||r()<0.02){ctx.moveTo(x,y);pen=true}else if(r()<0.03){ctx.moveTo(x,y)}else ctx.lineTo(x,y)}}
    ctx.stroke();
  }
  ctx.globalAlpha=1;
}
function bridgePts(b){
  const {L,w}=bridgeGeom(b),th=(b.a+90)*Math.PI/180,u=[Math.cos(th),Math.sin(th)];let nv=[-u[1],u[0]];
  if(nv[1]<0||(Math.abs(nv[1])<1e-6&&nv[0]<0))nv=[-nv[0],-nv[1]];
  let E=[nv[0]*.75,.65+nv[1]*.75];const el=Math.hypot(E[0],E[1])||1;E=[E[0]/el,E[1]/el];
  const hump=(b.st==="dos"?.21:b.st==="bois"?.05:.08)*L,H=Math.round(13+L*.08);
  const P0=(t,s)=>[b.x+u[0]*(t-.5)*L+nv[0]*s*w,b.y+u[1]*(t-.5)*L+nv[1]*s*w];
  const hk=.1+.9*u[0]*u[0],P=(t,s)=>{const q=P0(t,s),h=hump*hk*Math.sin(Math.PI*t);return [q[0]-E[0]*h,q[1]-E[1]*h]};
  return {L,w,u,nv,E,H,P,P0,hump};
}
const BR_ST={arches:["Plusieurs arches","perspective"],dos:["Dos d'âne (une arche)","perspective"],bois:["Bois rustique","perspective"],pierre_plan:["Pierre, vu en plan","plan"],bois_plan:["Bois, vu en plan","plan"]};
const brOk=k=>{const v=opt.vue||"tout";return v==="tout"||BR_ST[k][1]===v};
function brOptions(cur,flt){return Object.entries(BR_ST).filter(([k])=>!flt||brOk(k)).map(([k,[n]])=>`<option value="${k}"${k===cur?" selected":""}>${n}</option>`).join("")}
function drawPlanBridge(ctx,b,r){// pont vu de dessus : tablier droit, parapets, avant-becs (pierre) ou pieux (bois)
  const {L,w,u,nv}=bridgeGeom(b),P0=(t,s)=>[b.x+u[0]*(t-.5)*L+nv[0]*s,b.y+u[1]*(t-.5)*L+nv[1]*s],wood=b.st==="bois_plan",th=(b.a+90)*Math.PI/180;
  const U=[Math.cos(th),Math.sin(th)],N=[-U[1],U[0]],Q=(t,s)=>[b.x+U[0]*(t-.5)*L+N[0]*s,b.y+U[1]*(t-.5)*L+N[1]*s];
  const poly=pp=>{ctx.beginPath();pp.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath()},tex=pp=>{ctx.save();poly(pp);ctx.clip();ctx.drawImage(parchment,0,0);ctx.restore()};
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=C.ink;
  const deck=[Q(0,-w),Q(1,-w),Q(1,w),Q(0,w)];
  // ombre portée sur l'eau (vers le bas à droite)
  ctx.save();ctx.translate(3,4);ctx.fillStyle="rgba(40,30,20,.22)";poly(deck);ctx.fill();ctx.restore();
  if(!wood){const n=Math.max(1,Math.round(L/34));
    for(let i=1;i<n;i++){const t=i/n,d=w*.9,hw=Math.min(9,L/n*.22);// avant-becs pointus des deux côtés
      for(const sd of [-1,1]){const cw=[Q(t-hw/L,sd*w),Q(t,sd*(w+d)),Q(t+hw/L,sd*w)];tex(cw);ctx.save();poly(cw);ctx.clip();for(let k=-hw;k<=hw;k+=1.6)sketch(ctx,[Q(t+k/L,sd*w),Q(t+k/L,sd*(w+d))],r,.5,.15,1);ctx.restore();sketch(ctx,[...cw],r,1.2,.4,1)}}
    for(const t of [0,1])for(const sd of [-1,1]){const o=t?1:-1,wing=[Q(t,sd*w),Q(t+o*10/L,sd*(w+7))];sketch(ctx,wing,r,2,.5,1);sketch(ctx,[Q(t,sd*(w-2.6)),Q(t+o*10/L,sd*(w+4.4))],r,.9,.4,1)}}
  tex(deck);
  if(wood){for(let t=0;t<=1.0001;t+=3.2/L){sketch(ctx,[Q(t,-w+.6),Q(t,w-.6)],r,.65,.35,1)}
    for(const sd of [-1,1]){sketch(ctx,[Q(0,sd*w),Q(1,sd*w)],r,1.5,.6,1);for(let t=.04;t<=.97;t+=14/L){const c=Q(t,sd*(w+1.6));ctx.fillStyle=C.ink;ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(c[0],c[1],1.5+r()*.5,0,7);ctx.fill();ctx.globalAlpha=1}}}
  else{for(let k=0;k<L*.55;k++){const t=r(),sn=(r()*2-1)*(w-3.5),q=Q(t,sn);ctx.globalAlpha=.3+.35*r();ctx.fillStyle=C.ink;ctx.fillRect(q[0],q[1],.8+r()*.8,.8+r()*.8);ctx.globalAlpha=1}
    for(const sd of [-1,1]){sketch(ctx,[Q(0,sd*w),Q(1,sd*w)],r,2,.6,2);sketch(ctx,[Q(0,sd*(w-2.6)),Q(1,sd*(w-2.6))],r,.9,.4,1);for(let t=.03;t<.98;t+=(5+r()*3)/L)sketch(ctx,[Q(t,sd*w),Q(t,sd*(w-2.6))],r,.55,.15,1)}}
  ctx.restore()}
function drawWoodBridge(ctx,b,g,r){
  const {L,H,P,E,u}=g,tex=path=>{ctx.save();ctx.beginPath();path.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();ctx.drawImage(parchment,0,0);ctx.restore()};
  const bh=3.6,down=(q,d)=>[q[0]+E[0]*d,q[1]+E[1]*d],water=t=>{const z=g.P0(t,1);return [z[0]+E[0]*H,z[1]+E[1]*H]};
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=C.ink;
  const N=24,front=[],back=[];for(let k=0;k<=N;k++){front.push(P(k/N,1));back.push(P(k/N,-1))}
  // pieux et croisillons (sous le tablier)
  const nl=Math.max(2,Math.round(L/26)),legs=[];for(let i=0;i<=nl;i++)legs.push(Math.min(.97,Math.max(.03,i/nl+(r()-.5)*.03)));
  const leg=(t,lean)=>{const a=down(P(t,1),bh),bt=water(t);return [a,[bt[0]+u[0]*lean,bt[1]+u[1]*lean+1.5]]};
  for(let i=0;i<legs.length-1;i++){const A=leg(legs[i],0),B=leg(legs[i+1],0),m=k=>[A[0][0]+(A[1][0]-A[0][0])*k,A[0][1]+(A[1][1]-A[0][1])*k],n2=k=>[B[0][0]+(B[1][0]-B[0][0])*k,B[0][1]+(B[1][1]-B[0][1])*k];
    if(r()<.85){sketch(ctx,[m(.15),n2(.85)],r,1,.5,1);sketch(ctx,[n2(.15),m(.85)],r,1,.5,1)}}
  for(const t of legs){const lean=(r()-.5)*2.5,[a,c]=leg(t,lean),wd=1.6;const q=[[a[0]-u[0]*wd,a[1]-u[1]*wd],[a[0]+u[0]*wd,a[1]+u[1]*wd],[c[0]+u[0]*wd,c[1]+u[1]*wd],[c[0]-u[0]*wd,c[1]-u[1]*wd]];
    tex(q);sketch(ctx,[q[0],q[3]],r,1.3,.5,1);sketch(ctx,[q[1],q[2]],r,1.3,.5,1);sketch(ctx,[a,[c[0]+(r()-.5),c[1]]],r,.5,.3,1);
    sketch(ctx,[[c[0]-3,c[1]+1],[c[0]+3+r()*2,c[1]+1.3]],r,.7,.5,1)}
  // tablier de planches
  tex([...back,...front.slice().reverse()]);
  for(let t=.004;t<.996;t+=(2.6+r()*1.4)/L){if(r()<.07)continue;const s0=-1-r()*.18,s1=1+r()*.22,a=P(t,s0),c=P(t,s1);sketch(ctx,[a,[c[0],c[1]+(r()-.5)*.6]],r,.8,.45,1);
    if(r()<.25){const q=P(t+1.3/L,(r()*2-1)*.6);ctx.globalAlpha=.5;ctx.fillStyle=C.ink;ctx.fillRect(q[0],q[1],.9,.9);ctx.globalAlpha=1}}
  // poutre avant (rondin)
  const beamTop=front,beamBot=front.map(q=>down(q,bh));tex([...beamTop,...beamBot.slice().reverse()]);
  sketch(ctx,beamTop,r,1.6,.9,2);sketch(ctx,beamBot,r,1.3,.9,1);sketch(ctx,front.map(q=>down(q,bh*.5)),r,.5,.6,1);
  for(const t of [0,1]){const q=P(t,1);ctx.beginPath();ctx.ellipse(...down(q,bh/2),1.6,bh/2,Math.atan2(u[1],u[0]),0,7);ctx.lineWidth=.9;ctx.stroke()}
  sketch(ctx,back,r,1.2,.9,1);
  // garde-corps : poteaux et lisses de rondins
  for(const sd of [-1,1]){const ts=[0,...legs.filter((_,i)=>i%2===1),1],tops=[],mids=[];
    for(const t of ts){const base=P(t,sd*1.02),hg=7.5+r()*1.5,top=[base[0]-E[0]*hg+(r()-.5)*.8,base[1]-E[1]*hg];sketch(ctx,[base,top],r,1.5,.4,1);tops.push(top);mids.push([base[0]-E[0]*hg*.5,base[1]-E[1]*hg*.5])}
    sketch(ctx,tops,r,1.6,1,2);if(r()<.8)sketch(ctx,mids,r,1,1,1)}
  // abords
  for(const t of [0,1]){const sg=t?1:-1;for(const s of [-1,1]){const q=P(t,s*1.1),l=5+r()*4;sketch(ctx,[q,[q[0]+u[0]*sg*l+g.nv[0]*s*l*.4,q[1]+u[1]*sg*l+g.nv[1]*s*l*.4]],r,1.2,.9,1)}}
  ctx.restore();
}
function drawBridge(ctx,b){
  const g=bridgePts(b),{L,H,P,E}=g,r=rng((Math.round(b.x)*73856093^Math.round(b.y)*19349663^Math.round(b.len)*83492791)>>>0);
  if(b.st==="bois")return drawWoodBridge(ctx,b,g,r);
  if(b.st==="pierre_plan"||b.st==="bois_plan")return drawPlanBridge(ctx,b,r);
  const N=28,dos=b.st==="dos",n=dos?1:Math.max(2,Math.round(L/32)),F=(t,d)=>{const q=P(t,1),z=g.P0(t,1),bt=[z[0]+E[0]*H,z[1]+E[1]*H],k=d/H;return [q[0]+(bt[0]-q[0])*k,q[1]+(bt[1]-q[1])*k]};
  ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=C.ink;
  const tex=path=>{ctx.save();ctx.beginPath();path.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();ctx.drawImage(parchment,0,0);ctx.restore()};
  const front=[],back=[],bottom=[];for(let k=0;k<=N;k++){const t=k/N;front.push(P(t,1));back.push(P(t,-1));bottom.push(F(t,H))}
  const pad=dos?.1:.07,archD=(t)=>{const i=Math.min(n-1,Math.floor(t*n)),t0=(i+pad)/n,t1=(i+1-pad)/n;if(t<=t0||t>=t1)return null;return H-H*(dos?.78:.66)*Math.sin(Math.PI*(t-t0)/(t1-t0))};
  // tablier (dessus)
  tex([...back,...front.slice().reverse()]);
  for(let k=0;k<L*1.1;k++){const t=r(),s=(r()*2-1)*.8,q=P(t,s);if(r()<.6){ctx.globalAlpha=.35+.4*r();ctx.fillStyle=C.ink;ctx.fillRect(q[0],q[1],.9+r(),.9+r());ctx.globalAlpha=1}else sketch(ctx,[q,[q[0]+g.u[0]*(2+r()*2),q[1]+g.u[1]*(2+r()*2)]],r,.6,.3,1)}
  sketch(ctx,back,r,1.9,1,2);
  // face avant, ouvertures des arches laissées transparentes
  const arcs=[];for(let i=0;i<n;i++){const t0=(i+pad)/n,t1=(i+1-pad)/n,arc=[];for(let k=0;k<=24;k++){const t=t0+(t1-t0)*k/24,d=archD(t);arc.push(F(t,d===null?H:d))}arcs.push({t0,t1,arc})}
  {const prof=[];for(let k=120;k>=0;k--){const t=k/120,d=archD(t);prof.push(F(t,d===null?H:d))}
   ctx.save();ctx.beginPath();[...front,...prof].forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();ctx.drawImage(parchment,0,0);ctx.restore();}
  arcs.forEach(({t0,t1,arc})=>{sketch(ctx,arc,r,1.6,.8,2);
    for(let k=1;k<24;k+=2){const t=t0+(t1-t0)*k/24,d=archD(t),q=F(t,d),q2=F(t,Math.max(0,d-3.2-r()*1.5));sketch(ctx,[q,q2],r,.85,.25,1)}});
  // assises de pierres
  for(let d=3;d<H-1;d+=3.4+r()*.8){let t=r()*.05;const row=[];while(t<1){const l=(4.5+r()*5)/L,t2=Math.min(1,t+l);const ad=archD((t+t2)/2);
      if(ad===null||d<ad-1.5){sketch(ctx,[F(t,d),F(t2,d+(r()-.5)*.6)],r,.7,.35,1);if(r()<.8)sketch(ctx,[F(t2,d-3.2),F(t2,d)],r,.65,.25,1)}t=t2+.4/L}}
  // contours de la face
  {const segs=[[0,arcs[0].t0]];for(let i=0;i<arcs.length-1;i++)segs.push([arcs[i].t1,arcs[i+1].t0]);segs.push([arcs[arcs.length-1].t1,1]);
    segs.forEach(([a0,a1])=>{const pts=[];for(let k=0;k<=6;k++)pts.push(F(a0+(a1-a0)*k/6,H));sketch(ctx,pts,r,1.2,.7,1)})}
  for(const t of [0,1])sketch(ctx,[F(t,0),F(t,H)],r,1.5,.6,2);
  // parapet avant et chaperon
  sketch(ctx,front,r,2.3,1,2);sketch(ctx,front.map(q=>[q[0]-E[0]*2.4,q[1]-E[1]*2.4]),r,1,.8,1);
  for(let t=.02;t<.98;t+=(5+r()*3)/L){const a=P(t,1),c=[a[0]-E[0]*2.4,a[1]-E[1]*2.4];sketch(ctx,[a,c],r,.7,.2,1)}
  // bornes
  const posts=[0,1];if(dos||L>150)posts.push(.5);
  for(const sd of [-1,1])for(const t of posts){const mid=t===.5,B=P(t,sd),U=g.u,NV=g.nv,a=mid?3:4,c=mid?2.6:3.4,hgt=(mid?6:9)+r()*2.5,dB=(sd>0&&!mid)?H:(mid?1:2);
    const pt=(du,dn,h)=>[B[0]+U[0]*du+NV[0]*dn-E[0]*h,B[1]+U[1]*du+NV[1]*dn-E[1]*h],so=mid?1:(t<.5?-1:1);
    const front=[pt(-a,c,-dB),pt(a,c,-dB),pt(a,c,hgt),pt(-a,c,hgt)],top=[pt(-a,-c,hgt),pt(a,-c,hgt),pt(a,c,hgt),pt(-a,c,hgt)],side=[pt(so*a,-c,-dB),pt(so*a,c,-dB),pt(so*a,c,hgt),pt(so*a,-c,hgt)];
    // côté : ombré de hachures
    tex(side);for(let k=.15;k<1;k+=.22){const a0=pt(so*a,-c+2*c*k,-dB+.5),a1=pt(so*a,-c+2*c*k,hgt-.5);sketch(ctx,[a0,a1],r,.6,.25,1)}sketch(ctx,[...side,side[0]],r,1.1,.4,1);
    // face : assises et joints
    tex(front);let row=0;for(let h=-dB+2.6;h<hgt-.8;h+=2.6+r()*.5,row++){sketch(ctx,[pt(-a+.4,c,h),pt(a-.4,c,h+(r()-.5)*.3)],r,.6,.2,1);const j=(row%2?-.3:.35)*a+(r()-.5);sketch(ctx,[pt(j,c,h),pt(j,c,Math.min(hgt-.5,h+2.6))],r,.5,.15,1)}
    sketch(ctx,[...front,front[0]],r,1.3,.45,1);
    // dessus : chapeau débordant
    tex(top);const o=1.1,cap=[pt(-a-o,-c-o,hgt),pt(a+o,-c-o,hgt),pt(a+o,c+o,hgt),pt(-a-o,c+o,hgt)];sketch(ctx,[...cap,cap[0]],r,1.2,.35,1);
    sketch(ctx,[pt(-a-o,c+o,hgt),pt(-a-o,c+o,hgt-1.4),pt(a+o,c+o,hgt-1.4),pt(a+o,c+o,hgt)],r,.9,.25,1)}
  ctx.restore();
}
function bridgeBox(b){const g=bridgePts(b),pts=[];for(let k=0;k<=12;k++){const t=k/12;pts.push(g.P(t,-1),g.P(t,1));const f=g.P(t,1);pts.push([f[0]+g.E[0]*g.H,f[1]+g.E[1]*g.H])}
  const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);return [Math.min(...xs)-8,Math.min(...ys)-14,Math.max(...xs)+8,Math.max(...ys)+6]}
function bridgeLocal(b,p){const a=-b.a*Math.PI/180,dx=p[0]-b.x,dy=p[1]-b.y;return [dx*Math.cos(a)-dy*Math.sin(a),dx*Math.sin(a)+dy*Math.cos(a)]}
function riverAt(p,maxD){let best=null;doc.rivers.forEach(r=>{const line=spline(r.pts,false,18);line.forEach((q,i)=>{const d=dist(q,p);if(d<maxD&&(!best||d<best.d)){const a=line[Math.max(i-2,0)],c=line[Math.min(i+2,line.length-1)],t=i/(line.length-1);best={d,x:q[0],y:q[1],a:Math.atan2(c[1]-a[1],c[0]-a[0])*180/Math.PI,hw:r.w0+(r.w1-r.w0)*t}}})});return best}
function resample(line,step){const out=[line[0]];let acc=0;for(let i=1;i<line.length;i++){let a=line[i-1],b=line[i],d=dist(a,b);while(acc+d>=step){const t=(step-acc)/d;const p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];out.push(p);a=p;d=dist(a,b);acc=0}acc+=d}out.push(line[line.length-1]);return out}
/* ---------- relief en courbes de niveau ---------- */
const RELIEF_CACHE=new Map();
function reliefContours(a){// champ de hauteur = distance au bord (+ bruit doux), puis courbes de niveau par marching squares
  const key=JSON.stringify([a.pts,a.n,a.irr,a.sl]);if(RELIEF_CACHE.has(key))return RELIEF_CACHE.get(key);
  const poly=resample(spline(a.pts,true,16),5),xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),x0=Math.min(...xs)-6,y0=Math.min(...ys)-6,x1=Math.max(...xs)+6,y1=Math.max(...ys)+6;
  const cs=Math.max(4,Math.round(Math.sqrt((x1-x0)*(y1-y0)/26000))),nx=Math.ceil((x1-x0)/cs)+1,ny=Math.ceil((y1-y0)/cs)+1,F=new Float32Array(nx*ny);
  const r=rng(((a.pts[0][0]*73856)^(a.pts[0][1]*19349)^(a.pts.length*83492))>>>0),g=9,gr=[];for(let i=0;i<g*g;i++)gr.push(r()*2-1);
  const noise=(x,y)=>{const u=(x-x0)/(x1-x0+1)*(g-1),v=(y-y0)/(y1-y0+1)*(g-1),i=Math.min(g-2,Math.floor(u)),j=Math.min(g-2,Math.floor(v)),fu=u-i,fv=v-j,su=fu*fu*(3-2*fu),sv=fv*fv*(3-2*fv);
    return (gr[j*g+i]*(1-su)+gr[j*g+i+1]*su)*(1-sv)+(gr[(j+1)*g+i]*(1-su)+gr[(j+1)*g+i+1]*su)*sv};
  let mx=0;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const p=[x0+i*cs,y0+j*cs];if(!inPoly(p,poly)){F[j*nx+i]=-1;continue}let d=1e9;for(const q of poly){const dd=(q[0]-p[0])**2+(q[1]-p[1])**2;if(dd<d)d=dd}F[j*nx+i]=Math.sqrt(d);if(F[j*nx+i]>mx)mx=F[j*nx+i]}
  const sl=Math.min(100,Math.max(10,a.sl??100))/100,amp=(a.irr??4)*.07;for(let k=0;k<F.length;k++){if(F[k]<0)continue;const i=k%nx,j=(k-i)/nx,u=Math.min(1,F[k]/mx/sl),wt=sl>=.99?Math.sqrt(u):Math.sqrt(u)*Math.min(1,(1-u)*4);F[k]=Math.max(.001,Math.min(sl>=.99?9:1,u+amp*wt*noise(x0+i*cs,y0+j*cs)))}
  let hm=0;for(const v of F)if(v>hm)hm=v;
  const levels=[],n=a.n||5,den=sl>=.99?n+1:n+.35;
  for(let l=1;l<=n;l++){const L=hm*l/den,segs=[];
    const P=(i,j)=>[x0+i*cs,y0+j*cs],ip=(pa,va,pb,vb)=>{const t=(L-va)/(vb-va);return [pa[0]+(pb[0]-pa[0])*t,pa[1]+(pb[1]-pa[1])*t]};
    for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v0=F[j*nx+i],v1=F[j*nx+i+1],v2=F[(j+1)*nx+i+1],v3=F[(j+1)*nx+i];const c=(v0>L?1:0)|(v1>L?2:0)|(v2>L?4:0)|(v3>L?8:0);if(c===0||c===15)continue;
      const p0=P(i,j),p1=P(i+1,j),p2=P(i+1,j+1),p3=P(i,j+1),e=[ip(p0,v0,p1,v1),ip(p1,v1,p2,v2),ip(p2,v2,p3,v3),ip(p3,v3,p0,v0)];
      const T={1:[[3,0]],2:[[0,1]],3:[[3,1]],4:[[1,2]],5:[[3,0],[1,2]],6:[[0,2]],7:[[3,2]],8:[[2,3]],9:[[0,2]],10:[[0,1],[2,3]],11:[[1,2]],12:[[1,3]],13:[[0,1]],14:[[0,3]]}[c];
      for(const [u,w] of T)segs.push([e[u],e[w]])}
    // chaînage des segments en polylignes
    const k=p=>Math.round(p[0]*8)+","+Math.round(p[1]*8),M=new Map();segs.forEach((sg,i)=>{for(const p of sg){const kk=k(p);if(!M.has(kk))M.set(kk,[]);M.get(kk).push(i)}});
    const used=new Uint8Array(segs.length),lines=[];
    for(let i=0;i<segs.length;i++){if(used[i])continue;used[i]=1;const ln=[segs[i][0],segs[i][1]];
      for(const dir of [1,0]){for(;;){const end=dir?ln[ln.length-1]:ln[0],c2=(M.get(k(end))||[]).find(x=>!used[x]);if(c2==null)break;used[c2]=1;const sg=segs[c2],nxt=k(sg[0])===k(end)?sg[1]:sg[0];dir?ln.push(nxt):ln.unshift(nxt)}}
      let pl=0;for(let q=1;q<ln.length;q++)pl+=dist(ln[q],ln[q-1]);if(ln.length>3&&pl>28)lines.push(resample(ln,4))}
    levels.push(lines)}
  const out={poly,levels};RELIEF_CACHE.set(key,out);if(RELIEF_CACHE.size>60)RELIEF_CACHE.delete(RELIEF_CACHE.keys().next().value);return out}
function contourLine(ctx,pts,r,w){ctx.lineWidth=w;ctx.globalAlpha=.8;ctx.beginPath();let v=0;pts.forEach((q,i)=>{v=v*.8+(r()-.5)*.5;i?ctx.lineTo(q[0]+v,q[1]-v):ctx.moveTo(q[0],q[1])});ctx.stroke();ctx.globalAlpha=1}
function drawRelief(ctx,a){const {poly,levels}=reliefContours(a),r=rng(((a.pts[0][0]*92821)^(a.pts[0][1]*68917)^77)>>>0);
  ctx.save();ctx.strokeStyle=C.ink;ctx.lineCap="round";ctx.lineJoin="round";
  if(a.t!==false){ctx.fillStyle="rgba(150,115,70,.07)";const fillP=pp=>{ctx.beginPath();pp.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.fill()};fillP(poly);
    levels.forEach(ls=>ls.forEach(l=>{if(dist(l[0],l[l.length-1])<12)fillP(l)}))}
  contourLine(ctx,[...poly,poly[0]],r,1.6);
  levels.forEach((ls,i)=>ls.forEach(l=>{const cl=dist(l[0],l[l.length-1])<12;contourLine(ctx,cl?[...l,l[0]]:l,r,i%2?1:1.25)}));
  ctx.restore()}
const EARTH_FR={talus:"Talus simple (une pente)",talus2:"Talus double (levée)",fosse:"Fossé",levee:"Talus et fossé"};
function earthHatch(ctx,r,top,bot,step,lw){// hachures de pente : épaisses en haut, fines en bas, plus fortes côté ombre (sud-est)
  ctx.fillStyle="rgba(120,90,55,.13)";ctx.beginPath();top.forEach((q,k)=>k?ctx.lineTo(...q):ctx.moveTo(...q));[...bot].reverse().forEach(q=>ctx.lineTo(...q));ctx.closePath();ctx.fill();
  let acc=step,odd=0;for(let i=1;i<top.length;i++){acc+=dist(top[i],top[i-1]);if(acc<step)continue;acc=0;odd^=1;
    const a=top[i],dx=bot[i][0]-a[0],dy=bot[i][1]-a[1],dl=Math.hypot(dx,dy)||1,sh=Math.max(0,(dx+dy)/dl/1.414),L=(odd?1:.68)*(.9+r()*.12),w=lw*(1+.8*sh);
    for(let k=0;k<5;k++){const t0=k/5*L,t1=(k+1)/5*L;ctx.lineWidth=w*(1-k/5*.72);ctx.beginPath();ctx.moveTo(a[0]+dx*t0,a[1]+dy*t0);ctx.lineTo(a[0]+dx*t1+(r()-.5)*.5,a[1]+dy*t1+(r()-.5)*.5);ctx.stroke()}}}
function drawEarth(ctx,e){
  const cl=!!e.cl&&e.pts.length>2,line=resample(spline(e.pts,cl,24),1.5),r=rng(((e.pts[0][0]*92821)^(e.pts[0][1]*68917)^(e.pts.length*37))>>>0),w=e.w||34,sd=e.sd||1,k=e.k||"talus",step=Math.max(1.6,8.5-(e.dn??5)*.7),lw=1.5;
  const off=o=>offsetLine(line,()=>o)[0];
  ctx.save();ctx.strokeStyle=C.ink;ctx.lineCap="round";ctx.lineJoin="round";
  const bank=(c,h1,h2)=>{const top=off(c);if(h1)earthHatch(ctx,r,top,off(c+h1),step,lw);if(h2)earthHatch(ctx,r,top,off(c-h2),step*1.15,lw*.8);sketch(ctx,top,r,1.1,.6,1)};
  const ditch=(c,h)=>{const A=off(c+h),B=off(c-h);ctx.fillStyle="rgba(58,38,24,.12)";ctx.beginPath();A.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));[...B].reverse().forEach(q=>ctx.lineTo(...q));ctx.closePath();ctx.fill();
    earthHatch(ctx,r,A,off(c+h*.12),step,lw);earthHatch(ctx,r,B,off(c-h*.12),step,lw);sketch(ctx,A,r,1.3,.6,1);sketch(ctx,B,r,1.3,.6,1)};
  if(k==="talus")bank(0,sd*w,0);
  else if(k==="talus2")bank(0,w/2,w/2);
  else if(k==="fosse")ditch(0,w/2);
  else{const b=w*.3;bank(sd*b,sd*b,sd*b*.75);ditch(-sd*w*.27,w*.2)}
  ctx.restore()}
const ROAD_FR={royale:"Voie royale (pavée)",chemin:"Chemin (ornières)",sentier:"Sentier (pointillés)"};
function drawRoad(ctx,rd){
  const k=rd.k||"sentier",line=resample(spline(rd.pts,false,24),3),r=rng(((rd.pts[0][0]*92821)^(rd.pts[0][1]*68917)^(rd.pts.length*31))>>>0);
  ctx.save();ctx.strokeStyle=C.ink;ctx.lineCap="round";ctx.lineJoin="round";
  if(k==="sentier"){let i=0;while(i<line.length-1){const n=4+Math.floor(r()*2),g=3;const seg=line.slice(i,i+n+1);if(seg.length>1)sketch(ctx,seg,r,2.4,.5,1);i+=n+g}}
  else if(k==="chemin"){for(const off of [-4.6,4.6]){const [Lr]=offsetLine(line,()=>off+(r()-.5)*.4);let i=0;while(i<Lr.length-1){const n=12+Math.floor(r()*30),seg=Lr.slice(i,i+n+1);if(seg.length>1)sketch(ctx,seg,r,1.7,1.5,1);i+=n+(r()<.5?1+Math.floor(r()*3):0)}}
    for(let i=4;i<line.length-4;i+=9+Math.floor(r()*14)){const p=line[i],q=line[i+1];const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;if(r()<.6)sketch(ctx,[p,[p[0]+dx/l*2.5,p[1]+dy/l*2.5]],r,.7,.4,1)}}
  else{const hw=9,[L1,R1]=offsetLine(line,()=>hw);
    ctx.globalAlpha=.75;const cl=resample(line,4.3);for(let i=1;i<cl.length-1;i++){const p=cl[i],q=cl[i+1],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,row=i%2;
      for(let s=-hw+2.5+(row?2.3:0);s<hw-1.9;s+=4.6){const cx=p[0]+nx*s+(r()-.5)*.8,cy=p[1]+ny*s+(r()-.5)*.8,rad=2.25+r()*.55;if(r()<.03)continue;ctx.beginPath();for(let a=0;a<6;a++){const an=a/6*6.283+r()*.4,rr=rad*(.8+r()*.4);ctx.lineTo(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr)}ctx.closePath();ctx.lineWidth=.55+r()*.35;ctx.stroke()}}
    ctx.globalAlpha=1;sketch(ctx,L1,r,1.05,.7,1);sketch(ctx,R1,r,1.05,.7,1)}
  ctx.restore();
}
