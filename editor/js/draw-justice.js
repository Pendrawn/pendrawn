/* Pendrawn editor — Gallows and pillory, drawn procedurally. */
/* ---------- gibet et pilori (d'après gravure sur bois, Hugo, pilori de bois brut) ---------- */
function timber(ctx,r,a,b,w,lw=1.1){ // pièce de bois brut entre a et b, largeur w : deux bords tremblés + veines
  const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),nx=-dy/L*w/2,ny=dx/L*w/2,J=v=>(r()-.5)*v;
  const n=Math.max(3,Math.round(L/5)),e1=[],e2=[];
  for(let k=0;k<=n;k++){const t=k/n,cx=a[0]+dx*t,cy=a[1]+dy*t,bulge=1+Math.sin(t*9+r())*.12;e1.push([cx+nx*bulge+J(.5),cy+ny*bulge+J(.5)]);e2.push([cx-nx*bulge+J(.5),cy-ny*bulge+J(.5)])}
  texFill(ctx,[...e1,...e2.slice().reverse()]);
  sketch(ctx,e1,r,lw,.45,2);sketch(ctx,e2,r,lw,.45,2);sketch(ctx,[e1[0],e2[0]],r,lw*.8,.3,1);sketch(ctx,[e1[n],e2[n]],r,lw*.8,.3,1);
  // veines du bois, côté ombre
  for(let k=0;k<2;k++){const o=.15+k*.25,s=.1+r()*.2,e=.6+r()*.35;sketch(ctx,[[a[0]+dx*s-nx*o,a[1]+dy*s-ny*o],[a[0]+dx*e-nx*(o+.1),a[1]+dy*e-ny*(o+.1)]],r,.45,.3,1)}
  if(r()<.6){const t=.3+r()*.4,c=[a[0]+dx*t-nx*.3,a[1]+dy*t-ny*.3];ctx.beginPath();ctx.ellipse(c[0],c[1],w*.16,w*.25,Math.atan2(dy,dx),0,7);ctx.lineWidth=.5;ctx.strokeStyle=C.ink;ctx.stroke()}}
function hanged(ctx,r,x,y,s=1){ // silhouette du pendu, corde comprise
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate((r()-.5)*.12);ctx.fillStyle=C.ink;
  sketch(ctx,[[0,0],[.2,3.2]],r,.6,.1,1);
  ctx.beginPath();ctx.ellipse(.3,4.6,1.5,1.7,0,0,7);ctx.fill();
  const B=spline([[-1.5,6],[1.8,6.2],[2.2,10],[1.6,14.5],[-1.1,14.6],[-1.8,10]],true,3);ctx.beginPath();B.forEach((q,k)=>k?ctx.lineTo(...q):ctx.moveTo(...q));ctx.fill();
  sketch(ctx,[[-1.8,6.8],[-2.3,11.5]],r,.9,.2,1);sketch(ctx,[[2,6.8],[2.4,11.2]],r,.9,.2,1);
  sketch(ctx,[[-.6,14.4],[-.9,19.5],[-.3,20.2]],r,1.1,.15,1);sketch(ctx,[[.9,14.4],[1.2,19.6],[1.8,20.1]],r,1.1,.15,1);ctx.restore()}
