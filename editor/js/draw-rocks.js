/* Pendrawn editor — Rocks (perspective and plan), drawn procedurally. */
/* ---------- rochers (perspective et plan), dessinés à la main ---------- */
// un bloc de pierre vu de côté : silhouette arrondie et irrégulière, face droite dans l'ombre (hachures), arête, fissures
function drawBoulder(ctx,r,cx,by,w,h,o={}){
  const J=a=>(r()-.5)*a,n=9,top=[];
  for(let k=0;k<=n;k++){const t=k/n,a=Math.PI*(1-t),rad=1+J(o.rough?.38:.16);
    top.push([cx+Math.cos(a)*w/2*rad,by-Math.max(0,Math.sin(a))*h*rad*(o.peak&&Math.abs(t-.4)<.15?1.25:1)])}
  top[0]=[cx-w/2,by];top[n]=[cx+w/2,by];
  const S=spline(top,false,3),sil=[...S,[cx-w/2,by]];
  texFill(ctx,sil);
  const rx=cx+w*(.12+J(.1)),ridge=spline([[cx+w*.02+J(3),by-h*.95],[rx+J(2),by-h*.55],[rx+w*.06+J(2),by]],false,4);
  ctx.save();ctx.beginPath();sil.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();
  ctx.beginPath();ridge.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.lineTo(cx+w,by);ctx.lineTo(cx+w,by-h*1.5);ctx.closePath();ctx.clip();
  for(let y=by-h*1.4;y<by+4;y+=1.6+r()*.6)sketch(ctx,[[cx-w*.1,y],[cx+w*.7,y-w*.3+J(.8)]],r,.6,.35,1);
  ctx.restore();
  sketch(ctx,S,r,w>14?1.15:.85,.55,2);sketch(ctx,ridge,r,.85,.6,1);
  // sol : trait de base et ombre portée à droite
  if(!o.noGround){sketch(ctx,[[cx-w/2-2,by+.4],[cx+w/2+w*.25,by+.6]],r,.6,.3,1);for(let k=0;k<3;k++){const y=by+1.4+k*1.3;sketch(ctx,[[cx+w*.25+k*2,y],[cx+w*.55+w*.12*(2-k),y+J(.4)]],r,.5,.2,1)}}
  // facettes et fissures sur la face éclairée
  if(w>14){sketch(ctx,spline([[cx-w*.42,by-h*.35+J(2)],[cx-w*.2+J(2),by-h*.55],[cx-w*.02,by-h*.45+J(2)]],false,3),r,.6,.45,1);
    for(let k=0;k<2;k++){const x=cx-w*.3+r()*w*.4,y=by-h*(.25+.4*r()),p=[[x,y]];for(let m=0;m<2;m++){const q=p[p.length-1];p.push([q[0]+J(3),q[1]+1.5+r()*2])}sketch(ctx,p,r,.55,.25,1)}}
  for(let k=0;k<Math.round(w/8);k++){ctx.globalAlpha=.5;ctx.fillStyle=C.ink;ctx.fillRect(cx+J(w*.7),by-h*(.15+.6*r()),.9,.9);ctx.globalAlpha=1}
}
// le même bloc vu de dessus : contour anguleux, ombre portée, hachures sur le flanc sud-est
function drawSlab(ctx,r,cx,cy,rw,rh,o={}){
  const J=a=>(r()-.5)*a,n=o.n||7,rot=r()*6.283,pts=[];
  for(let k=0;k<n;k++){const a=rot+k/n*6.283+J(.5),f=.8+r()*.35;pts.push([cx+Math.cos(a)*rw*f,cy+Math.sin(a)*rh*f])}
  const sh=pts.map(([x,y])=>[x+rw*.22+1.5,y+rh*.28+1.5]);
  ctx.save();ctx.globalAlpha=.22;ctx.fillStyle=C.ink;ctx.beginPath();sh.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.fill();ctx.restore();
  const S=[...pts,pts[0]];texFill(ctx,S);
  ctx.save();ctx.beginPath();S.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.clip();
  const d=rw*.2,L=rw*3+rh*3;ctx.beginPath();ctx.moveTo(cx+d-L,cy+L);ctx.lineTo(cx+d+L,cy-L);ctx.lineTo(cx+d+L,cy+L);ctx.closePath();ctx.clip();
  for(let t=-rw*2;t<rw*2;t+=1.7+r()*.5)sketch(ctx,[[cx+t,cy-rh*1.6],[cx+t-rh*1.2,cy+rh*1.6]],r,.55,.3,1);
  ctx.restore();
  sketch(ctx,S,r,rw>6?1.05:.8,.4,rw>6?2:1);
  if(rw>9){const a=rot+J(1);sketch(ctx,[[cx+Math.cos(a)*rw*.7,cy+Math.sin(a)*rh*.7],[cx+J(3),cy+J(3)],[cx-Math.cos(a+.6)*rw*.5,cy-Math.sin(a+.6)*rh*.5]],r,.6,.4,1)}
}
// mousse : petites boucles et points sur le haut d'un bloc
function mossTop(ctx,r,cx,cy,w,h,n){ctx.save();ctx.fillStyle=C.ink;
  for(let k=0;k<n*4;k++){const x=cx+(r()-.5)*w,y=cy+(r()-.5)*h*(1-Math.abs((x-cx)/w));ctx.globalAlpha=.35+r()*.35;ctx.fillRect(x,y,.75,.75)}
  ctx.globalAlpha=1;for(let k=0;k<Math.round(n/3);k++){const x=cx+(r()-.5)*w*.9,y=cy+(r()-.5)*h*.6;sketch(ctx,[[x-1,y+.6],[x,y-1.2],[x+1,y+.6]],r,.5,.15,1)}ctx.restore()}
