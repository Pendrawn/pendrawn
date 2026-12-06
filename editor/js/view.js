/* Pendrawn editor — View (zoom, pan), selection, help window. */
/* ---------- vue : zoom et déplacement ---------- */
function fit(){const r=view.getBoundingClientRect();const s=Math.min((r.width-30)/W,(r.height-30)/H);viewT={s,x:(r.width-W*s)/2,y:(r.height-H*s)/2};paint()}
function zoomAt(f,cx,cy){const s=Math.min(3,Math.max(0.08,viewT.s*f));viewT.x=cx-(cx-viewT.x)*s/viewT.s;viewT.y=cy-(cy-viewT.y)*s/viewT.s;viewT.s=s;paint()}
function toMap(e){const r=view.getBoundingClientRect();return [(e.clientX-r.left-viewT.x)/viewT.s,(e.clientY-r.top-viewT.y)/viewT.s]}

/* ---------- sélection ---------- */
function hit(p){
  const u=1/viewT.s;
  if(sel&&sel.kind==="line")for(let i=0;i<sel.ref.pts.length;i++)if(dist(sel.ref.pts[i],p)<10*u)return {kind:"line",ref:sel.ref,lk:sel.lk,v:i};
  for(const b of (doc.bridges||[])){if(inBox(p,bridgeBox(b)))return {kind:"bridge",ref:b}}
  if(doc.blason&&doc.blason.on&&inBox(p,doc.blason._box))return {kind:"blason"};
  if(doc.compass.on&&inBox(p,doc.compass._box))return {kind:"compass"};
  if(doc.echelle&&doc.echelle.on&&doc.echelle._box&&inBox(p,doc.echelle._box))return {kind:"echelle"};
  if(doc.cartouche.on&&inBox(p,doc.cartouche._box))return {kind:"cartouche"};
  for(let i=doc.labels.length-1;i>=0;i--){const l=doc.labels[i],b=labelBox(l);if(Math.abs(p[0]-l.x)<b.w/2+4&&Math.abs(p[1]-l.y)<b.h/2+4)return {kind:"label",ref:l}}
  const ss=[...doc.syms].sort((a,b)=>zOrder(b,a));
  for(const s of ss){if(s.c==="dessin"?dessinHit(s,p):inBox(p,spriteBox(s)))return {kind:"sym",ref:s}}
  return lineHit(p);
  return null;
}
const isArea=L=>L.kind==="border"||L.kind==="lake"||L.kind==="relief"||(L.kind==="earth"&&L.ref.cl);
function lineHit(p){// 1) près d'un tracé ou d'un contour (tolérance en pixels écran) ; 2) à l'intérieur d'une aire fermée (la plus petite d'abord), sauf les limites du domaine
  const u=1/viewT.s,LS=allLines();let best=null;
  for(const L of LS){const line=spline(L.pts,isArea(L),10),tol=Math.max(L.kind==="river"?L.ref.w1:L.kind==="earth"&&!L.ref.cl?(L.ref.w||34)/2+4:0,12*u);let d=1e9;for(const q of line){const dd=dist(q,p);if(dd<d)d=dd}if(d<tol&&(!best||d<best.d))best={d,L}}
  if(best)return {kind:"line",ref:best.L.ref,lk:best.L.kind,v:-1};
  let area=null;for(const L of LS){if(!isArea(L)||L.kind==="border")continue;const poly=spline(L.pts,true,10);if(!inPoly(p,poly))continue;let A=0;for(let i=0,j=poly.length-1;i<poly.length;j=i++)A+=(poly[j][0]+poly[i][0])*(poly[j][1]-poly[i][1]);A=Math.abs(A);if(!area||A<area.A)area={A,L}}
  return area?{kind:"line",ref:area.L.ref,lk:area.L.kind,v:-1}:null}
