/* Pendrawn editor — Brush, mouse and keyboard interaction. */
/* ---------- pinceau ---------- */
function spacing(c){return ((PROC[c]?PROC[c].box[0]:spriteSize(c,0)[0])*DEF_SCALE[c])*0.55*(1.6-opt.density/10)}
// variants left out of the brush (still available one by one in the Place tool): small stones in a row
const BRUSH_SKIP={rocher:[5],rocher_plan:[7]};
function brushAt(p){
  const c=opt.brushCat,sp=spacing(c),n=(manifest[c]||[]).length,ok0=[...Array(n).keys()].filter(i=>!(BRUSH_SKIP[c]||[]).includes(i)),okF=ok0.filter(i=>viewOk(c,i)),ok=okF.length?okF:ok0,tries=Math.ceil(opt.density*0.8)+1;let added=false;
  for(let k=0;k<tries;k++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*opt.radius,q=[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r];
    if(q[0]<30||q[0]>W-30||q[1]<40||q[1]>H-30)continue;
    if(doc.syms.some(s=>LAYER(s.c)===LAYER(c)&&dist([s.x,s.y],q)<sp*(s.c===c?1:0.8)))continue;
    {const ii=ok[Math.floor(Math.random()*ok.length)];doc.syms.push({c,i:ii,x:Math.round(q[0]),y:Math.round(q[1]),s:+(defScale(c,ii)*(0.85+Math.random()*0.3)).toFixed(2),f:Math.random()<0.5});added=true}}
  return added;
}
function washAt(p){const c=opt.washColor;if(opt.washErase){const n=doc.washes.length;doc.washes=doc.washes.filter(w=>dist([w.x,w.y],p)>opt.radius*.8);return n!==doc.washes.length}
  if(doc.washes.some(w=>(w.c||"vert")===c&&dist([w.x,w.y],p)<opt.radius*.45))return false;doc.washes.push({x:Math.round(p[0]),y:Math.round(p[1]),r:Math.round(opt.radius),c});return true}
function eraseAt(p){const n0=doc.syms.length+doc.washes.length;doc.syms=doc.syms.filter(s=>dist([s.x,s.y],p)>opt.radius);doc.washes=doc.washes.filter(w=>dist([w.x,w.y],p)>opt.radius);return n0!==doc.syms.length+doc.washes.length}

// a free-hand stroke becomes a symbol "dessin", on top of the others (z above the highest)
function addDessin(P){let a=1e9,c=-1e9,d=-1e9;for(const [x,y] of P){if(x<a)a=x;if(x>c)c=x;if(y>d)d=y}
  const x=Math.round((a+c)/2),y=Math.round(d),z=Math.max(0,...doc.syms.map(s=>s.z||0))+1;
  commit();doc.syms.push({c:"dessin",i:0,x,y,s:1,f:false,z,col:opt.drawCol,w:opt.drawW,pts:P.map(([px,py])=>[Math.round((px-x)*10)/10,Math.round((py-y)*10)/10])});render();updUndo()}
