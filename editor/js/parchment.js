/* Pendrawn editor — Parchment background and decorative frames. */
/* ---------- parchemin ---------- */
const FONDS={"#ECE0C4":"Parchemin","#F4EEDC":"Vélin clair","#E2CFA4":"Parchemin ancien","#D9BF8E":"Ocre","#DAD6CC":"Gris pierre","#DCE3CF":"Vert d’eau"};
// gran: granularity 0–100 (30 = the former look). It drives the blotches, the fine grain and the specks of the paper.
const GRAN_DEF=30;
// trame: 0–100, worn-plaster / old suede look: crumbly light and dark patches (fractal noise, thresholded),
// sparse vertical streaks, and a light relief. Computed at half size, then enlarged.
function addTrame(x,t,r,sh){   // t: contrast 0–1, sh: sharpness 0–1
  const w=Math.ceil(W/2),h=Math.ceil(H/2);
  const plane=(cw,ch)=>{const c=document.createElement("canvas");c.width=Math.max(2,Math.ceil(cw));c.height=Math.max(2,Math.ceil(ch));const cx=c.getContext("2d"),id=cx.createImageData(c.width,c.height);
      for(let i=0;i<id.data.length;i+=4){id.data[i]=r()*255;id.data[i+3]=255}cx.putImageData(id,0,0);
      const big=document.createElement("canvas");big.width=w;big.height=h;const bx=big.getContext("2d");bx.imageSmoothingEnabled=true;bx.imageSmoothingQuality="high";bx.drawImage(c,0,0,w,h);return bx.getImageData(0,0,w,h).data};
  // fractal noise, cells slightly taller than wide
  const oct=[60,24,10,5,2.5,1.2].map(s=>plane(w/s,h/(s*1.6))),wt=[.22,.24,.20,.15,.11,.08];
  const streak=plane(w/1,h/55),zone=plane(w/40,h/25);
  const n=w*h,f=new Float32Array(n);
  for(let p=0,i=0;p<n;p++,i+=4){let v=0;for(let k=0;k<6;k++)v+=oct[k][i]*wt[k];f[p]=v/255}
  const sm=(a,b,v)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u)};
  const out=new ImageData(w,h),o=out.data;
  for(let y=0;y<h;y++)for(let X=0;X<w;X++){const p=y*w+X,i=p*4,v=f[p],e=(y>0&&X>0)?v-f[p-w-1]:0;
    const bw=.015+.075*(1-sh),dark=sm(.47,.47-bw,v),light=sm(.53,.53+bw,v);   // sharper = narrower edge band                       // crumbly patches
    const st=(streak[i]/255-.5)*2*sm(.55,.75,zone[i]/255);              // vertical streaks, only in some zones
    let d=light*.55-dark*.6+st*(.15+.35*sh)+e*(1.5+7*sh);d=Math.max(-1,Math.min(1,d));
    const a=Math.min(255,Math.abs(d)*t*95);   // 100 % contrast stays readable
    if(d>0){o[i]=255;o[i+1]=240;o[i+2]=205}else{o[i]=92;o[i+1]=62;o[i+2]=26}o[i+3]=a}
  const c2=document.createElement("canvas");c2.width=w;c2.height=h;c2.getContext("2d").putImageData(out,0,0);
  x.globalAlpha=1;x.globalCompositeOperation="source-over";x.imageSmoothingEnabled=true;const bl=(1-sh)*3;if(bl>.3)x.filter=`blur(${bl.toFixed(1)}px)`;x.drawImage(c2,0,0,W,H);x.filter="none"}