// fente dans un bloc, avec une pousse qui en sort
function cleft(ctx,r,cx,by,h){const J=a=>(r()-.5)*a,p=[[cx+J(2),by-h*.98]];for(let k=1;k<=4;k++)p.push([cx+J(3),by-h*(.98-k*.245)]);
  ctx.save();ctx.fillStyle=C.ink;ctx.globalAlpha=.75;ctx.beginPath();p.forEach(([x,y],k)=>k?ctx.lineTo(x+.9,y):ctx.moveTo(x+1.6,y));p.slice().reverse().forEach(([x,y])=>ctx.lineTo(x-.9,y));ctx.closePath();ctx.fill();ctx.restore();
  sketch(ctx,p,r,.7,.3,1);const t=p[0];
  // petit arbuste qui pousse dans la fente : tige et houppier festonné
  sketch(ctx,[[t[0],t[1]],[t[0]-.5+J(1),t[1]-4],[t[0]+.5,t[1]-7]],r,.75,.2,1);
  const hx=t[0]+.5,hy=t[1]-10,cr=[];for(let k=0;k<9;k++){const a=k/9*6.283,f=k%2?.8:1.05;cr.push([hx+Math.cos(a)*5*f+J(.8),hy+Math.sin(a)*3.8*f+J(.8)])}
  blob(ctx,r,cr,.8,true);for(let k=0;k<4;k++){const y=hy+.5+k*1.1;sketch(ctx,[[hx+.5,y],[hx+3.5,y-.4]],r,.45,.15,1)}}
function grassTufts(ctx,r,x0,x1,by){for(let k=0;k<6;k++){const gx=x0+r()*(x1-x0),gy=by-.3;sketch(ctx,[[gx,gy],[gx+(r()-.5)*2.5,gy-1.5-r()*2.5]],r,.55,.2,1)}}
Object.assign(PROC,{
  rocher:{n:9,box:[60,50],draw(ctx,r,i){const J=a=>(r()-.5)*a;
    if(i===0){drawBoulder(ctx,r,0,0,30,20);grassTufts(ctx,r,-18,18,0)}
    else if(i===1){drawBoulder(ctx,r,0,0,42,13);grassTufts(ctx,r,-24,24,0)}
    else if(i===2){drawBoulder(ctx,r,-6,0,28,20);drawBoulder(ctx,r,15,1,14,9);grassTufts(ctx,r,-22,24,0)}
    else if(i===3){drawBoulder(ctx,r,7,-4,22,17);drawBoulder(ctx,r,-9,0,25,16);drawBoulder(ctx,r,14,1,12,8);grassTufts(ctx,r,-24,22,0)}
    else if(i===4){drawBoulder(ctx,r,4,-2,26,30,{rough:true,peak:true});drawBoulder(ctx,r,-10,0,24,22,{rough:true});drawBoulder(ctx,r,15,1,13,9,{rough:true});grassTufts(ctx,r,-24,24,0)}
    else if(i===6){drawBoulder(ctx,r,-11,0,26,18);drawBoulder(ctx,r,12,0,24,16);drawBoulder(ctx,r,0,-14,24,15,{noGround:true});drawBoulder(ctx,r,21,1,10,7,{noGround:true});grassTufts(ctx,r,-26,28,0)}
    else if(i===7){drawBoulder(ctx,r,0,0,34,22);mossTop(ctx,r,-3,-17,26,7,18);mossTop(ctx,r,-13,-8,7,8,5);grassTufts(ctx,r,-22,22,0);grassTufts(ctx,r,-20,20,0)}
    else if(i===8){drawBoulder(ctx,r,0,0,36,24);cleft(ctx,r,-1,0,24);grassTufts(ctx,r,-22,22,0)}
    else{const st=[];for(let k=0;k<7;k++){const w=5+r()*7;st.push([-22+k*7.3+J(3),-7+r()*9,w])}st.sort((a,b)=>a[1]-b[1]).forEach(([x,y,w])=>drawBoulder(ctx,r,x,y,w,w*(.5+r()*.25),{rough:true,noGround:true}));grassTufts(ctx,r,-24,24,2)}}},
  rocher_plan:{n:8,box:[50,42],draw(ctx,r,i){const J=a=>(r()-.5)*a;
    if(i===0)drawSlab(ctx,r,0,-18,13,11);
    else if(i===1)drawSlab(ctx,r,0,-18,20,9,{n:8});
    else if(i===2){drawSlab(ctx,r,-6,-20,12,10);drawSlab(ctx,r,11,-12,7,6,{n:6})}
    else if(i===3){drawSlab(ctx,r,-8,-24,10,9);drawSlab(ctx,r,7,-26,8,7,{n:6});drawSlab(ctx,r,-2,-11,11,8);drawSlab(ctx,r,13,-12,5,5,{n:5})}
    else if(i===5){drawSlab(ctx,r,-8,-14,11,10,{n:11});drawSlab(ctx,r,9,-15,10,9,{n:11});drawSlab(ctx,r,0,-25,11,9,{n:11});drawSlab(ctx,r,15,-27,5,5,{n:9})}
    else if(i===6){drawSlab(ctx,r,0,-18,15,12,{n:8});ctx.strokeStyle=C.ink;mossTop(ctx,r,-5,-22,16,10,18)}
    else if(i===7){for(let k=0;k<6;k++){const t=k/5;drawSlab(ctx,r,-20+t*40,-8-t*20+(r()-.5)*4,9-t*4.5,4.5-t*1.8,{n:6})}}
    else{for(let k=0;k<12;k++){const a=r()*6.283,d=4+r()*18;drawSlab(ctx,r,Math.cos(a)*d,-19+Math.sin(a)*d*.8,3+r()*3.5,2.5+r()*2.8,{n:5})}}}}
});
