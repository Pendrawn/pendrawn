/* Pendrawn editor — Parchment background and decorative frames. */
/* ---------- parchemin ---------- */
const FONDS={"#ECE0C4":"Parchemin","#F4EEDC":"Vélin clair","#E2CFA4":"Parchemin ancien","#D9BF8E":"Ocre","#DAD6CC":"Gris pierre","#DCE3CF":"Vert d’eau"};
function makeParchment(seed,tint){
  const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
  x.fillStyle=tint||C.parch;x.fillRect(0,0,W,H);
  const r=rng(seed*7+3);
  const lo=document.createElement("canvas");lo.width=64;lo.height=44;const lx=lo.getContext("2d");const id=lx.createImageData(64,44);
  for(let i=0;i<id.data.length;i+=4){const v=r()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}
  lx.putImageData(id,0,0);
  x.globalAlpha=0.10;x.globalCompositeOperation="multiply";x.imageSmoothingEnabled=true;x.drawImage(lo,0,0,W,H);
  x.globalCompositeOperation="source-over";x.globalAlpha=1;
  const g=x.createImageData(W,H);const d=g.data;
  for(let i=0;i<d.length;i+=4){const v=(r()-0.5)*16;d[i]=d[i+1]=d[i+2]=v<0?0:255;d[i+3]=Math.abs(v)}
  const gc=document.createElement("canvas");gc.width=W;gc.height=H;gc.getContext("2d").putImageData(g,0,0);x.drawImage(gc,0,0);
  const vg=x.createRadialGradient(W/2,H/2,H*0.45,W/2,H/2,W*0.62);
  vg.addColorStop(0,"rgba(110,70,30,0)");vg.addColorStop(1,"rgba(110,70,30,0.42)");x.fillStyle=vg;x.fillRect(0,0,W,H);
  return c;
}

/* ---------- cadres ---------- */
const FRAME_FR={simple:"Double filet",enluminure:"Enluminure",reglure:"Réglure de manuscrit",gradue:"Cartographe (bande graduée)"};
const ILL={gold:"#C79A35",gold2:"#E6C064",goldD:"#7A5517",red:"#B3343C",green:"#4F8A3C",blue:"#3D6DB3",rose:"#C9677A",olive:"#7C8A3A",white:"#FBF3E2"};
function drawFrame(x,W,H){
  const st=doc.frameStyle||"simple";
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
const FRAME_IMG={};function frameImg(n){let im=FRAME_IMG[n];if(!im){im=new Image();im.onload=()=>render();im.src="sprites/cadres/"+n+".png";FRAME_IMG[n]=im}return im.complete&&im.naturalWidth?im:null}
// tuile en miroir alternée : continuité parfaite aux raccords
function tileMirror(x,im,sx,sy,sw,sh,dx,dy,len,th,vertical){
  const tl=vertical?sh*th/sw:sw*th/sh;let p=0,k=0;
  while(p<len){const L=Math.min(tl,len-p),f=L/tl;x.save();
    if(!vertical){x.translate(dx+p+(k%2?L:0),dy);if(k%2)x.scale(-1,1);x.drawImage(im,sx,sy,sw*f,sh,0,0,L,th)}
    else{x.translate(dx,dy+p+(k%2?L:0));if(k%2)x.scale(1,-1);x.drawImage(im,sx,sy,sw,sh*f,0,0,th,L)}
    x.restore();p+=tl;k++}}
function drawChevalierFrame(x,W,H){
  const im=frameImg("chevalier");if(!im)return;const sw=im.naturalWidth,sh=im.naturalHeight,c=200,d=200;
  // coins
  x.drawImage(im,0,0,c,c,0,0,d,d);x.drawImage(im,sw-c,0,c,c,W-d,0,d,d);x.drawImage(im,0,sh-c,c,c,0,H-d,d,d);x.drawImage(im,sw-c,sh-c,c,c,W-d,H-d,d,d);
  // côtés en tuiles miroir
  tileMirror(x,im,c,0,sw-2*c,c,d,0,W-2*d,d,false);tileMirror(x,im,c,sh-c,sw-2*c,c,d,H-d,W-2*d,d,false);
  tileMirror(x,im,0,c,c,sh-2*c,0,d,H-2*d,d,true);tileMirror(x,im,sw-c,c,c,sh-2*c,W-d,d,H-2*d,d,true);
}
function drawFriseFrame(x,W,H){
  const fr=frameImg("frise"),bg=frameImg("bouquet-g"),bd=frameImg("bouquet-d");if(!fr||!bg||!bd)return;
  const th=46,o=14,sw=fr.naturalWidth,sh=fr.naturalHeight;
  x.save();x.strokeStyle="rgba(150,40,28,.3)";x.lineWidth=1;x.strokeRect(o+th+10,o+th+10,W-2*(o+th+10),H-2*(o+th+10));x.restore();
  tileMirror(x,fr,0,0,sw,sh,o,o,W-2*o,th,false);
  x.save();x.translate(0,H);x.scale(1,-1);tileMirror(x,fr,0,0,sw,sh,o,o,W-2*o,th,false);x.restore();
  // côtés : même frise tournée
  x.save();x.translate(o+th,o);x.rotate(Math.PI/2);tileMirror(x,fr,0,0,sw,sh,0,0,H-2*o,th,false);x.restore();
  x.save();x.translate(W-o-th,H-o);x.rotate(-Math.PI/2);tileMirror(x,fr,0,0,sw,sh,0,0,H-2*o,th,false);x.restore();
  // bouquets d'angle
  const bh=210,bwg=bg.naturalWidth*bh/bg.naturalHeight,bwd=bd.naturalWidth*bh/bd.naturalHeight;
  x.save();x.translate(0,0);x.scale(1,-1);x.drawImage(bg,0,-bh,bwg,bh);x.restore();
  x.save();x.scale(1,-1);x.drawImage(bd,W-bwd,-bh,bwd,bh);x.restore();
  x.drawImage(bg,0,H-bh,bwg,bh);x.drawImage(bd,W-bwd,H-bh,bwd,bh);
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