function makeParchment(seed,tint,gran,trame,trameNet){
  const g=Math.max(0,Math.min(100,gran??GRAN_DEF))/100;
  const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
  x.fillStyle=tint||C.parch;x.fillRect(0,0,W,H);
  const r=rng(seed*7+3);
  const noise=(w,h,a)=>{const lo=document.createElement("canvas");lo.width=w;lo.height=h;const lx=lo.getContext("2d"),id=lx.createImageData(w,h);
    for(let i=0;i<id.data.length;i+=4){const v=r()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}
    lx.putImageData(id,0,0);x.globalAlpha=a;x.globalCompositeOperation="multiply";x.imageSmoothingEnabled=true;x.drawImage(lo,0,0,W,H)};
  noise(64,44,0.04+0.16*g);                       // large soft stains
  if(g>0)noise(240,160,0.20*g*g);                 // smaller blotches: the paper looks rougher
  x.globalCompositeOperation="source-over";x.globalAlpha=1;
  // fine grain, pixel by pixel (amplitude grows with the granularity)
  const amp=g*27,gd=x.createImageData(W,H),d=gd.data;
  for(let i=0;i<d.length;i+=4){const v=(r()-0.5)*amp*2;d[i]=d[i+1]=d[i+2]=v<0?0:255;d[i+3]=Math.abs(v)}
  const gc=document.createElement("canvas");gc.width=W;gc.height=H;gc.getContext("2d").putImageData(gd,0,0);x.drawImage(gc,0,0);
  // specks and short fibres of the paper
  const n=Math.round(Math.max(0,g-0.15)*W*H/900);x.lineCap="round";
  for(let k=0;k<n;k++){const px=r()*W,py=r()*H,dark=r()<0.75;x.strokeStyle=x.fillStyle=dark?`rgba(90,60,30,${0.10+0.25*r()*g})`:`rgba(255,250,235,${0.2+0.3*r()})`;
    if(r()<0.7){x.beginPath();x.arc(px,py,0.4+r()*1.3*g,0,7);x.fill()}
    else{const a=r()*6.28,l=2+r()*7;x.lineWidth=0.5+r()*0.6;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(a+.6)*l/2,py+Math.sin(a+.6)*l/2,px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke()}}
  if(trame>0)addTrame(x,Math.min(100,trame)/100,rng(seed*13+5),Math.max(0,Math.min(100,trameNet??50))/100);
  const vg=x.createRadialGradient(W/2,H/2,H*0.45,W/2,H/2,W*0.62);
  vg.addColorStop(0,"rgba(110,70,30,0)");vg.addColorStop(1,"rgba(110,70,30,0.42)");x.fillStyle=vg;x.fillRect(0,0,W,H);
  return c;
}

