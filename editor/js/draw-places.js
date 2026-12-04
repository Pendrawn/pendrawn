/* Pendrawn editor — Hand-drawn places and decor (menhir, dolmen, etc.). */
/* ---------- lieux dessinés à la main (menhir, dolmen) ---------- */
// fill a shape with the parchment itself (so it hides what lies under it), through a pattern: much cheaper than clipping and copying the whole sheet
const PARCH_PAT=new WeakMap();
function texFill(ctx,pts){ctx.save();ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();
  if((ctx.canvas===map||ctx.canvas===EXP.cv)&&parchment){let pp=PARCH_PAT.get(ctx);if(!pp||pp.src!==parchment){pp={src:parchment,pat:ctx.createPattern(parchment,"no-repeat")};PARCH_PAT.set(ctx,pp)}
    const sheet=ctx.canvas===map?new DOMMatrix():new DOMMatrix([EXP.s,0,0,EXP.s,EXP.ox,EXP.oy]);pp.pat.setTransform(ctx.getTransform().invertSelf().multiply(sheet));ctx.fillStyle=pp.pat}
  else ctx.fillStyle=C.parch;
  ctx.fill();ctx.restore()}
function rough(cx,cy,pts,r,j){return pts.map(([x,y])=>[cx+x+(r()-.5)*j,cy+y+(r()-.5)*j])}
function grass(ctx,r,x0,x1){sketch(ctx,[[x0-3,.8],[x1+3,.3]],r,.8,.5,1);for(let k=0;k<5;k++){const gx=x0-2+r()*(x1-x0+4);sketch(ctx,[[gx,.6],[gx+(r()-.5)*2.5,-2.5-r()*2.5]],r,.6,.2,1)}}
function drawMenhirStone(ctx,r,cx,h,w,lean){
  const J=(a)=>(r()-.5)*a;
  const P=[[-.5,0],[-.56,-.28],[-.52,-.58],[-.46,-.84],[-.36,-.99],[-.12,-1],[.12,-.96],[.32,-.88],[.45,-.66],[.5,-.38],[.53,-.14],[.5,0]];
  const out=P.map(([u,v],k)=>[cx+u*w+lean*(-v)+(k&&k<P.length-1?J(2.2):0),v*h+(k&&k<P.length-1?J(1.6):0)]);
  const S=spline(out,false,2),sil=[...S,[cx-w/2,0]];
  const ridge=spline([[out[6][0],out[6][1]+1],[cx+w*.08+lean*.6+J(1.5),-h*.62],[cx+w*.03+lean*.3+J(1.5),-h*.3],[cx+w*.12+J(1),0]],false,4);
  texFill(ctx,sil);
  // facette droite dans l'ombre
  ctx.save();ctx.beginPath();sil.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();
  ctx.beginPath();ridge.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.lineTo(cx+w,0);ctx.lineTo(cx+w,-h-4);ctx.closePath();ctx.clip();
  for(let y=-h-2;y<4;y+=1.7+r()*.6){sketch(ctx,[[cx-w*.1,y],[cx+w*.7,y-w*.35+J(.8)]],r,.6,.35,1)}
  // modelé léger sur la face éclairée, côté gauche
  ctx.restore();ctx.save();ctx.beginPath();sil.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();
  for(let y=-h*.85;y<-2;y+=3+r()*2){if(r()<.35)continue;const x0=cx-w/2-1+(r()*1.5);sketch(ctx,[[x0,y],[x0+2+r()*2.5,y-1.2+J(.6)]],r,.55,.25,1)}
  ctx.restore();
  // contour, arête, fissures
  sketch(ctx,S,r,1.5,.55,2);sketch(ctx,ridge,r,1.05,.6,1);
  // facettes de la face éclairée
  sketch(ctx,spline([[out[3][0]+1,out[3][1]+1],[cx-w*.18+J(1.5),-h*.62],[cx-w*.28+J(1.5),-h*.4]],false,3),r,.7,.5,1);
  sketch(ctx,spline([[cx-w*.5+1,-h*.2+J(2)],[cx-w*.25+J(1.5),-h*.15],[cx-w*.08,-h*.22+J(2)]],false,3),r,.6,.5,1);
  for(let k=0;k<3;k++){const y=-h*(.2+.6*r()),x=cx+J(w*.5),pts=[[x,y]];for(let m=0;m<3;m++){const q=pts[pts.length-1];pts.push([q[0]+J(3),q[1]+1.5+r()*2])}sketch(ctx,pts,r,.6,.25,1)}
  for(let k=0;k<4;k++){const y=-h*(.1+.8*r()),x=cx+J(w*.6);ctx.globalAlpha=.5;ctx.fillStyle=C.ink;ctx.fillRect(x,y,.9,.9);ctx.globalAlpha=1}
}
function grassMound(ctx,r,x0,x1){const m=spline([[x0-4,1],[x0-1,-1.5],[(x0+x1)/2,-2.2],[x1+1,-1.5],[x1+4,1]],false,6);sketch(ctx,m,r,.8,.4,1);
  for(let k=0;k<9;k++){const gx=x0-3+r()*(x1-x0+6),gy=-.5-r()*1.5;sketch(ctx,[[gx,gy],[gx+(r()-.5)*2.5,gy-2-r()*3]],r,.55,.2,1)}}