/* ---------- interaction ---------- */
let drag=null;
view.addEventListener("pointerdown",e=>{
  view.setPointerCapture(e.pointerId);const p=toMap(e);
  if(e.button===1||e.button===2||e.altKey||spaceDown){drag={pan:true,x:e.clientX,y:e.clientY,vx:viewT.x,vy:viewT.y};return}
  if(tool==="select"){const h=e.shiftKey?null:hit(p);
    if(!e.shiftKey&&sel&&sel.kind==="multi"&&sel.items.some(it=>{const b=selBox(it);return b&&inBox(p,[b[0]-6,b[1]-6,b[2]+6,b[3]+6])})){commit();drag={sel:true,p0:p,orig:selPos(sel)};paint();return}
    if(h){sel=h;commit();drag={sel:true,p0:p,orig:selPos(sel)}}else{sel=null;drag={rect:true,p0:p,p1:p}}panel();paint();return}
  if(tool==="symbol"||tool==="decor"){commit();const cc=tool==="decor"?opt.decCat:opt.symCat,ii=tool==="decor"?opt.decIdx:opt.symIdx;const s={c:cc,i:ii,x:Math.round(p[0]),y:Math.round(p[1]),s:defScale(cc,ii),f:false};doc.syms.push(s);sel={kind:"sym",ref:s};render();panel();return}
  if(tool==="brush"){commit();brushAt(p);drag={brush:true};render();return}
  if(tool==="erase"){commit();eraseAt(p);drag={erase:true};render();return}
  if(tool==="wash"){commit();washAt(p);drag={wash:true};render();return}
  if(tool==="dessin"){drag={dessin:[[p[0],p[1]]]};paint();return}
  if(tool==="bridge"){const r=riverAt(p,140);if(!r){toast("Cliquer sur une rivière pour y poser un pont.");return}commit();const b={x:Math.round(r.x),y:Math.round(r.y),a:Math.round(r.a),len:Math.round(r.hw*2+34),w:opt.bridgeW,st:opt.bridgeSt};doc.bridges.push(b);sel={kind:"bridge",ref:b};render();panel();return}
  if(tool==="label"){commit();const l={t:"Nouveau nom",x:Math.round(p[0]),y:Math.round(p[1]),size:opt.labelSize,f:opt.labelFont,a:0,red:false};doc.labels.push(l);sel={kind:"label",ref:l};render();panel();setTimeout(()=>{const i=$("lblText");if(i){i.focus();i.select()}},30);return}
  if(["river","road","border","lake","earth","relief"].includes(tool)){
    if(!drawing)drawing={kind:tool,pts:[]};
    if(e.detail>=2&&drawing.pts.length>=2){finishLine();return}
    drawing.pts.push([Math.round(p[0]),Math.round(p[1])]);paint();
  }
});
view.addEventListener("pointermove",e=>{
  const p=toMap(e);hover=p;
  if(drag&&drag.pan){viewT.x=drag.vx+e.clientX-drag.x;viewT.y=drag.vy+e.clientY-drag.y;paint();return}
  if(drag&&drag.rect){drag.p1=p;paint();return}
  if(drag&&drag.sel){moveSel(sel,drag.orig,p[0]-drag.p0[0],p[1]-drag.p0[1]);render();return}
  if(drag&&drag.brush){if(brushAt(p))render();else paint();return}
  if(drag&&drag.erase){if(eraseAt(p))render();else paint();return}
  if(drag&&drag.wash){if(washAt(p))render();else paint();return}
  if(drag&&drag.dessin){const P=drag.dessin;if(dist(P[P.length-1],p)>=1.5/viewT.s)P.push([p[0],p[1]]);paint();return}
  if(cpPicking){paint();return}
  if(tool==="select"&&!drag){const h=hit(p),hl=h&&h.kind==="line"&&h.v<0&&!(sel&&sel.ref===h.ref)?h:null;view.style.cursor=h?"pointer":"";if((hl&&hl.ref)!==(hoverLine&&hoverLine.ref)){hoverLine=hl;paint()}}
  if(tool==="brush"||tool==="erase"||tool==="wash"||tool==="dessin"||drawing)paint();
});
view.addEventListener("pointerup",()=>{if(drag&&drag.dessin){const P=drag.dessin;drag=null;addDessin(P);return}if(drag&&drag.rect){const d=drag;drag=null;if(dist(d.p0,d.p1)>4/viewT.s)sel=rectSelect(d.p0,d.p1);panel();paint();return}if(drag&&(drag.sel||drag.brush||drag.erase||drag.wash))updUndo();drag=null});
view.addEventListener("pointerleave",()=>{hover=null;paint()});
view.addEventListener("contextmenu",e=>e.preventDefault());
// rotate the selection by d degrees: symbols, compass rose, texts (texts are limited to ±90°).
// Successive small turns (wheel, arrow keys) make a single undo step.
let rotT=0;
function rotateSel(d){
  if(!sel)return false;
  const its=(sel.kind==="multi"?sel.items:[sel]).filter(i=>i.kind==="sym"||i.kind==="compass"||i.kind==="label");if(!its.length)return false;
  if(Date.now()-rotT>600)commit();rotT=Date.now();
  const turn=v=>((v||0)+d+540)%360-180;
  its.forEach(i=>{if(i.kind==="compass")doc.compass.r=turn(doc.compass.r);else if(i.kind==="label")i.ref.a=Math.max(-90,Math.min(90,(i.ref.a||0)+d));else i.ref.r=turn(i.ref.r)});
  render();panel();updUndo();return true}
view.addEventListener("wheel",e=>{e.preventDefault();if(e.shiftKey&&rotateSel((e.deltaY||e.deltaX)>0?5:-5))return;const r=view.getBoundingClientRect();zoomAt(e.deltaY<0?1.15:1/1.15,e.clientX-r.left,e.clientY-r.top)},{passive:false});
function selPos(s){if(s.kind==="multi")return s.items.map(selPos);if(s.kind==="wash")return [s.ref.x,s.ref.y];if(s.kind==="sym"||s.kind==="label"||s.kind==="bridge")return [s.ref.x,s.ref.y];if(s.kind==="blason")return [doc.blason.x,doc.blason.y];if(s.kind==="cartouche")return [doc.cartouche.x,doc.cartouche.y];if(s.kind==="compass")return [doc.compass.x,doc.compass.y];if(s.kind==="echelle")return [doc.echelle.x,doc.echelle.y];
  if(s.kind==="line")return s.v>=0?[...s.ref.pts[s.v]]:s.ref.pts.map(q=>[...q])}
