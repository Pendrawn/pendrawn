/* Pendrawn editor — Random estate generator (names, layout). */
/* ---------- générateur ---------- */
const de=n=>(/^[aeiouyhâéèêîô]/i.test(n)?"d’":"de ")+n;
// name packs come from data/names.json; "{n}" / "{de n}" templates become functions
const NAME_PACKS=(()=>{const tpl=s=>typeof s==="string"&&s.includes("{")?(n=>s.split("{de n}").join(de(n)).split("{n}").join(n)):s,out={};
  for(const [k,p] of Object.entries(PD_TEXTS.names||{})){if(k.startsWith("_"))continue;out[k]={};for(const [f,v] of Object.entries(p))out[k][f]=tpl(v)}return out})();
const PACK_IDS=Object.keys(NAME_PACKS);
// Index of a symbol of category c: among the first n by default, or among those of the chosen symbol set
// (gen.jeu) when that set has any in this category. One draw from r either way, so "all sets" keeps old maps.
// Symbols of the sets Pendrawn started with come first in each category; by default the generator draws
// only among those, so later additions (Donia, Hogenburg…) neither mix styles nor change existing maps.
const BASE_SETS=new Set(["vischer","blaeu","braun","gomboust","lisle","pendrawn"]);
const baseN=c=>(manifest[c]||[]).filter(e=>!e.set||BASE_SETS.has(e.set)).length||(manifest[c]||[]).length||1;
function pickI(r,c,n){const J=gen.jeu;if(J){const L=[];(manifest[c]||[]).forEach((e,i)=>{if(e.set===J)L.push(i)});if(L.length)return L[Math.floor(r()*L.length)]}return Math.floor(r()*n)}
const PK=()=>NAME_PACKS[gen.names]||NAME_PACKS[PACK_IDS[0]];
function settleLabels(d,pend,riverLine){
  const placed=[];const ink=d.syms.filter(s=>LAYER(s.c)===1).map(spriteBox);
  const ov=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
  for(const {o,sym} of pend){
    mctx.font=labelFont(o);const w=mctx.measureText(o.t).width,h=o.size,ar=(o.a||0)*Math.PI/180;
    const bw=Math.abs(Math.cos(ar))*w+Math.abs(Math.sin(ar))*h,bh=Math.abs(Math.sin(ar))*w+Math.abs(Math.cos(ar))*h;
    let cands;
    if(sym){const b=spriteBox(sym),sh=b[3]-b[1],sw=b[2]-b[0];const ax=sym.x,ay=sym.y;
      cands=[[ax,ay+6+h/2],[ax,ay-sh-6-h/2],[ax+sw/2+bw/2+8,ay-sh/2],[ax-sw/2-bw/2-8,ay-sh/2],[ax+sw/2+bw/2,ay+h/2],[ax-sw/2-bw/2,ay+h/2],[ax,ay+28+h]];}
    else if(o.t===d.__river){cands=[[o.x,o.y],[o.x,o.y+96],[o.x,o.y-20]]}
    else{cands=[];for(const dy of [0,-70,70,-140,140])for(const dx of [0,-140,140,-280,280])cands.push([o.x+dx,o.y+dy])}
    let best=null,bs=1e18;
    cands.forEach((c,ci)=>{const box=[c[0]-bw/2,c[1]-bh/2,c[0]+bw/2,c[1]+bh/2];let sc=ci*3;
      if(box[0]<40||box[2]>W-40||box[1]<40||box[3]>H-40)sc+=1e6;
      placed.forEach(p=>sc+=ov(box,p)*4);
      if(riverLine.length&&!(o.t===d.__river)){let n=0;for(let i=0;i<riverLine.length;i+=2){const q=riverLine[i];if(q[0]>box[0]-14&&q[0]<box[2]+14&&q[1]>box[1]-14&&q[1]<box[3]+14)n++}sc+=n*900}
      ink.forEach(b=>sc+=ov(box,b)*(sym?0.6:(o.t===d.__river?1.2:0.15)));
      if(d.cartouche.on&&ov(box,[d.cartouche.x-330,d.cartouche.y-100,d.cartouche.x+330,d.cartouche.y+100])>0)sc+=1e5;
      if(sc<bs){bs=sc;best=box}});
    o.x=Math.round((best[0]+best[2])/2);o.y=Math.round((best[1]+best[3])/2);placed.push(best);d.labels.push(o);
  }
}
function generate(){
  commit();R=rng(gen.seed);const d=emptyDoc();
  // keep the map settings chosen before generating (« Carte » panel): cartouche, coat of arms, compass rose, scale, frame, background, parchment grain
  if(doc)for(const k of ["cartouche","blason","compass","echelle","frame","frameStyle","fond","seed","gran","trame","trameNet"])if(doc[k]!==undefined)d[k]=JSON.parse(JSON.stringify(doc[k]));
  const MODE=opt.vue||"tout";let R2=R;const rnd2=(a,b)=>a+(b-a)*R2();
  // Each family of elements draws from its own random sequence, derived from the seed and the family name:
  // changing one setting (more forest, more villages…) does not reshuffle the others.
  const reseed=name=>{let h=(gen.seed>>>0)^0x9E3779B9;for(const ch of name)h=Math.imul(h^ch.charCodeAt(0),0x01000193)>>>0;R=rng(h);R2=rng(Math.imul(h,0x85EBCA6B)>>>0)};
  const P=PK(),manorName=gen.manor||pick(P.manor);d.title=P.title(manorName);d.subtitle=gen.county||doc?.subtitle||"";d.year=gen.year||doc?.year||"";d.hundred=(gen.hundred||doc?.hundred||"").trim();
  const taken=[];const free=(p,m)=>taken.every(t=>dist(t,p)>m);
  const pend=[];const L=(sym,o)=>pend.push({o,sym});
  // rivière
  reseed("river");
  let riverLine=[];
  if(gen.river){const y0=rnd(.2,.8)*H;let y=y0;const pts=[[-60,y]];for(let x=260;x<W+300;x+=rnd(230,340)){y=Math.max(160,Math.min(H-160,y+rnd(-180,180)));pts.push([Math.min(x,W+60),Math.round(y)])}
    if(R()<.5)pts.reverse();d.rivers.push({pts,w0:12,w1:28});riverLine=spline(pts,false,18)}
  const nearRiver=(p,m)=>riverLine.some(q=>dist(q,p)<m);
  // manoir
  reseed("manor");
  let manor=[W/2+rnd(-200,200),H/2+rnd(-120,160)];
  for(let k=0;k<60&&riverLine.length&&(nearRiver(manor,110)||!nearRiver(manor,260));k++)manor=[W/2+rnd(-380,380),H/2+rnd(-280,300)];
  d.syms.push({c:"manoir",i:pickI(R,"manoir",8),x:Math.round(manor[0]),y:Math.round(manor[1]),s:1.5,f:false});taken.push(manor);
  L(d.syms[d.syms.length-1],{t:P.house(manorName),x:Math.round(manor[0]),y:Math.round(manor[1])+30,size:40,f:"sc",a:0,red:false});
  // limites
  reseed("border");
  const bp=[];const rx=rnd(.33,.42)*W,ry=rnd(.34,.42)*H;for(let k=0;k<12;k++){const a=k/12*6.283,f=rnd(.8,1.12);bp.push([Math.round(Math.max(90,Math.min(W-90,manor[0]+Math.cos(a)*rx*f))),Math.round(Math.max(90,Math.min(H-90,manor[1]+Math.sin(a)*ry*f)))])}
  d.borders=[{pts:bp}];
  const inside=p=>{let c=false;for(let i=0,j=bp.length-1;i<bp.length;j=i++){const a=bp[i],b=bp[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
  // chapelle et moulin
  reseed("chapel");
  const ch=[manor[0]+rnd(-210,-140),manor[1]+rnd(-40,10)];d.syms.push({c:"eglise",i:pickI(R,"eglise",4),x:Math.round(ch[0]),y:Math.round(ch[1]),s:1.1,f:false});taken.push(ch);
  L(d.syms[d.syms.length-1],{t:P.chapel(pick(P.saints)),x:Math.round(ch[0]),y:Math.round(ch[1])+24,size:26,f:"it",a:0,red:false});
  if(riverLine.length){let bi=0;riverLine.forEach((q,i)=>{if(dist(q,manor)<dist(riverLine[bi],manor))bi=i});const best=riverLine[bi],dx=manor[0]-best[0],dy=manor[1]-best[1],n=Math.hypot(dx,dy)||1;const rv=d.rivers[0],hwm=rv.w0+(rv.w1-rv.w0)*bi/(riverLine.length-1),ta=riverLine[Math.max(0,bi-2)],tb=riverLine[Math.min(riverLine.length-1,bi+2)],tl=Math.hypot(tb[0]-ta[0],tb[1]-ta[1])||1;let nN=[-(tb[1]-ta[1])/tl,(tb[0]-ta[0])/tl];if(nN[1]>0)nN=[-nN[0],-nN[1]];let nM=[-(tb[1]-ta[1])/tl,(tb[0]-ta[0])/tl];if(nM[0]*dx+nM[1]*dy<0)nM=[-nM[0],-nM[1]];const mp=[best[0]+nN[0]*(hwm+3),best[1]+nN[1]*(hwm+3)];
    d.syms.push({c:"moulin_eau",i:0,x:Math.round(mp[0]),y:Math.round(mp[1]),s:1.1,f:false});taken.push(mp);d.__mill={q:best,u:nM,hw:hwm,sym:d.syms[d.syms.length-1]};L(d.syms[d.syms.length-1],{t:P.mill,x:Math.round(mp[0]),y:Math.round(mp[1])+22,size:26,f:"it",a:0,red:false});
    d.roads.push({pts:[[Math.round(manor[0]),Math.round(manor[1]+10)],[Math.round((manor[0]+mp[0])/2+rnd(-30,30)),Math.round((manor[1]+mp[1])/2+rnd(-30,30))],[Math.round(mp[0]),Math.round(mp[1])]],k:"sentier"});d.__mill.road=d.roads[d.roads.length-1]}
  // areas kept free for the cartouche, the compass rose and the scale bar, wherever they have been moved
  const ca=d.cartouche,co=d.compass,ec=d.echelle;
  const reserved=q=>(ca.on!==false&&Math.abs(q[0]-ca.x)<430&&q[1]>ca.y-190&&q[1]<ca.y+130)||(co.on!==false&&Math.abs(q[0]-co.x)<150&&Math.abs(q[1]-co.y)<150)||(ec&&ec.on&&Math.abs(q[0]-ec.x)<ec.len/2+40&&q[1]>ec.y-70&&q[1]<ec.y+50);
  // villages
  reseed("villages");
  const vnames=[...P.village].sort(()=>R()-.5),vill=[];
  for(let v=0;v<gen.villages;v++){let p=null;for(let k=0;k<200;k++){const q=[rnd(180,W-180),rnd(200,H-160)];if(inside(q)&&free(q,330)&&!nearRiver(q,90)&&!reserved(q)){p=q;break}}
    if(!p)continue;vill.push(p);taken.push(p);const small=R()<.3;
    d.syms.push({c:small?"maison":"village",i:pickI(R,small?"maison":"village",small?4:10),x:Math.round(p[0]),y:Math.round(p[1]),s:small?1.0:1.05,f:R()<.5});
    L(d.syms[d.syms.length-1],{t:(small?P.hamlet(vnames[v]):vnames[v]),x:Math.round(p[0]),y:Math.round(p[1])+24,size:30,f:"it",a:0,red:false});
    const mid=[(p[0]+manor[0])/2+rnd(-90,90),(p[1]+manor[1])/2+rnd(-90,90)];d.roads.push({pts:[[Math.round(manor[0]),Math.round(manor[1]+10)],mid.map(Math.round),[Math.round(p[0]),Math.round(p[1])]],k:"chemin"})}
  // grand chemin vers l'extérieur
  reseed("road");
  const ex=R()<.5?[R()<.5?-40:W+40,rnd(.2,.8)*H]:[rnd(.2,.8)*W,R()<.5?-40:H+40];
  d.roads.push({pts:[[Math.round(manor[0]),Math.round(manor[1]+10)],[Math.round((manor[0]+ex[0])/2+rnd(-120,120)),Math.round((manor[1]+ex[1])/2+rnd(-120,120))],ex.map(Math.round)],k:"royale"});
  // zones forêt / collines (côtés opposés)
  reseed("zones");
  const fa=rnd(0,6.283),fc=[manor[0]+Math.cos(fa)*W*.36,manor[1]+Math.sin(fa)*H*.36],hc=[manor[0]-Math.cos(fa)*W*.36,manor[1]-Math.sin(fa)*H*.36];
  const occupied=(q,m)=>!free(q,m+60)||(riverLine.length&&nearRiver(q,75))||reserved(q);
  const scatterZone=(c,center,rx,ry,count,minD,sc)=>{let n=0,placed=[];for(let k=0;k<count*10&&n<count;k++){const a=rnd(0,6.283),r=Math.sqrt(R());const q=[center[0]+Math.cos(a)*rx*r,center[1]+Math.sin(a)*ry*r];
      if(q[0]<50||q[0]>W-50||q[1]<70||q[1]>H-40)continue;if(occupied(q,150))continue;if(placed.some(p=>dist(p,q)<minD))continue;placed.push(q);n++;
      d.syms.push({c,i:pickI(R,c,baseN(c)),x:Math.round(q[0]),y:Math.round(q[1]),s:+(sc*rnd(.85,1.15)).toFixed(2),f:R()<.5})}return placed};
  reseed("forest");if(gen.forest>0){const k=gen.forest;const pl=scatterZone("foret",fc,520*k+200,330*k+140,Math.round(34*k)+6,95,1.05);
    pl.filter((_,i)=>i%2===0).forEach(p=>d.washes.push({x:Math.round(p[0]),y:Math.round(p[1]),r:150}));
    scatterZone("arbre",fc,620*k+260,420*k+180,Math.round(26*k)+4,60,1.0);
    if(pl.length>3){const cx=pl.reduce((s,p)=>s+p[0],0)/pl.length,cy=pl.reduce((s,p)=>s+p[1],0)/pl.length;L(null,{t:pick(P.forest),x:Math.round(Math.max(200,Math.min(W-200,cx))),y:Math.round(Math.max(80,Math.min(H-80,cy))),size:50,f:"it",a:Math.round(rnd(-10,10)),red:false})}}
  reseed("hills");if(gen.hills>0&&MODE==="perspective"){const k=gen.hills;const pl=scatterZone("colline",hc,480*k+200,300*k+120,Math.round(22*k)+4,110,0.85);scatterZone("colline_cultivee",hc,600*k+260,380*k+160,Math.round(4*k)+1,160,0.9);
    if(pl.length>3){const cx=pl.reduce((s,p)=>s+p[0],0)/pl.length,cy=Math.min(...pl.map(p=>p[1]));L(null,{t:pick(P.hills),x:Math.round(Math.max(200,Math.min(W-200,cx))),y:Math.round(Math.max(70,cy-50)),size:38,f:"it",a:0,red:false})}}
  else if(gen.hills>0){// collines en courbes de niveau (outil Relief)
    const k=gen.hills,pl=[],nH=1+Math.round(3*k);
    for(let t=0;t<120&&pl.length<nH;t++){const a=rnd2(0,6.283),rr0=Math.sqrt(R2()),c=[hc[0]+Math.cos(a)*(420*k+160)*rr0,hc[1]+Math.sin(a)*(260*k+110)*rr0],rr=rnd2(90,165)*(.75+k*.45);
      if(c[0]<rr*1.2+40||c[0]>W-rr*1.2-40||c[1]<rr+80||c[1]>H-rr-50||reserved(c))continue;if(!free(c,rr+40)||pl.some(p=>dist(p,c)<(p[2]+rr)*.95))continue;if(riverLine.length&&nearRiver(c,rr+50))continue;
      pl.push([c[0],c[1],rr]);const pts=[],ell=rnd2(.55,.9),rot=rnd2(0,3.14);for(let j=0;j<9;j++){const an=j/9*6.283,f=rnd2(.82,1.15),x=Math.cos(an)*rr*f,y=Math.sin(an)*rr*f*ell;pts.push([Math.round(c[0]+x*Math.cos(rot)-y*Math.sin(rot)),Math.round(c[1]+x*Math.sin(rot)+y*Math.cos(rot))])}
      d.relief.push({pts,n:Math.round(rnd2(3,7)),irr:Math.round(rnd2(2,7)),t:true,sl:R2()<.3?5*Math.round(rnd2(8,14)):100})}
    if(pl.length){const top=pl.reduce((a,b)=>a[1]-a[2]<b[1]-b[2]?a:b);L(null,{t:pick(P.hills),x:Math.round(Math.max(200,Math.min(W-200,top[0]))),y:Math.round(Math.max(70,top[1]-top[2]*.8-30)),size:38,f:"it",a:0,red:false})}}
  reseed("marsh");if(gen.marsh>0&&riverLine.length){const seg=riverLine.length;for(let z=0;z<1+Math.round(gen.marsh*2);z++){const c0=riverLine[Math.floor(rnd(.1,.9)*seg)];let n=0;
      for(let k=0;k<90&&n<Math.round(5+8*gen.marsh);k++){const q=[c0[0]+rnd(-260,260),c0[1]+rnd(-170,170)];if(!nearRiver(q,140)||nearRiver(q,38)||!free(q,140)||reserved(q))continue;if(d.syms.some(s=>s.c==="marais"&&dist([s.x,s.y],q)<70))continue;
        d.syms.push({c:"marais",i:pickI(R,"marais",8),x:Math.round(q[0]),y:Math.round(q[1]),s:1,f:R()<.5});n++}
      if(z===0&&n>2)L(null,{t:pick(P.marsh),x:Math.round(c0[0]),y:Math.round(c0[1]-110),size:34,f:"it",a:Math.round(rnd(-12,12)),red:false})}}
  // champs autour du manoir et des villages
  reseed("fields");
  [manor,...vill].forEach((c,ix)=>{const cnt=ix?3:5;let n=0;for(let k=0;k<80&&n<cnt;k++){const a=rnd(0,6.283),r=rnd(140,300);const q=[c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r*0.8+40];
    if(q[0]<80||q[0]>W-80||q[1]<120||q[1]>H-60||reserved(q))continue;if(riverLine.length&&nearRiver(q,90))continue;if(d.syms.some(s=>LAYER(s.c)===0&&dist([s.x,s.y],q)<170))continue;if(!free(q,90))continue;
    const fc2=pick(["champ_laboure","champ_laboure","champ_ouvert","champ_haies"]);d.syms.push({c:fc2,i:pickI(R,fc2,6),x:Math.round(q[0]),y:Math.round(q[1]),s:+rnd(.8,1).toFixed(2),f:R()<.5});n++}});
  // mares et étangs
  reseed("ponds");
  d.lakes=[];{const nL=Math.floor(R()*3);for(let n=0,k=0;n<nL&&k<120;k++){const c=[rnd(180,W-180),rnd(200,H-160)];if(!inside(c)||occupied(c,170)||d.syms.some(s=>dist([s.x,s.y],c)<110))continue;
    const big=R()<.35,rr=big?rnd(70,110):rnd(30,55),pts=[];for(let a=0;a<8;a++){const an=a/8*6.283,f=rnd(.7,1.25);pts.push([Math.round(c[0]+Math.cos(an)*rr*f*1.3),Math.round(c[1]+Math.sin(an)*rr*f*.8)])}
    d.lakes.push({pts,k:big?"etang":"mare"});d.syms=d.syms.filter(s=>!inPoly([s.x,s.y],pts)&&!inPoly([s.x,s.y-10],pts));taken.push(c);
    L(null,{t:big?pick(P.pond):pick(P.pool),x:Math.round(c[0]),y:Math.round(c[1]-rr*.8-26),size:big?30:24,f:"it",a:0,red:false});n++}}
  // broussailles et curiosité
  reseed("scrub");
  for(let k=0,n=0;k<60&&n<6;k++){const q=[rnd(100,W-100),rnd(150,H-80)];if(occupied(q,130)||d.syms.some(s=>dist([s.x,s.y],q)<120))continue;d.syms.push({c:"broussaille",i:pickI(R,"broussaille",6),x:Math.round(q[0]),y:Math.round(q[1]),s:.95,f:R()<.5});n++}
  for(let k=0;k<80;k++){const q=[rnd(200,W-200),rnd(200,H-200)];if(!inside(q)||occupied(q,220)||d.syms.some(s=>dist([s.x,s.y],q)<120))continue;
    d.syms.push({c:"ruine",i:pickI(R,"ruine",4),x:Math.round(q[0]),y:Math.round(q[1]),s:1,f:false});L(d.syms[d.syms.length-1],{t:pick(P.ruin),x:Math.round(q[0]),y:Math.round(q[1])+22,size:24,f:"it",a:0,red:false});break}
  // calvaire au bord d'un chemin, pierres levées, grotte dans les collines
  reseed("calvary");
  {const rd=d.roads.find(x=>x.k==="chemin")||d.roads[0];if(rd&&R()<.85){const ln=spline(rd.pts,false,20),q=ln[Math.floor(ln.length*rnd(.35,.65))],o=[q[0]+rnd(18,30)*(R()<.5?-1:1),q[1]+rnd(-6,6)];
    if(!occupied(o,60)&&!d.syms.some(s=>dist([s.x,s.y],o)<70)){d.syms.push({c:"calvaire",i:pickI(R,"calvaire",5),x:Math.round(o[0]),y:Math.round(o[1]),s:1,f:false});L(d.syms[d.syms.length-1],{t:P.calvary,x:Math.round(o[0]),y:Math.round(o[1])+20,size:22,f:"it",a:0,red:false})}}}
  reseed("stones");if(R()<.75){const c=R()<.5?"menhir":"dolmen";for(let k=0;k<80;k++){const q=[rnd(200,W-200),rnd(200,H-200)];if(!inside(q)||occupied(q,200)||d.syms.some(s=>dist([s.x,s.y],q)<120))continue;
    d.syms.push({c,i:Math.floor(R()*PROC[c].n),x:Math.round(q[0]),y:Math.round(q[1]),s:1,f:R()<.5});L(d.syms[d.syms.length-1],{t:c==="menhir"?pick(P.menhir):pick(P.dolmen),x:Math.round(q[0]),y:Math.round(q[1])+20,size:22,f:"it",a:0,red:false});break}}
  reseed("cave");if(gen.hills>0&&R()<.6){const hs=d.syms.filter(s=>s.c==="colline");if(hs.length){const h0=pick(hs),q=[h0.x+rnd(-40,40),h0.y+rnd(10,30)];if(!reserved(q)&&!d.syms.some(s=>!/colline/.test(s.c)&&dist([s.x,s.y],q)<90)){
    d.syms.push({c:"grotte",i:pickI(R,"grotte",3),x:Math.round(q[0]),y:Math.round(q[1]),s:.85,f:R()<.5});L(d.syms[d.syms.length-1],{t:pick(P.cave),x:Math.round(q[0]),y:Math.round(q[1])+20,size:22,f:"it",a:0,red:false})}}}
  // nom de la rivière
  reseed("rivername");
  if(riverLine.length){const i=Math.floor(riverLine.length*rnd(.25,.75)),a=riverLine[i],b=riverLine[Math.min(i+8,riverLine.length-1)];let ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;if(ang>90)ang-=180;if(ang<-90)ang+=180;
    const nm=pick(P.river);d.__river=nm.charAt(0).toUpperCase()+nm.slice(1);L(null,{t:nm.charAt(0).toUpperCase()+nm.slice(1),x:Math.round(a[0]),y:Math.round(a[1]-48),size:44,f:"it",a:Math.round(ang),red:false})}
  // churchyard beside the chapel (the first free place around it: away from the river, the roads and the other symbols)
  reseed("cemetery");{const ch=d.syms.find(s=>s.c==="eglise");if(ch){const roads=d.roads.map(rd=>spline(rd.pts,false,20)),a0=rnd(0,6.283);
    for(let k=0;k<12;k++){const a=a0+k*.52,q=[ch.x+Math.cos(a)*95,ch.y+Math.sin(a)*70+10];
      if(q[0]<90||q[0]>W-90||q[1]<120||q[1]>H-60||reserved(q)||nearRiver(q,75)||roads.some(l=>l.some(p=>dist(p,q)<45))||d.syms.some(o=>o!==ch&&dist([o.x,o.y],q)<60))continue;
      d.syms.push({c:"cimetiere",i:pickI(R,"cimetiere",2),x:Math.round(q[0]),y:Math.round(q[1]),s:1.2,f:R()<.5});break}}}
  reseed("bridges");if(riverLine.length){const hw=t=>d.rivers[0].w0+(d.rivers[0].w1-d.rivers[0].w0)*t;d.bridges=d.bridges||[];
    // a bridge is built square to the river (shortest crossing): the road is straightened on both banks to meet it at a right angle
    d.roads.forEach(rd=>{const line=spline(rd.pts,false,60);let skip=0;const cuts=[];line.forEach((p,k)=>{if(skip>0){skip--;return}let bi=-1,bd=1e9;riverLine.forEach((q,i)=>{const dd=dist(q,p);if(dd<bd){bd=dd;bi=i}});
      if(bd<10){const q=riverLine[bi],t0=riverLine[Math.max(bi-4,0)],t1=riverLine[Math.min(bi+4,riverLine.length-1)],r0=line[Math.max(k-3,0)],r1=line[Math.min(k+3,line.length-1)];
        const ta=Math.atan2(t1[1]-t0[1],t1[0]-t0[0]);let nx=-Math.sin(ta),ny=Math.cos(ta);if(nx*(r1[0]-r0[0])+ny*(r1[1]-r0[1])<0){nx=-nx;ny=-ny}   // normal, in the direction of travel
        const half=hw(bi/(riverLine.length-1));
        const mill=d.__mill&&d.__mill.sym;
        if(mill&&rd===d.__mill.road&&dist(q,[mill.x,mill.y])<160){   // the mill path: it stops on the near bank, the water mill stands on the river
          rd.pts=[...rd.pts.slice(0,Math.min(Math.floor(k/60)+1,rd.pts.length-1)),[Math.round(q[0]-nx*(half+6)),Math.round(q[1]-ny*(half+6))]];skip=1e9;return}
        if(q[0]>60&&q[0]<W-60&&q[1]>60&&q[1]<H-60&&!d.bridges.some(b=>dist([b.x,b.y],q)<60)){
          d.bridges.push({x:Math.round(q[0]),y:Math.round(q[1]),a:Math.round(((ta*180/Math.PI)+540)%360-180),len:Math.round(half*2+40),w:10,st:pick(["dos","arches","bois"])});
          const D=half+70;cuts.push({seg:Math.floor(k/60),q,n:[nx,ny],A:[q[0]-nx*D,q[1]-ny*D],B:[q[0]+nx*D,q[1]+ny*D],D})}
        skip=40}});
      // from the last crossing to the first: drop the road's own points too close to the bridge, add the two approach points
      for(const c of cuts.sort((u,v)=>v.seg-u.seg)){const P=rd.pts;let i0=c.seg,i1=c.seg+1;
        // keep only points that lie well before the near bank and well after the far bank (no loop back)
        const along=pt=>(pt[0]-c.q[0])*c.n[0]+(pt[1]-c.q[1])*c.n[1];
        while(i0>0&&(dist(P[i0],c.q)<c.D+50||along(P[i0])>-c.D-60))i0--;while(i1<P.length-1&&(dist(P[i1],c.q)<c.D+50||along(P[i1])<c.D+60))i1++;
        rd.pts=[...P.slice(0,i0+1),c.A.map(Math.round),c.B.map(Math.round),...P.slice(i1)]}})}
  // a water mill right against a bridge: move it along the river, same side and same distance to the water
  {const m=d.__mill&&d.__mill.sym;if(m&&d.bridges.some(b=>dist([b.x,b.y],[m.x,m.y])<150)){let i0=0,bd=1e9;riverLine.forEach((q,i)=>{const e=dist(q,[m.x,m.y]);if(e<bd){bd=e;i0=i}});
    const v=[m.x-riverLine[i0][0],m.y-riverLine[i0][1]];
    for(let k=1;k<riverLine.length;k++){for(const j of [i0+k,i0-k]){if(j<3||j>riverLine.length-4)continue;const q=[riverLine[j][0]+v[0],riverLine[j][1]+v[1]];
      if(d.bridges.every(b=>dist([b.x,b.y],q)>=170)&&!reserved(q)&&q[0]>80&&q[0]<W-80){m.x=Math.round(q[0]);m.y=Math.round(q[1]);k=1e9;break}}}
    const rd=d.__mill.road;if(rd){const a=rd.pts[0];rd.pts=[a,[Math.round((a[0]+m.x)/2+rnd(-25,25)),Math.round((a[1]+m.y)/2+rnd(-25,25))],[m.x,m.y-6]]}}}   // its path follows
  if(d.bridges.length){const terr=/^(marais|arbre|broussaille|foret|colline)/;d.syms=d.syms.filter(sy=>!terr.test(sy.c)||!d.bridges.some(b=>dist([sy.x,sy.y],[b.x,b.y])<b.len*0.6+60))}
  reseed("plan");if(MODE==="plan"){// tout en plan : équivalents vus de dessus, le reste est retiré
    const MAP={manoir:"manoir_plan",eglise:"eglise_plan",moulin_eau:"moulin_plan",maison:"maison_plan",village:"village_plan",foret:"foret_plan",arbre:"arbre_plan",broussaille:"arbre_plan",champ_laboure:"champ_plan",champ_ouvert:"champ_plan",champ_haies:"champ_plan",marais:"marais_plan",ruine:"ruine_plan",cimetiere:"cimetiere_plan",enceinte:"enceinte"};
    const kept=[];for(const sy of d.syms){const c=MAP[sy.c];if(!c)continue;sy.c=c;if(c!=="enceinte"){sy.i=pickI(R2,c,baseN(c));sy.f=false;sy.r=/^(champ|maison)/.test(c)?Math.round(rnd2(-25,25)):0}kept.push(sy)}d.syms=kept;
    for(let i=pend.length-1;i>=0;i--)if(pend[i].sym&&!d.syms.includes(pend[i].sym))pend.splice(i,1);
    (d.bridges||[]).forEach(b=>b.st=R2()<.5?"pierre_plan":"bois_plan");
    {const M=d.__mill;if(M&&d.syms.includes(M.sym)){M.sym.s=1.5;const sy=M.sym,h=spriteSize(sy.c,sy.i)[1]*sy.s,u=M.u,cx=M.q[0]+u[0]*(M.hw+8+h/2-6),cy=M.q[1]+u[1]*(M.hw+8+h/2-6);sy.r=Math.round(Math.atan2(u[0],-u[1])*180/Math.PI);sy.x=Math.round(cx);sy.y=Math.round(cy+h/2);if(M.road){const e=M.road.pts[M.road.pts.length-1];e[0]=Math.round(cx-u[0]*h*.1);e[1]=Math.round(cy-u[1]*h*.1)}}}}
  if(MODE!=="perspective"&&d.relief.length){const polys=d.relief.map(a=>spline(a.pts,true,6));d.syms=d.syms.filter(s=>!(/^(champ|marais|village|maison)/.test(s.c)&&polys.some(p=>[[0,0],[-45,-30],[45,-30],[-45,30],[45,30]].some(o=>inPoly([s.x+o[0],s.y+o[1]],p)))))}
  if(MODE!=="perspective"){
    // douves autour du manoir
    reseed("moat");
    const msy=d.syms.find(s=>/^manoir/.test(s.c)),mb=msy&&spriteBox(msy);if(mb&&R2()<.6){const mcx=(mb[0]+mb[2])/2,mcy=(mb[1]+mb[3])/2,mrx=(mb[2]-mb[0])/2*1.05+26,mry=(mb[3]-mb[1])/2*1.05+26,pts=[];for(let j=0;j<10;j++){const an=j/10*6.283,f=rnd2(.96,1.04);pts.push([Math.round(mcx+Math.cos(an)*mrx*f),Math.round(mcy+Math.sin(an)*mry*f)])}
      d.earth.push({pts,k:R2()<.5?"fosse":"levee",w:R2()<.5?30:44,sd:-1,cl:true,dn:5});d.syms=d.syms.filter(s=>!(/^(foret|arbre|broussaille|champ|marais)/.test(s.c)&&dist([s.x,s.y],manor)<220))}
    // talus le long de quelques champs
    reseed("banks");
    d.syms.filter(s=>/^champ/.test(s.c)).slice(0,1+Math.floor(R2()*3)).forEach(f=>{const a=rnd2(-.4,.4),L2=rnd2(110,170),cy=f.y+rnd2(55,75),pts=[];for(let j=-2;j<=2;j++)pts.push([Math.round(f.x+j*L2/4*Math.cos(a)),Math.round(cy+j*L2/4*Math.sin(a)+(j%2?rnd2(-6,6):0))]);
      if(!pts.some(p=>reserved(p)||(riverLine.length&&nearRiver(p,40))))d.earth.push({pts,k:R2()<.6?"talus":"talus2",w:Math.round(rnd2(18,28)),sd:R2()<.5?1:-1,cl:false,dn:5})});
    // motte castrale : butte, fossé et tour
    reseed("motte");
    if(R2()<.55){for(let t=0;t<80;t++){const q=[rnd2(220,W-220),rnd2(220,H-200)];if(!inside(q)||occupied(q,170)||d.syms.some(s=>dist([s.x,s.y],q)<140)||d.roads.some(rd=>spline(rd.pts,false,20).some(p=>dist(p,q)<100))||d.relief.some(a=>inPoly(q,spline(a.pts,true,6))))continue;
        const ring=(rad)=>{const pts=[];for(let j=0;j<8;j++){const an=j/8*6.283;pts.push([Math.round(q[0]+Math.cos(an)*rad),Math.round(q[1]+Math.sin(an)*rad*.92)])}return pts};
        d.earth.push({pts:ring(62),k:"fosse",w:22,cl:true,dn:5});d.earth.push({pts:ring(30),k:"talus",w:26,sd:1,cl:true,dn:6});
        const tw=MODE==="plan"?{c:"enceinte",i:1,s:.55}:{c:"porte",i:27+Math.floor(R2()*4),s:1.6};d.syms.push({c:tw.c,i:tw.i,x:Math.round(q[0]),y:Math.round(q[1]+(MODE==="plan"?0:10)),s:tw.s,f:false});
        L(null,{t:pick(P.motte),x:Math.round(q[0]),y:Math.round(q[1])+88,size:24,f:"it",a:0,red:false});break}}}
  // overlaps: terrain symbols (fields, woods, trees, hills, marshes) must not cover the river, the ponds or the roads.
  // Done last, on the final symbols and their real size, so that it only removes symbols (same seed, same map otherwise).
  {const rv=d.rivers[0],rw=rv?Math.max(rv.w0,rv.w1)/2+6:0,roads=d.roads.map(rd=>spline(rd.pts,false,20)),lakes=(d.lakes||[]).map(l=>spline(l.pts,true,8));
    const TERR=/^(foret|arbre|broussaille|champ|colline|montagne|falaise|vigne|marais)/;
    // the drawn part of a symbol: its box without the transparent margins and the top of the trees and hills
    const core=s=>{const b=spriteBox(s),w=b[2]-b[0],h=b[3]-b[1];return [b[0]+w*.15,b[1]+h*.35,b[2]-w*.15,b[3]-h*.04]};
    const inBox=(b,p,m)=>p[0]>b[0]-m&&p[0]<b[2]+m&&p[1]>b[1]-m&&p[1]<b[3]+m;
    const bad=s=>{const b=core(s);
      if(riverLine.some(p=>inBox(b,p,/^marais/.test(s.c)?0:rw)))return true;
      if(lakes.some(l=>l.some(p=>inBox(b,p,4))||[[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]].some(c=>inPoly(c,l))))return true;
      return roads.some(r=>r.some(p=>inBox(b,p,4)))};
    // a symbol in the way is moved a little (a few tries, away from the other symbols of the same kind), else removed
    reseed("overlaps");const same=s=>d.syms.filter(o=>o!==s&&o.c===s.c);
    d.syms=d.syms.filter(s=>{if(!TERR.test(s.c)||!bad(s))return true;const x0=s.x,y0=s.y,o=same(s);
      for(let k=0;k<16;k++){const a=rnd(0,6.283),r=rnd(40,170);s.x=Math.round(x0+Math.cos(a)*r);s.y=Math.round(y0+Math.sin(a)*r*.8);
        if(s.x<60||s.x>W-60||s.y<90||s.y>H-40||reserved([s.x,s.y])||!free([s.x,s.y],90))continue;
        if(!bad(s)&&!o.some(q=>dist([q.x,q.y],[s.x,s.y])<55))return true}
      return false});
    for(let i=pend.length-1;i>=0;i--)if(pend[i].sym&&!d.syms.includes(pend[i].sym))pend.splice(i,1)}
  reseed("labels");settleLabels(d,pend,riverLine);delete d.__river;delete d.__mill;
  doc=d;sel=null;render();panel();updUndo();toast(TF("Carte générée : {1} (graine {2}).",d.title,gen.seed));
}