const PROC={
  menhir:{n:4,box:[34,54],draw(ctx,r,i){
    const h=[44,36,50,40][i],w=[24,24,21,22][i];drawMenhirStone(ctx,r,0,h,w,[1.5,-1,2,-2][i]);grassMound(ctx,r,-w/2-1,w/2+1)}},
  dolmen:{n:3,box:[68,48],draw(ctx,r,i){
    const J=a=>(r()-.5)*a,W2=[26,30,22][i],ht=[17,14,19][i],tilt=[-2.5,2.5,-1][i];
    const legs=i===2?[-.55,.55]:[-.62,.04,.6];
    // ombre de la chambre, entre les piliers
    {const x0=legs[0]*W2,x1=legs[legs.length-1]*W2;ctx.save();ctx.beginPath();ctx.rect(x0,-ht,x1-x0,ht);ctx.clip();for(let x=x0;x<x1;x+=1.8)sketch(ctx,[[x,-ht],[x+J(1),0]],r,.6,.3,1);ctx.restore()}
    // piliers : petites pierres dressées, même facture que les menhirs
    legs.forEach((t,k)=>drawMenhirStone(ctx,r,t*W2,ht+5,10+r()*3,J(1.5)));
    // table de couverture
    const tw=W2*1.22,tt=10+r()*3,y0=-ht-1,P=[[-1,.1],[-.96,-.55],[-.7,-.95],[-.3,-1.05],[.15,-1],[.55,-1.02],[.9,-.8],[1,-.3],[.97,.15],[.6,.25],[.1,.2],[-.45,.25]];
    const pts=P.map(([u,v],k)=>[u*tw+J(2),y0+v*tt-u*tilt+J(1.3)]),S=spline([...pts,pts[0]],false,2);
    texFill(ctx,S);
    const div=spline([[pts[1][0]+1,pts[1][1]+tt*.45],[-tw*.3+J(2),y0-tt*.42-(-.3)*tilt],[tw*.3+J(2),y0-tt*.4-(.3)*tilt],[pts[8][0]-1,pts[8][1]-tt*.35]],false,3);
    ctx.save();ctx.beginPath();S.forEach((q,k)=>k?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();
    ctx.beginPath();div.forEach((q,k)=>k?ctx.lineTo(...q):ctx.moveTo(...q));ctx.lineTo(tw+4,y0+tt);ctx.lineTo(-tw-4,y0+tt);ctx.closePath();ctx.clip();
    for(let x=-tw-tt;x<tw+2;x+=1.8+r()*.6)sketch(ctx,[[x,y0+tt],[x+tt*.8,y0-tt*.6+J(.8)]],r,.6,.35,1);ctx.restore();
    sketch(ctx,S,r,1.5,.55,2);sketch(ctx,div,r,1,.6,1);
    sketch(ctx,spline([[-tw*.6,y0-tt*.75+J(1)],[-tw*.35,y0-tt*.62],[-tw*.12,y0-tt*.7+J(1)]],false,3),r,.6,.4,1);
    for(let k=0;k<2;k++){const x=J(tw*1.2),y=y0-tt*.2,pts2=[[x,y]];for(let m=0;m<2;m++){const q=pts2[pts2.length-1];pts2.push([q[0]+J(3),q[1]+1.6+r()*1.5])}sketch(ctx,pts2,r,.55,.25,1)}
    for(let k=0;k<5;k++){ctx.globalAlpha=.5;ctx.fillStyle=C.ink;ctx.fillRect(J(tw*1.6),y0-tt*(.3+.5*r()),.9,.9);ctx.globalAlpha=1}
    grassMound(ctx,r,-W2-3,W2+3)}}
};
/* ---------- décor dessiné à la main ---------- */
function blob(ctx,r,pts,lw=1.3,fill=true){const S=spline(pts,true,5);if(fill)texFill(ctx,S);sketch(ctx,S,r,lw,.45,1);return S}
function figure(ctx,r,x,v){
  const J=a=>(r()-.5)*a,hy=-21;
  if(v===1){blob(ctx,r,[[x-5,0],[x-4,-9],[x-3,-16],[x,-18],[x+3,-16],[x+4,-9],[x+5,0]]);for(let k=0;k<4;k++)sketch(ctx,[[x+1.5+k*.8,-14+k*3],[x+2.2+k*.8,0]],r,.5,.2,1);
    blob(ctx,r,[[x-2.8,hy+1],[x-2.6,hy-2.2],[x,hy-4.6],[x+2.6,hy-2.2],[x+2.8,hy+1]],1.1);ctx.fillStyle=C.ink;ctx.fillRect(x-1.2,hy-1.4,.9,.9);
    sketch(ctx,[[x+6,-24],[x+5.4,1]],r,1.2,.3,1);blob(ctx,r,[[x+6.5,-19],[x+8,-18],[x+8,-16],[x+6.5,-15.5]],.8);sketch(ctx,[[x+3.5,-14],[x+5.8,-15]],r,.9,.2,1);return}
  // tête et corps
  blob(ctx,r,[[x-2.4,hy],[x,hy-2.6],[x+2.4,hy],[x,hy+2.4]],1.1);
  if(v===2){sketch(ctx,[[x-2.8,hy-1],[x+2.8,hy-1.3]],r,1.2,.2,1);sketch(ctx,[[x-2.6,hy-1],[x-2.4,hy-3.2],[x+2.4,hy-3.4],[x+2.6,hy-1.2]],r,1,.2,1)}
  else sketch(ctx,[[x-3,hy-1.2],[x,hy-3.6],[x+3.2,hy-1]],r,1,.3,1);
  const body=blob(ctx,r,[[x-3,-17.5],[x+3,-17.5],[x+4.6,-7],[x,-6.4],[x-4.6,-7]]);
  for(let k=0;k<3;k++)sketch(ctx,[[x+1.5+k,-16+k*.5],[x+2.3+k*.7,-7.5]],r,.5,.2,1);
  sketch(ctx,[[x-1.6,-7],[x-2.2,0],[x-3.8,.3]],r,1.1,.3,1);sketch(ctx,[[x+1.6,-7],[x+2,0],[x+3.6,.3]],r,1.1,.3,1);
  if(v===0){sketch(ctx,[[x+2.8,-16],[x+6,-12]],r,1,.2,1);sketch(ctx,[[x+7.5,-26],[x+5.5,.5]],r,1.1,.3,1);for(const dx of [-1.2,0,1.2])sketch(ctx,[[x+7.5+dx,-26],[x+7.7+dx,-30]],r,.8,.2,1);sketch(ctx,[[x+6.2,-26],[x+8.8,-26]],r,.8,.1,1)}
  if(v===2){blob(ctx,r,[[x-7.5,-16],[x-3,-16.5],[x-3.2,-11],[x-5.3,-7.5],[x-7.6,-10.5]],1.1);sketch(ctx,[[x-5.3,-15.5],[x-5.3,-9]],r,.6,.1,1);
    sketch(ctx,[[x+2.8,-16],[x+5.5,-13]],r,1,.2,1);sketch(ctx,[[x+5,-34],[x+6.2,0]],r,1.2,.2,1);blob(ctx,r,[[x+4.4,-34],[x+5,-38],[x+5.6,-34]],.7)}
}
function beast(ctx,r,x0,horse){
  const b=blob(ctx,r,[[x0-1,-10],[x0+3,-17],[x0+18,-17.5],[x0+24,-15],[x0+25,-9.5],[x0+20,-6.5],[x0+4,-6.5]]);
  for(let k=0;k<6;k++)sketch(ctx,[[x0+5+k*3,-9],[x0+6+k*3,-6.8]],r,.55,.2,1);
  for(const lx of [x0+3,x0+7,x0+18,x0+22])sketch(ctx,[[lx,-7.5],[lx+(r()-.5)*1.5,-3.5],[lx-.5,0]],r,1.2,.3,1);
  const hx=x0-7;blob(ctx,r,[[x0+1,-14],[hx+2,-17],[hx-1,-14.5],[hx,-11.5],[x0+1,-10.5]],1.1);ctx.fillStyle=C.ink;ctx.fillRect(hx+1.8,-15.6,.9,.9);
  if(horse){for(let k=0;k<4;k++)sketch(ctx,[[x0+k*1.6-1,-16-k*.2],[x0+k*1.6-2,-13.8]],r,.7,.2,1);sketch(ctx,[[x0+25,-14],[x0+28,-10],[x0+27,-6]],r,1.1,.5,1)}
  else{sketch(ctx,spline([[hx+1.5,-16.8],[hx-1,-20],[hx+2.5,-21.5]],false,4),r,1,.2,1);sketch(ctx,spline([[hx+3.5,-16.8],[hx+5,-20.5],[hx+7.5,-20]],false,4),r,1,.2,1);sketch(ctx,spline([[x0+25,-14],[x0+27,-10],[x0+26.5,-5]],false,4),r,.9,.4,1)}
}
function fish(ctx,r,cx,cy,L,ang){
  ctx.save();ctx.translate(cx,cy);ctx.rotate(ang*Math.PI/180);const h=L*.2;
  const S=blob(ctx,r,[[-L/2,0],[-L*.32,-h],[L*.05,-h*1.05],[L*.32,-h*.55],[L*.38,0],[L*.32,h*.55],[L*.05,h],[-L*.32,h*.9]],1.2);
  blob(ctx,r,[[L*.35,0],[L*.56,-h*1.1],[L*.5,0],[L*.56,h*1.1]],1);
  blob(ctx,r,[[-L*.05,-h*1],[L*.08,-h*1.6],[L*.2,-h*.8]],.8);
  ctx.save();ctx.beginPath();S.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();
  for(let x=-L*.2;x<L*.34;x+=L*.09)for(let y=-h*.7;y<h*.8;y+=h*.55){ctx.beginPath();ctx.arc(x+((y/h*.55)|0)%2*L*.045,y,L*.04,-1.2,1.2);ctx.lineWidth=.5;ctx.stroke()}
  for(let x=-L*.3;x<L*.35;x+=1.6)sketch(ctx,[[x,h*.35],[x+.6,h*1.1]],r,.45,.15,1);ctx.restore();
  sketch(ctx,spline([[-L*.24,-h*.75],[-L*.2,0],[-L*.25,h*.7]],false,4),r,.8,.2,1);
  ctx.beginPath();ctx.arc(-L*.36,-h*.25,1,0,7);ctx.fillStyle=C.ink;ctx.fill();ctx.restore();
}
function ripples(ctx,r,cx,w){for(let k=0;k<3;k++){const y=-1+k*2.6,ww=w*(1-k*.22);sketch(ctx,spline([[cx-ww/2,y],[cx-ww/4,y-1.2],[cx,y],[cx+ww/4,y+1.2],[cx+ww/2,y]],false,4),r,.8,.4,1)}}
Object.assign(PROC,{
  personnage:{n:3,box:[22,40],draw(ctx,r,i){figure(ctx,r,0,i);sketch(ctx,[[-6,.6],[8,.4]],r,.7,.4,1)}},
  charrue:{n:2,box:[104,34],draw(ctx,r,i){const x0=-44;
    for(let k=0;k<3;k++)sketch(ctx,[[x0+48,1+k*2.4],[x0+92-k*4,1+k*2.4+(r()-.5)]],r,.7,.6,1);
    beast(ctx,r,x0,i===1);
    sketch(ctx,[[x0+23,-12],[x0+37,-6.5]],r,1.1,.3,1);sketch(ctx,[[x0+35,-7.5],[x0+47,-2]],r,1.6,.3,1);blob(ctx,r,[[x0+44,-2.5],[x0+51,.6],[x0+43,.5]],.9);
    sketch(ctx,[[x0+46,-3],[x0+54,-16]],r,1.1,.2,1);sketch(ctx,[[x0+48,-3],[x0+57,-14.5]],r,1.1,.2,1);
    figure(ctx,r,x0+64,0===1?0:3)}},
  poisson:{n:3,box:[40,36],draw(ctx,r,i){
    if(i===0){fish(ctx,r,0,-14,26,-28);ripples(ctx,r,-2,24);for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(10+k*2.5,-6-k*3.2,.8,0,7);ctx.fillStyle=C.ink;ctx.fill()}}
    else if(i===1){fish(ctx,r,-4,-14,22,8);fish(ctx,r,6,-4,18,-6);sketch(ctx,spline([[-16,-21],[-12,-23],[-8,-21]],false,3),r,.6,.3,1)}
    else{fish(ctx,r,0,-16,32,-62);ripples(ctx,r,-4,28)}}},
  monstre:{n:2,box:[96,40],draw(ctx,r,i){
    const humps=i===0?3:2,x1=-26;ripples(ctx,r,-38,14);
    for(let k=0;k<humps;k++){const cx=x1+k*22,R=8+r()*2,pts=[];for(let a=0;a<=10;a++){const t=Math.PI*a/10;pts.push([cx-Math.cos(t)*R,-Math.sin(t)*R*1.15])}
      const top=pts,low=pts.slice().reverse().map(([x,y])=>[x,y*0.55+.5]);texFill(ctx,[...top,...low]);sketch(ctx,top,r,1.4,.4,2);sketch(ctx,low,r,.9,.4,1);
      for(let a=2;a<9;a+=2){const t=Math.PI*a/10,x=cx-Math.cos(t)*R,y=-Math.sin(t)*R*1.15;sketch(ctx,[[x-1.4,y+.4],[x-Math.cos(t)*3.5,y-3.8],[x+1.4,y+.2]],r,.9,.2,1)}
      for(let a=2;a<9;a++){const t=Math.PI*a/10;ctx.beginPath();ctx.arc(cx-Math.cos(t)*R*.72,-Math.sin(t)*R*.75,1.1,0,Math.PI);ctx.lineWidth=.5;ctx.stroke()}
      ripples(ctx,r,cx,R*2.6)}
    // tête qui sort de l'eau
    const nx=-40;const neck=spline([[nx+3,0],[nx+1,-10],[nx-3,-20],[nx-6,-26]],false,5);sketch(ctx,neck,r,1.4,.4,1);sketch(ctx,neck.map(([x,y])=>[x+5,y+1.5]),r,1.2,.4,1);
    const head=blob(ctx,r,[[nx-3,-24],[nx-6,-29.5],[nx-13,-30],[nx-19,-27.5],[nx-12,-25.5],[nx-18,-22],[nx-9,-21.5],[nx-1,-21]],1.3);
    ctx.beginPath();ctx.arc(nx-9,-27.2,1.1,0,7);ctx.fillStyle=C.ink;ctx.fill();sketch(ctx,[[nx-4,-30],[nx-2,-34],[nx-6,-31]],r,.9,.2,1);
    sketch(ctx,spline([[nx-17,-24.5],[nx-22,-24],[nx-24,-26]],false,3),r,.6,.2,1);sketch(ctx,[[nx-22,-24],[nx-24,-22.5]],r,.6,.2,1);
    const tx=x1+humps*22-8;sketch(ctx,spline([[tx,-1],[tx+6,-8],[tx+12,-14],[tx+9,-17]],false,4),r,1.3,.4,1);blob(ctx,r,[[tx+9,-17],[tx+15,-20],[tx+12,-14]],.9);ripples(ctx,r,tx+4,10)}}
});
function poly(ctx,r,pts,lw=1.2,fill=true,j=.35){if(fill)texFill(ctx,pts);sketch(ctx,[...pts,pts[0]],r,lw,j,1)}
function lerp2(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