function inBox(p,b){return b&&p[0]>=b[0]&&p[0]<=b[2]&&p[1]>=b[1]&&p[1]<=b[3]}
function rectSelect(a,b){
  const r=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])],inR=q=>inBox(q,r),items=[];
  doc.syms.forEach(s=>{if(inR([s.x,s.y]))items.push({kind:"sym",ref:s})});
  doc.labels.forEach(l=>{if(inR([l.x,l.y]))items.push({kind:"label",ref:l})});
  (doc.bridges||[]).forEach(x=>{if(inR([x.x,x.y]))items.push({kind:"bridge",ref:x})});
  allLines().forEach(L=>{if(L.pts.every(inR))items.push({kind:"line",ref:L.ref,lk:L.kind,v:-1})});
  doc.washes.forEach(w=>{if(inR([w.x,w.y]))items.push({kind:"wash",ref:w})});
  if(doc.blason&&doc.blason.on&&inR([doc.blason.x,doc.blason.y]))items.push({kind:"blason"});
  if(doc.cartouche.on&&inR([doc.cartouche.x,doc.cartouche.y]))items.push({kind:"cartouche"});
  if(doc.compass.on&&inR([doc.compass.x,doc.compass.y]))items.push({kind:"compass"});
  if(doc.echelle&&doc.echelle.on&&inR([doc.echelle.x,doc.echelle.y]))items.push({kind:"echelle"});
  return items.length===0?null:items.length===1?items[0]:{kind:"multi",items};
}
function removeItem(it){
  const out=(a,x)=>{const i=a.indexOf(x);if(i>=0)a.splice(i,1)};
  if(it.kind==="sym")out(doc.syms,it.ref);else if(it.kind==="label")out(doc.labels,it.ref);else if(it.kind==="bridge")out(doc.bridges,it.ref);else if(it.kind==="wash")out(doc.washes,it.ref);
  else if(it.kind==="line"){if(it.lk==="river")out(doc.rivers,it.ref);if(it.lk==="road")out(doc.roads,it.ref);if(it.lk==="earth")out(doc.earth,it.ref);if(it.lk==="relief")out(doc.relief,it.ref);if(it.lk==="lake")out(doc.lakes,it.ref);if(it.lk==="border")out(doc.borders,it.ref)}
  else if(it.kind==="blason")doc.blason.on=false;else if(it.kind==="cartouche")doc.cartouche.on=false;else if(it.kind==="compass")doc.compass.on=false;else if(it.kind==="echelle")doc.echelle.on=false;
}
function showHelp(){
  const old=document.getElementById("pdrHelp");if(old){old.remove();return}
  const d=document.createElement("div");d.id="pdrHelp";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","Mode d’emploi");
  d.style.cssText="position:fixed;inset:0;background:rgba(40,26,16,.35);display:flex;align-items:center;justify-content:center;z-index:50";
  d.innerHTML=`<div style="position:relative;background:var(--panel,#f3ead6);color:var(--ink,#2e1f14);border:1px solid var(--line,#b9a47e);border-radius:8px;max-width:640px;max-height:84vh;display:flex;flex-direction:column;box-shadow:0 8px 30px rgba(0,0,0,.3);font-size:15px;line-height:1.45">
  <button data-a="ok" title="Fermer (Échap)" aria-label="Fermer" style="position:absolute;top:8px;right:8px;min-width:32px;height:32px;padding:0;font-size:20px;line-height:1;z-index:1">×</button>
  <div style="overflow:auto;padding:6px 24px 18px">
  <style>#pdrHelp h3{margin:14px 0 4px;font-size:16px;color:var(--red,#96281c)}#pdrHelp ul{margin:0;padding-left:20px}#pdrHelp li{margin:2px 0}</style>
  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:2px 0 6px;padding-right:34px"><p class="note" style="margin:0;opacity:.7">${esc(TF("Pendrawn — version {1}",ED_VER))}</p><a href="https://ko-fi.com/tontione" target="_blank" rel="noopener" style="color:var(--red,#96281c)">Soutenir Pendrawn</a></div><div data-notr>${HELP_HTML}</div></div></div>`;
  const close=()=>{d.remove();removeEventListener("keydown",key,true)},key=e=>{if(e.key==="Escape"){e.stopPropagation();close()}};
  d.onclick=e=>{if(e.target===d||e.target.closest("[data-a=ok]"))close()};addEventListener("keydown",key,true);document.body.appendChild(d);d.querySelector("[data-a=ok]").focus({preventScroll:true});
}