function crows(ctx,r,x,y,n,spread){for(let k=0;k<n;k++){const cx=x+(r()-.5)*spread,cy=y-r()*spread*.6,s=1.3+r()*1.2;sketch(ctx,[[cx-s,cy-s*.5],[cx-s*.3,cy-s*.1],[cx,cy+s*.2],[cx+s*.4,cy-s*.2],[cx+s*1.1,cy-s*.6]],r,.7,.2,1)}}
function knoll(ctx,r,w,h,dark){const S=spline([[-w,0],[-w*.75,-h*.55],[-w*.3,-h*.95],[w*.2,-h],[w*.7,-h*.6],[w,0]],false,4);
  texFill(ctx,[...S,[w,1],[-w,1]]);sketch(ctx,S,r,1,.45,1);
  ctx.save();ctx.beginPath();[...S,[w,1],[-w,1]].forEach((q,k)=>k?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();
  const step=dark?1.1:2.2;for(let x=-w;x<w;x+=step+r()*.6)sketch(ctx,[[x,1],[x+2.5,-h]],r,.45,.3,1);ctx.restore();
  for(let k=0;k<(dark?7:4);k++){const x=-w*.9+r()*w*1.8,yy=-h*(1-Math.abs(x/w))*.95;for(let g=0;g<3;g++)sketch(ctx,[[x+g*.8,yy+.5],[x+g*.8+(g-1)*.9,yy-2-r()*2.5]],r,.5,.2,1)}
  sketch(ctx,[[-w-5,.6],[w+5,.5]],r,.6,.5,1)}
function grass(ctx,r,x0,x1,h){for(let x=x0;x<x1;x+=1.2+r()*1.4){const hh=h*(.4+r()*.8);sketch(ctx,[[x,0],[x+(r()-.5)*2,-hh]],r,.45,.25,1)}}
Object.assign(PROC,{
 gibet:{n:3,box:[46,62],draw(ctx,r,i){ctx.strokeStyle=C.ink;
   if(i===0){// potence d'après Hugo : butte sombre, poteau, bras et jambette, pendu, corbeaux
     knoll(ctx,r,20,7,true);timber(ctx,r,[4,-6],[3.4,-44],3.4,1.2);timber(ctx,r,[5,-41],[-13,-40],2.6,1.1);timber(ctx,r,[3.6,-31],[-4.5,-40.2],1.8,.9);
     hanged(ctx,r,-10.5,-39,1);crows(ctx,r,-6,-47,9,22)}
   else{// gibet double d'après gravure sur bois : traverse débordante, jambettes, contrefiches, sole
     grass(ctx,r,-16,16,4);timber(ctx,r,[-19,-.6],[19,-.6],2.4);
     for(const s of [-1,1]){const px=s*12;timber(ctx,r,[px,-1.5],[px,-40],3.4,1.2);timber(ctx,r,[px-s*6.5,-1.5],[px,-9],1.8,.9);timber(ctx,r,[px,-33],[px-s*6,-39],1.8,.9)}
     timber(ctx,r,[-17,-41.6],[17,-41.6],3.2,1.2);
     hanged(ctx,r,i===2?-4:0,-40.2,1);if(i===2){hanged(ctx,r,5,-40.2,.95);crows(ctx,r,0,-48,6,24)}}}},
 pilori:{n:2,box:[40,46],draw(ctx,r,i){ctx.strokeStyle=C.ink;
   if(i<2){// pilori de bois brut : deux poteaux sur soles avec contrefiches, planches percées
     for(const s of [-1,1]){const px=s*11;timber(ctx,r,[px-7,-.8],[px+7,-.8],2.2,1);timber(ctx,r,[px,-1.8],[px,-34],3.4,1.2);
       timber(ctx,r,[px-6,-1.6],[px-.8,-10],1.7,.8);timber(ctx,r,[px+6,-1.6],[px+.8,-10],1.7,.8)}
     const yA=-30,yB=-24.5,yC=-19;
     for(const [y0,y1] of [[yA,yB],[yB,yC]]){const P=[[-9.8,y0],[9.8,y0],[9.8,y1],[-9.8,y1]];texFill(ctx,P);sketch(ctx,[...P,P[0]],r,1,.35,1);sketch(ctx,[[-8,(y0+y1)/2+.6],[-2,(y0+y1)/2+.2]],r,.4,.3,1)}
     ctx.fillStyle=C.ink;for(const [hx,hr] of [[-5.5,1.1],[0,1.7],[5.5,1.1]]){ctx.beginPath();ctx.ellipse(hx,yB,hr,hr*.85,0,0,7);ctx.fill()}
     if(i===1){// le condamné, penché, tête et mains prises
       ctx.fillStyle=C.ink;const B=spline([[-1.8,yB+1.5],[2.2,yB+1.8],[3.4,yB+8],[3,-11],[.5,-10.5],[-1.2,yB+7]],true,3);ctx.beginPath();B.forEach((q,k)=>k?ctx.lineTo(...q):ctx.moveTo(...q));ctx.fill();
       sketch(ctx,[[1,-11],[.6,-2],[1.6,-1.6]],r,1.2,.2,1);sketch(ctx,[[2.6,-11],[3.4,-2.2],[4.4,-1.8]],r,1.2,.2,1);
       ctx.beginPath();ctx.ellipse(0,yB-1.2,1.9,1.6,0,0,7);ctx.fill();for(const hx of [-5.5,5.5]){ctx.beginPath();ctx.arc(hx,yB-.6,.9,0,7);ctx.fill()}
       sketch(ctx,[[-1.5,yB+2.5],[-5.3,yB+.6]],r,.9,.2,1);sketch(ctx,[[2,yB+2.5],[5.3,yB+.6]],r,.9,.2,1)}
     grass(ctx,r,-16,16,3)}}}
});
// gibets et piloris réunis (les anciens « gibet »/« pilori » posés restent dessinables)
PROC.justice={n:5,box:[46,62],draw(ctx,r,i){i<3?PROC.gibet.draw(ctx,r,i):PROC.pilori.draw(ctx,r,i-3)}};
Object.assign(PROC,{moulin_eau:{n:2,box:[70,52],draw(ctx,r,i){
  const J=a=>(r()-.5)*a,big=i===1,gw=big?16:18,gh=big?14:16,D=[big?20:24,-8],rh=big?11:12,x0=-24;
  const A=[x0,0],B=[x0+gw,0],Bt=[x0+gw,-gh],At=[x0,-gh],apex=[x0+gw/2,-gh-rh],C=[B[0]+D[0],B[1]+D[1]],Ct=[Bt[0]+D[0],Bt[1]+D[1]],apex2=[apex[0]+D[0],apex[1]+D[1]];
  // eau au pied de la roue
  const wc=lerp2(B,C,.66);for(let k=0;k<4;k++){const y=wc[1]+3+k*2.4,x=wc[0]-2+k*1.5;sketch(ctx,spline([[x-9,y],[x-4,y-1],[x,y],[x+5,y+1],[x+10,y]],false,3),r,.75,.4,1)}
  // mur pignon et pignon
  poly(ctx,r,[A,B,Bt,apex,At],1.4);
  // mur long (côté), ombré
  const side=[B,C,Ct,Bt];texFill(ctx,side);ctx.save();ctx.beginPath();side.forEach((q,k)=>k?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();
  for(let t=0;t<1.05;t+=.05){const a=lerp2(B,C,t),b=lerp2(Bt,Ct,t);sketch(ctx,[[a[0],a[1]+1],[b[0]+J(.5),b[1]]],r,.45,.2,1)}ctx.restore();sketch(ctx,[...side,side[0]],r,1.4,.35,1);
  // colombages du pignon
  for(const t of [.33,.66])sketch(ctx,[lerp2(A,B,t),lerp2(At,Bt,t)],r,1,.3,1);sketch(ctx,[lerp2(A,At,.5),lerp2(B,Bt,.5)],r,1,.3,1);
  sketch(ctx,[A,lerp2(At,Bt,.33)],r,.8,.3,1);sketch(ctx,[B,lerp2(At,Bt,.66)],r,.8,.3,1);sketch(ctx,[lerp2(At,Bt,.5),apex],r,.9,.3,1);
  // porte
  {const p0=lerp2(A,B,.4),p1=lerp2(A,B,.62);poly(ctx,r,[p0,p1,[p1[0],p1[1]-gh*.45],[p0[0],p0[1]-gh*.45]],1);for(let k=1;k<3;k++)sketch(ctx,[[p0[0]+(p1[0]-p0[0])*k/3,p0[1]],[p0[0]+(p1[0]-p0[0])*k/3,p0[1]-gh*.45]],r,.5,.1,1)}
  // colombages et fenêtres du mur long
  for(const t of [.2,.42,.85]){sketch(ctx,[lerp2(B,C,t),lerp2(Bt,Ct,t)],r,1,.3,1)}sketch(ctx,[lerp2(B,Bt,.5),lerp2(C,Ct,.5)],r,.9,.3,1);
  {const q=(t,h)=>{const a=lerp2(B,C,t);return [a[0],a[1]-gh*h]};const w=[q(.25,.6),q(.38,.6),q(.38,.85),q(.25,.85)];poly(ctx,r,w,.9);sketch(ctx,[lerp2(w[0],w[1],.5),lerp2(w[3],w[2],.5)],r,.5,.1,1);sketch(ctx,[lerp2(w[0],w[3],.5),lerp2(w[1],w[2],.5)],r,.5,.1,1)}
  // toit
  const ov=2,E1=[At[0]-ov,At[1]+ov*.5],E2=[apex[0]-ov*.3,apex[1]-ov],R1=[apex2[0]+ov*.3,apex2[1]-ov],R2=[Ct[0]+ov,Ct[1]+ov*.3],Bt2=[Bt[0]+ov*.2,Bt[1]+ov];
  const roof=[E2,R1,R2,Bt2];texFill(ctx,roof);
  ctx.save();ctx.beginPath();roof.forEach((q,k)=>k?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();
  for(let t=.08;t<1;t+=.11){const a=lerp2(Bt2,E2,t),b=lerp2(R2,R1,t);sketch(ctx,[a,b],r,.55,.4,1);
    const n=14;for(let k=0;k<n;k++){const p=lerp2(a,b,(k+.5*(Math.round(t*9)%2))/n);ctx.beginPath();ctx.arc(p[0],p[1]-1,1.2,.2,Math.PI-.2);ctx.lineWidth=.45;ctx.stroke()}}
  ctx.restore();sketch(ctx,[E2,R1],r,1.5,.4,2);sketch(ctx,[R1,R2,Bt2],r,1.3,.4,1);sketch(ctx,[E1,E2,Bt2],r,1.5,.4,2);
  // cheminée
  if(!big){const c0=lerp2(E2,R1,.55),cw=3.4;poly(ctx,r,[[c0[0]-cw,c0[1]+2],[c0[0]+cw,c0[1]+.5],[c0[0]+cw,c0[1]-7],[c0[0]-cw,c0[1]-6]],1.1);sketch(ctx,[[c0[0]-cw-.8,c0[1]-6.3],[c0[0]+cw+.8,c0[1]-7.4]],r,1.3,.2,1);for(let y=-4;y<1;y+=2.2)sketch(ctx,[[c0[0]-cw+.5,c0[1]+y],[c0[0]+cw-.5,c0[1]+y-.4]],r,.45,.1,1)}
  // roue à aubes contre le mur long
  const Rw=big?8.5:10,dl=Math.hypot(D[0],D[1]),u=[D[0]/dl,D[1]/dl],wcen=lerp2(B,C,.66),cx=wcen[0]+2,cy=wcen[1]-Rw*.55+1;
  const P=(a,rr)=>[cx+u[0]*Math.cos(a)*rr*.85,cy+u[1]*Math.cos(a)*rr*.85-Math.sin(a)*rr];
  const rim=(rr)=>{const pts=[];for(let k=0;k<=24;k++)pts.push(P(k/24*6.283,rr));return pts};
  // épaisseur de la roue : jante arrière, tranche sombre hachurée, puis face avant
  const T=[4.2,1.2],Pb=(a,rr)=>{const q=P(a,rr);return [q[0]-T[0],q[1]-T[1]]};
  const rimB=(rr)=>{const pts=[];for(let k=0;k<=24;k++)pts.push(Pb(k/24*6.283,rr));return pts};
  sketch(ctx,rimB(Rw),r,1,.3,1);
  for(let k=0;k<8;k++){const a=k/8*6.283+.2;sketch(ctx,[Pb(a,Rw),Pb(a,Rw+3.2)],r,1,.2,1)}
  ctx.save();ctx.fillStyle="rgba(40,26,16,0.55)";for(let k=0;k<48;k++){const a0=k/48*6.283,a1=(k+1)/48*6.283,q=[P(a0,Rw),P(a1,Rw),Pb(a1,Rw),Pb(a0,Rw)];ctx.beginPath();q.forEach((z,m)=>m?ctx.lineTo(...z):ctx.moveTo(...z));ctx.closePath();ctx.fill()}ctx.restore();
  for(let k=0;k<32;k++){const a=k/32*6.283;sketch(ctx,[P(a,Rw),Pb(a,Rw)],r,.6,.15,1)}
  for(let k=0;k<8;k++){const a=k/8*6.283+.2,q=[P(a,Rw+.2),P(a,Rw+3.2),Pb(a,Rw+3.2),Pb(a,Rw+.2)];ctx.save();ctx.beginPath();q.forEach((z,m)=>m?ctx.lineTo(...z):ctx.moveTo(...z));ctx.closePath();ctx.fillStyle="rgba(40,26,16,0.5)";ctx.fill();ctx.restore();sketch(ctx,[q[1],q[2]],r,.8,.15,1)}
  {const ann=[...rim(Rw),...rim(Rw-2.4).reverse()];texFill(ctx,ann)}
  sketch(ctx,rim(Rw),r,1.4,.35,1);sketch(ctx,rim(Rw-2.4),r,.9,.35,1);texFill(ctx,rim(2.2));sketch(ctx,rim(2),r,1,.2,1);
  for(let k=0;k<8;k++){const a=k/8*6.283+.2;sketch(ctx,[P(a,2),P(a,Rw-2.4)],r,.9,.2,1);sketch(ctx,[P(a,Rw),P(a,Rw+3.2)],r,1.4,.2,1)}
  for(let k=0;k<5;k++){ctx.beginPath();ctx.arc(cx-Rw*.6+k*2.6,cy+Rw*.95+(r()-.5)*1.5,.7,0,7);ctx.fillStyle=C.ink;ctx.fill()}
}}});
function horse(ctx,r,x0){
  const J=a=>(r()-.5)*a;
  // jambes (derrière le corps)
  for(const [lx,back] of [[x0+7,0],[x0+10,0],[x0+20,1],[x0+23,1]]){const pts=back?[[lx,-13],[lx+1.6,-7.5],[lx-.4,-3.5],[lx,0]]:[[lx,-13],[lx-.6,-7],[lx+.4,-3],[lx,0]];sketch(ctx,spline(pts,false,3),r,1.5,.25,1);sketch(ctx,[[lx-1,0.2],[lx+1.6,0.2]],r,1.1,.1,1)}
  // queue
  for(let k=0;k<3;k++)sketch(ctx,spline([[x0+25,-19],[x0+28.5+k*.6,-15],[x0+28+k*.8,-8.5-k]],false,4),r,.8,.4,1);
  // corps
  const body=spline([[x0+4,-17],[x0+7,-21],[x0+20,-21.5],[x0+25,-18.5],[x0+25.5,-14],[x0+21,-12],[x0+8,-12],[x0+4.5,-14]],true,5);texFill(ctx,body);
  ctx.save();ctx.beginPath();body.forEach((q,k)=>k?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();for(let x=x0+5;x<x0+26;x+=1.7)sketch(ctx,[[x,-14.8],[x+.5,-11.5]],r,.5,.15,1);ctx.restore();
  sketch(ctx,body,r,1.3,.35,1);
  // encolure et tête
  const neck=spline([[x0+7.5,-20.5],[x0+3,-28.5],[x0-.5,-31],[x0-2.2,-27.5],[x0+2.5,-19.5],[x0+4.6,-15]],false,4);texFill(ctx,[...neck]);sketch(ctx,neck,r,1.25,.3,1);
  const head=spline([[x0-.5,-31],[x0-4,-31.6],[x0-9.4,-25.8],[x0-8.8,-23.6],[x0-6,-24.2],[x0-2.2,-27.5]],true,4);texFill(ctx,head);sketch(ctx,head,r,1.2,.3,1);
  sketch(ctx,[[x0-1.4,-31.2],[x0-.6,-34]],r,1,.1,1);sketch(ctx,[[x0-.2,-31],[x0+.8,-33.6]],r,1,.1,1);
  ctx.beginPath();ctx.arc(x0-3.6,-28.6,.75,0,7);ctx.fillStyle=C.ink;ctx.fill();
  for(let k=0;k<5;k++){const t=k/5,a=[x0+.4+t*6.5,-30.6+t*9.6];sketch(ctx,[a,[a[0]+1.8,a[1]+1.2]],r,.7,.2,1)}
  sketch(ctx,[[x0-8.6,-24.4],[x0-5,-25.6],[x0+1,-22]],r,.55,.2,1);
}
function rider(ctx,r,x0,v){
  horse(ctx,r,x0);ctx.save();ctx.translate(x0+12,-21.5);ctx.scale(1.22,1.22);ctx.translate(-(x0+12),18.3);
  // longues jambes du cheval déjà dessinées ; tapis de selle
  poly(ctx,r,[[x0+7,-17.5],[x0+16,-17.8],[x0+15,-11.5],[x0+8,-11.5]],.9);for(let k=0;k<3;k++)sketch(ctx,[[x0+9+k*2.2,-17],[x0+9.3+k*2.2,-12]],r,.45,.1,1);
  // jambe du cavalier
  sketch(ctx,[[x0+11,-19],[x0+12.5,-13],[x0+11,-10.5],[x0+13.5,-10]],r,1.3,.25,1);
  // torse et tête
  const t=poly(ctx,r,[[x0+8.6,-19],[x0+14,-19],[x0+13.4,-27.5],[x0+9.6,-27.5]],1.2);for(let k=0;k<3;k++)sketch(ctx,[[x0+12+k*.6,-26.5],[x0+12.4+k*.6,-19.5]],r,.45,.1,1);
  const hx=x0+11.5,hy=-30.6;poly(ctx,r,[[hx-2.4,hy+2.4],[hx-2.6,hy-1.6],[hx,hy-3.4],[hx+2.6,hy-1.6],[hx+2.4,hy+2.4]],1.1);sketch(ctx,[[hx-2.4,hy-.2],[hx+.6,hy-.2]],r,.7,.1,1);
  if(v===0){// lance et flamme, écu
    sketch(ctx,[[x0+17,-20],[x0-4,-46]],r,1.2,.3,1);poly(ctx,r,[[x0-2.6,-44.2],[x0+5.5,-45.5],[x0+1.5,-42.8],[x0+5.2,-41],[x0-1.2,-41.4]],.8);
    poly(ctx,r,[[x0+5.5,-25],[x0+10.5,-25.5],[x0+10.3,-20],[x0+8,-16.8],[x0+5.6,-20]],1.1);sketch(ctx,[[x0+8,-24.8],[x0+8,-18]],r,.6,.1,1);sketch(ctx,[[x0+5.8,-22.3],[x0+10.3,-22.5]],r,.6,.1,1);
    sketch(ctx,[[x0+13,-26],[x0+15.5,-22]],r,1,.2,1)}
  else{// épée levée et bouclier rond
    sketch(ctx,[[x0+13.5,-26.5],[x0+16.5,-31]],r,1,.2,1);sketch(ctx,[[x0+16,-30.5],[x0+19,-41]],r,1.1,.2,1);sketch(ctx,[[x0+14.6,-31.6],[x0+18.2,-30.4]],r,1,.1,1);
    const S=spline([[x0+5,-23],[x0+7.6,-26],[x0+10.4,-23],[x0+7.6,-19.6]],true,4);texFill(ctx,S);sketch(ctx,S,r,1.1,.3,1);ctx.beginPath();ctx.arc(x0+7.7,-23,.8,0,7);ctx.fillStyle=C.ink;ctx.fill()}
  ctx.restore();sketch(ctx,[[x0-10,.8],[x0+31,.6]],r,.7,.4,1);
}