function moveSel(s,o,dx,dy){
  if(s.kind==="multi"){s.items.forEach((it,i)=>moveSel(it,o[i],dx,dy));return}
  if(s.kind==="wash"){s.ref.x=Math.round(o[0]+dx);s.ref.y=Math.round(o[1]+dy);return}
  if(s.kind==="sym"||s.kind==="label"||s.kind==="bridge"){s.ref.x=Math.round(o[0]+dx);s.ref.y=Math.round(o[1]+dy)}
  else if(s.kind==="blason"){doc.blason.x=o[0]+dx;doc.blason.y=o[1]+dy}else if(s.kind==="cartouche"){doc.cartouche.x=o[0]+dx;doc.cartouche.y=o[1]+dy}else if(s.kind==="compass"){doc.compass.x=o[0]+dx;doc.compass.y=o[1]+dy}else if(s.kind==="echelle"){doc.echelle.x=Math.round(o[0]+dx);doc.echelle.y=Math.round(o[1]+dy)}
  else if(s.kind==="line"){if(s.v>=0)s.ref.pts[s.v]=[Math.round(o[0]+dx),Math.round(o[1]+dy)];else s.ref.pts=o.map(q=>[Math.round(q[0]+dx),Math.round(q[1]+dy)])}
}
function finishLine(){
  if(!drawing)return;const d=drawing;drawing=null;
  const need=(d.kind==="border"||d.kind==="lake"||d.kind==="relief"||(d.kind==="earth"&&opt.earthCl))?3:2,ok=d.pts.length>=need;
  if(ok){commit();if(d.kind==="river")doc.rivers.push({pts:d.pts,w0:opt.lineWidth0,w1:opt.lineWidth1});if(d.kind==="road")doc.roads.push({pts:d.pts,k:opt.roadKind});if(d.kind==="relief")doc.relief.push({pts:d.pts,n:opt.relN,irr:opt.relIrr,t:opt.relT,sl:opt.relSl});if(d.kind==="earth")doc.earth.push({pts:d.pts,k:opt.earthKind,w:opt.earthW,sd:opt.earthSide,cl:opt.earthCl,dn:opt.earthDen});if(d.kind==="border")(doc.borders=doc.borders||[]).push({pts:d.pts,mk:opt.borderMk,ev:opt.borderEv,col:opt.borderCol});if(d.kind==="lake"){doc.lakes=doc.lakes||[];doc.lakes.push(Object.assign({pts:d.pts,k:opt.lakeKind},opt.lakeReeds!=null?{rd:opt.lakeReeds}:{}))}}
  else toast(TF("Tracé trop court : il faut au moins {1} points.",need));
  render();
}
let spaceDown=false;
addEventListener("keydown",e=>{
  if(e.target.matches("textarea,select,input:not([type=range]):not([type=checkbox]):not([type=color])"))return;
  if(e.target.matches("input")&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.length===1)e.target.blur();
  if(e.code==="Space"){spaceDown=true;e.preventDefault()}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"){e.preventDefault();e.shiftKey?doRedo():doUndo()}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="y"){e.preventDefault();doRedo()}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="d"){e.preventDefault();duplicateSel()}
  else if((e.key==="PageUp"||e.key==="PageDown")&&sel){e.preventDefault();restack(e.key==="PageUp"?(e.shiftKey?"top":"up"):(e.shiftKey?"bottom":"down"))}
  else if((e.key==="ArrowLeft"||e.key==="ArrowRight")&&sel&&!e.target.matches("input[type=range]")){if(rotateSel((e.key==="ArrowRight"?1:-1)*(e.shiftKey?15:5)))e.preventDefault()}
  else if(e.key==="Enter")finishLine();
  else if(e.key==="Escape"){drawing=null;sel=null;panel();paint()}
  else if(e.key==="Delete"||e.key==="Backspace")deleteSel();
  else{const t=TOOLS.find(t=>t.key===e.key.toLowerCase());if(t&&toolShown(t.id))setTool(t.id)}
});
addEventListener("keyup",e=>{if(e.code==="Space")spaceDown=false});