/* ---------- cadres ---------- */
const FRAME_FR={simple:"Double filet",enluminure:"Enluminure",reglure:"Réglure de manuscrit",gradue:"Cartographe (bande graduée)"};
const ILL={gold:"#C79A35",gold2:"#E6C064",goldD:"#7A5517",red:"#B3343C",green:"#4F8A3C",blue:"#3D6DB3",rose:"#C9677A",olive:"#7C8A3A",white:"#FBF3E2"};
function drawFrame(x,W,H){
  let st=doc.frameStyle||"simple";if(!FRAME_FR[st])st="simple";  // a frame of a pack that is not active: drawn as the plain frame, kept in the map
  if(PACKS.frames[st]){x.save();PACKS.frames[st](x,W,H);x.restore();return}
  if(st==="simple"){x.strokeStyle=C.ink;x.lineWidth=4;x.strokeRect(14,14,W-28,H-28);x.lineWidth=1;x.strokeRect(26,26,W-52,H-52);return}
  if(st==="reglure"){x.save();x.strokeStyle="rgba(150,40,28,.55)";x.lineWidth=1.4;
    for(const d of [30,40]){x.beginPath();x.moveTo(0,d);x.lineTo(W,d);x.moveTo(0,H-d);x.lineTo(W,H-d);x.moveTo(d,0);x.lineTo(d,H);x.moveTo(W-d,0);x.lineTo(W-d,H);x.stroke()}
    x.strokeStyle=C.ink;x.lineWidth=2.5;x.strokeRect(14,14,W-28,H-28);x.restore();return}
  if(st==="gradue"){x.save();const o=16,b=14;x.fillStyle=C.parch;x.strokeStyle=C.ink;
    x.lineWidth=3;x.strokeRect(o,o,W-2*o,H-2*o);x.lineWidth=1.2;x.strokeRect(o+b,o+b,W-2*(o+b),H-2*(o+b));
    const seg=60,half=b/2;x.fillStyle=C.ink;
    for(let p=o+b,k=0;p<W-o-b;p+=seg,k++){const L=Math.min(seg,W-o-b-p);if(k%2===0){x.fillRect(p,o,L,half);x.fillRect(p,H-o-half,L,half)}else{x.fillRect(p,o+half,L,half);x.fillRect(p,H-o-b,L,half)}}
    for(let p=o+b,k=0;p<H-o-b;p+=seg,k++){const L=Math.min(seg,H-o-b-p);if(k%2===0){x.fillRect(o,p,half,L);x.fillRect(W-o-half,p,half,L)}else{x.fillRect(o+half,p,half,L);x.fillRect(W-o-b,p,half,L)}}
    x.beginPath();x.moveTo(o,o+half);x.lineTo(W-o,o+half);x.moveTo(o,H-o-half);x.lineTo(W-o,H-o-half);x.moveTo(o+half,o);x.lineTo(o+half,H-o);x.moveTo(W-o-half,o);x.lineTo(W-o-half,H-o);x.lineWidth=.8;x.stroke();
    x.lineWidth=3;x.strokeRect(o-6,o-6,W-2*o+12,H-2*o+12);x.restore();return}
  if(st==="enluminure")drawIllumFrame(x,W,H);
}
function drawIllumFrame(x,W,H){
  const r=rng(51007),m=40,amp=14,per=190;
  x.save();x.lineJoin="round";x.lineCap="round";
  // fine réglure du manuscrit
  x.strokeStyle="rgba(150,40,28,.30)";x.lineWidth=1;
  for(const d of [12,m+36]){x.beginPath();x.moveTo(0,d);x.lineTo(W,d);x.moveTo(0,H-d);x.lineTo(W,H-d);x.moveTo(d,0);x.lineTo(d,H);x.moveTo(W-d,0);x.lineTo(W-d,H);x.stroke()}
  const leafCols=[ILL.rose,ILL.blue,ILL.olive,ILL.red,ILL.green];
  const leaf=(px,py,a,s,col)=>{x.save();x.translate(px,py);x.rotate(a);x.fillStyle=col;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(s*.55,-s*.65,s*1.6,0);x.quadraticCurveTo(s*.55,s*.65,0,0);x.fill();x.strokeStyle="rgba(60,40,20,.55)";x.lineWidth=.6;x.stroke();x.beginPath();x.moveTo(1,0);x.lineTo(s*1.3,0);x.strokeStyle="rgba(255,250,235,.5)";x.stroke();x.restore()};
  const trefoil=(px,py,a,s,col)=>{x.save();x.translate(px,py);x.rotate(a);for(const da of [-.7,0,.7]){x.save();x.rotate(da);x.fillStyle=col;x.beginPath();x.ellipse(s*.9,0,s*.85,s*.5,0,0,7);x.fill();x.strokeStyle="rgba(60,40,20,.55)";x.lineWidth=.6;x.stroke();x.restore()}x.fillStyle=ILL.gold;x.beginPath();x.arc(0,0,s*.35,0,7);x.fill();x.restore()};
  const dots=(px,py)=>{x.fillStyle=ILL.gold;for(let k=0;k<3;k++){x.beginPath();x.arc(px+(r()-.5)*9,py+(r()-.5)*9,1.6,0,7);x.fill()}};
  const tendril=(px,py,a,len,turn)=>{let qx=px,qy=py,b=a;const pts=[[qx,qy]];const n=Math.round(len/2.5);
    for(let k=0;k<n;k++){b+=turn*(.02+k/n*.22);qx+=Math.cos(b)*2.5;qy+=Math.sin(b)*2.5;pts.push([qx,qy])}
    x.beginPath();pts.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke();
    const mid=pts[Math.floor(n*.45)];if(mid)leaf(mid[0],mid[1],b-turn*1.4,7+r()*3,leafCols[Math.floor(r()*leafCols.length)]);return [qx,qy,b]};
  // une bordure = deux tiges qui s'entrelacent le long d'un côté
  const side=(ax,ay,bx,by,inward)=>{const L=Math.hypot(bx-ax,by-ay),ux=(bx-ax)/L,uy=(by-ay)/L,nx=-uy*inward,ny=ux*inward;
    const ph=[r()*6.3,r()*6.3,r()*6.3,r()*6.3],noise=(t,k)=>.5+.5*(Math.sin(t/(170+k*37)+ph[k])*.6+Math.sin(t/(61+k*13)+ph[(k+1)%4])*.4);
    const stems=[["#5E6B2C",3.4,0],["#3D5C8A",2.4,1]];
    for(const [col,lw,si] of stems){
      // phase intégrée : période et amplitude qui varient le long du côté
      let th=si?Math.PI+r():r()*6.3,prev=null;const pts=[];
      for(let t=0;t<=L;t+=3){th+=3*2*Math.PI/(per*(.6+.9*noise(t,si*2)));const a=amp*(.45+.95*noise(t,si*2+1))+(si?Math.sin(t/230+ph[3])*4:0);
        const o=Math.sin(th)*a;pts.push({p:[ax+ux*t+nx*o,ay+uy*t+ny*o],t,s:Math.cos(th),o})}
      x.strokeStyle=col;x.lineWidth=lw;x.beginPath();pts.forEach((q,i)=>i?x.lineTo(...q.p):x.moveTo(...q.p));x.stroke();
      // vrilles aux crêtes (pas toutes), parfois doubles, vers l'intérieur ou l'extérieur
      for(let i=1;i<pts.length;i++){const q=pts[i],pq=pts[i-1];if(!(pq.s>0&&q.s<=0||pq.s<0&&q.s>=0))continue;if(q.t<25||q.t>L-25||r()<.3)continue;
        const dir=Math.sign(q.o)||1,cnt=r()<.25?2:1;
        for(let c=0;c<cnt;c++){const a=Math.atan2(ny*dir,nx*dir)+(r()-.5)*1.1+(c?.9*(r()<.5?1:-1):0);x.strokeStyle=col;x.lineWidth=lw*(.45+r()*.25);
          const [ex,ey,eb]=tendril(q.p[0],q.p[1],a,(dir>0?40:22)+r()*(dir>0?55:20),r()<.5?1:-1);
          const u=r();u<.45?trefoil(ex,ey,eb,5+r()*4,leafCols[Math.floor(r()*4)]):u<.85?leaf(ex,ey,eb,7+r()*6,leafCols[Math.floor(r()*leafCols.length)]):null;
          if(r()<.6)dots(ex+Math.cos(eb)*10,ey+Math.sin(eb)*10)}}
      // feuilles le long de la tige à intervalles irréguliers
      let next=10+r()*30;for(const q of pts){if(q.t<next||q.t>L-10)continue;next=q.t+16+r()*38;leaf(q.p[0],q.p[1],Math.atan2(uy,ux)+(r()<.5?1:-1)*(.6+r()*.8),3.5+r()*4,leafCols[Math.floor(r()*leafCols.length)])}}
  };
  const c=m;side(c,c,W-c,c,1);side(W-c,H-c,c,H-c,1);side(c,H-c,c,c,1);side(W-c,c,W-c,H-c,1);
  // rosaces aux coins, avec gerbes de vrilles
  const rosette=(cx,cy,R)=>{x.save();x.translate(cx,cy);for(let k=0;k<5;k++){x.save();x.rotate(k*2*Math.PI/5);x.fillStyle=k%2?ILL.blue:ILL.red;x.beginPath();x.ellipse(R*.6,0,R*.55,R*.36,0,0,7);x.fill();x.strokeStyle="rgba(60,40,20,.6)";x.lineWidth=.8;x.stroke();x.restore()}
    x.fillStyle=ILL.gold;x.beginPath();x.arc(0,0,R*.32,0,7);x.fill();x.strokeStyle=ILL.goldD;x.stroke();x.restore()};
  for(const [cx,cy,sx,sy] of [[c,c,1,1],[W-c,c,-1,1],[c,H-c,1,-1],[W-c,H-c,-1,-1]]){
    x.strokeStyle="#5E6B2C";x.lineWidth=2.4;
    for(let k=0;k<6;k++){const a=Math.atan2(sy,sx)+(k-2.5)*.36,[ex,ey,eb]=tendril(cx,cy,a,60+r()*50,k<3?1:-1);(k%2?trefoil:leaf)(ex,ey,eb,7.5+r()*3,leafCols[k%leafCols.length]);dots(ex,ey)}
    rosette(cx,cy,24)}
  x.restore();
}
