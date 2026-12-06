/* Pendrawn editor — Colour picker, confirmation dialog, duplicate / clear all / delete. */
let cpPicking=false;   // the colour picker's eyedropper is on (the map tools ignore the clicks)
/* ---------- sélecteur de couleur maison (s'ouvre à gauche du bouton, reste dans la fenêtre) ---------- */
const CP_SETS={tinct:["#96281C","#C0392B","#2B4C7E","#3E6FA8","#2F6B3A","#4E8A4A","#B8902A","#D9B44A","#3A2618","#6B4A2E","#6A2C5E","#C26A1E","#000000","#5A5A5A","#FFFFFF"],
 dessin:["#3A2618","#000000","#96281C","#C0392B","#2E4222","#4E7096","#30766F","#C4923E","#745030","#7D5BA6","#5A5A5A","#ECE0C4","#FFFFFF","#1E3A5F","#8C2F2F"],
 lavis:["#788458","#2E4222","#745030","#C4923E","#30766F","#4E7096","#5E7F6A","#3F6B5A","#8A9A5B","#6B8E7F","#9C6B3C","#A0522D","#7D5BA6","#8C2F2F","#5A5A5A"],
 fond:["#ECE0C4","#F4EEDC","#E2CFA4","#D9BF8E","#DAD6CC","#DCE3CF","#F2E6CC","#E8D9B5","#D8C39A","#CDB38A","#E6E1D3","#D3DCE0","#E4D3C8","#D6D9C2","#C9C2B0"]};
function cpField(id,val,set,title){return `<input type="hidden" id="${id}" value="${val}"><button type="button" class="cpBtn" data-cp="${id}" data-set="${set}" title="${title||"Choisir la couleur"}" aria-label="${title||"Choisir la couleur"}" style="flex:none;width:44px;min-height:30px;background:${val};border:1px solid var(--line)"></button>`}
const hex2hsv=h=>{const n=parseInt(h.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),d=mx-Math.min(r,g,b);let hh=0;if(d){hh=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;hh*=60}return [hh,mx?d/mx:0,mx]};
const hsv2hex=(h,s2,v)=>{const f=n=>{const k=(n+h/60)%6;return v-v*s2*Math.max(0,Math.min(k,4-k,1))};return "#"+[f(5),f(3),f(1)].map(x=>Math.round(x*255).toString(16).padStart(2,"0")).join("").toUpperCase()};
// colour picker: swatches, a saturation × brightness square, a hue slider, the hex code
function openPicker(btn){document.getElementById("cpPop")?.remove();const id=btn.dataset.cp,inp=()=>document.getElementById(id),cur=(inp()?.value||"#ECE0C4").toUpperCase();
  let [H,S,V]=hex2hsv(cur);
  const p=document.createElement("div");p.id="cpPop";p.setAttribute("role","dialog");p.setAttribute("aria-label","Choisir une couleur");
  p.style.cssText="position:fixed;z-index:9999;width:232px;padding:10px;background:var(--panel,#f3ead6);border:1px solid var(--line,#b9a37c);border-radius:6px;box-shadow:0 6px 22px rgba(0,0,0,.3);font-size:13px";
  p.innerHTML=`<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-bottom:8px">${(CP_SETS[btn.dataset.set]||CP_SETS.tinct).map(c=>`<button type="button" data-c="${c}" title="${c}" style="height:26px;min-height:0;padding:0;background:${c};border:1px solid rgba(0,0,0,.25)"></button>`).join("")}</div>
   <div class="sq" style="position:relative;height:130px;border-radius:3px;cursor:crosshair;touch-action:none;background:linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,transparent)"><span class="dot" style="position:absolute;width:12px;height:12px;margin:-7px 0 0 -7px;border:2px solid #fff;border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.6);pointer-events:none"></span></div>
   <input class="hue" type="range" min="0" max="359" aria-label="Teinte" title="Teinte" style="width:100%;margin-top:8px;appearance:none;-webkit-appearance:none;height:12px;border-radius:6px;background:linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)">
   <div style="display:flex;gap:6px;align-items:center;margin-top:8px"><span class="sw" style="width:28px;height:28px;border:1px solid var(--line,#b9a37c);border-radius:3px;flex:none"></span><input class="hx" type="text" maxlength="7" style="flex:1;min-width:0;font-family:monospace"><button type="button" class="pip" title="Pipette : prendre une couleur sur la carte" aria-label="Pipette : prendre une couleur sur la carte" aria-pressed="false" style="flex:none;padding:0 6px"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6.5l2.2-2.2a2.4 2.4 0 0 1 3.4 3.4l-2.2 2.2"/><path d="M12.5 5.5l6 6"/><path d="M14.5 8.5L6 17l-.5 2.5-1.5 1.5M6 17l-1 3 3-1 8.5-8.5"/></svg></button><button type="button" class="ok" style="flex:none">OK</button></div>`;
  document.body.appendChild(p);const sw=p.querySelector(".sw"),hx=p.querySelector(".hx"),sq=p.querySelector(".sq"),dot=p.querySelector(".dot"),hue=p.querySelector(".hue");
  const show=()=>{sq.style.backgroundColor=hsv2hex(H,1,1);dot.style.left=S*100+"%";dot.style.top=(1-V)*100+"%";hue.value=Math.round(H)};
  const set=(v,live)=>{v=v.toUpperCase();const i=inp();if(!i)return;i.value=v;document.querySelectorAll(`.cpBtn[data-cp="${id}"]`).forEach(b=>b.style.background=v);sw.style.background=v;hx.value=v;if(!live)i.dispatchEvent(new Event("input",{bubbles:true}))};
  const fromHsv=live=>{show();set(hsv2hex(H,S,V),live)},fromHex=v=>{[H,S,V]=hex2hsv(v);show();set(v)};
  sw.style.background=cur;hx.value=cur;show();
  const b=btn.getBoundingClientRect(),ph=p.offsetHeight;p.style.left=Math.max(6,b.left-p.offsetWidth-8)+"px";p.style.top=Math.max(6,Math.min(innerHeight-ph-6,b.top+b.height/2-ph/2))+"px";
  const pick=e=>{const r=sq.getBoundingClientRect();S=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));V=Math.max(0,Math.min(1,1-(e.clientY-r.top)/r.height))};
  sq.onpointerdown=e=>{sq.setPointerCapture(e.pointerId);pick(e);fromHsv(true);sq.onpointermove=ev=>{pick(ev);fromHsv(true)};sq.onpointerup=()=>{sq.onpointermove=sq.onpointerup=null;fromHsv(false)}};
  hue.oninput=()=>{H=+hue.value;fromHsv(true)};hue.onchange=()=>{H=+hue.value;fromHsv(false)};
  p.querySelectorAll("[data-c]").forEach(c=>c.onclick=()=>fromHex(c.dataset.c));
  hx.onchange=()=>{if(/^#[0-9a-f]{6}$/i.test(hx.value))fromHex(hx.value)};
  // eyedropper: the next click on the map takes the colour of the rendered map at that point (3 × 3 pixels averaged)
  // stays on, click after click, until OK, Escape or a new click on its button
  const pip=p.querySelector(".pip");let picking=false;
  const pipOff=()=>{picking=cpPicking=false;pip.setAttribute("aria-pressed","false");pip.style.outline="";view.style.cursor=prevCur};let prevCur="";
  pip.onclick=()=>{if(picking){pipOff();return}picking=cpPicking=true;prevCur=view.style.cursor;view.style.cursor="crosshair";pip.setAttribute("aria-pressed","true");pip.style.outline="2px solid var(--red,#96281C)";toast("Cliquer sur la carte pour y prendre une couleur. Échap pour annuler.")};
  const take=e=>{if(!picking||e.target!==view)return;e.preventDefault();e.stopImmediatePropagation();
    const q=toMap(e),x=Math.max(1,Math.min(map.width-2,Math.round(q[0]))),y=Math.max(1,Math.min(map.height-2,Math.round(q[1])));  // (H is the hue here)
    try{const d=mctx.getImageData(x-1,y-1,3,3).data;let r=0,g=0,b2=0;for(let i=0;i<36;i+=4){r+=d[i];g+=d[i+1];b2+=d[i+2]}
      fromHex("#"+[r,g,b2].map(v=>Math.round(v/9).toString(16).padStart(2,"0")).join(""))}
    catch(_){toast("Impossible de lire la couleur : une image de la carte vient d’un autre site qui ne l’autorise pas.")}
    paint()};
  const close=()=>{if(picking)pipOff();p.remove();removeEventListener("pointerdown",out,true);removeEventListener("pointerdown",take,true);removeEventListener("keydown",esc,true)},out=e=>{if(picking)return;if(!p.contains(e.target)&&!e.target.closest(".cpBtn"))close()},esc=e=>{if(e.key==="Escape"){e.stopPropagation();if(picking)pipOff();else close()}};
  addEventListener("pointerdown",take,true);
  p.querySelector(".ok").onclick=close;setTimeout(()=>{addEventListener("pointerdown",out,true);addEventListener("keydown",esc,true)},0)}
document.addEventListener("click",e=>{const b=e.target.closest(".cpBtn");if(b){e.preventDefault();e.stopPropagation();if(document.getElementById("cpPop")?.dataset.for===b.dataset.cp){document.getElementById("cpPop").remove();return}openPicker(b);document.getElementById("cpPop").dataset.for=b.dataset.cp}},true);
const ED_VER=PD_VERSION;   // set by boot.js from index.html (js/boot.js?v=…)
const HELP_HTML=PD_TEXTS.help;   // lang/help.fr.html or lang/help.en.html
function askConfirm(msg,okLabel,onOk){
  const old=document.getElementById("pdrAsk");if(old)old.remove();
  const d=document.createElement("div");d.id="pdrAsk";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
  d.style.cssText="position:fixed;inset:0;background:rgba(40,26,16,.35);display:flex;align-items:center;justify-content:center;z-index:50";
  d.innerHTML=`<div style="background:var(--panel,#f3ead6);color:var(--ink,#2e1f14);border:1px solid var(--line,#b9a47e);border-radius:8px;padding:18px 20px;max-width:380px;box-shadow:0 8px 30px rgba(0,0,0,.3)"><p style="margin:0 0 14px;font-size:16px">${msg}</p><div style="display:flex;gap:8px;justify-content:flex-end"><button data-a="no">Annuler (fermer la fenêtre)</button><button data-a="ok" class="primary">${okLabel}</button></div></div>`;
  const close=()=>{d.remove();removeEventListener("keydown",key,true)},key=e=>{if(e.key==="Escape"){e.stopPropagation();close()}};
  d.onclick=e=>{const a=e.target.closest("button")?.dataset.a;if(a==="ok"){close();onOk()}else if(a==="no"||e.target===d)close()};
  addEventListener("keydown",key,true);document.body.appendChild(d);d.querySelector('[data-a="ok"]').focus();
}
function duplicateSel(){
  if(!sel)return;const LK={river:"rivers",road:"roads",lake:"lakes",earth:"earth",relief:"relief",border:"borders"};const its=(sel.kind==="multi"?sel.items:[sel]).filter(i=>["sym","label","bridge","wash"].includes(i.kind)||(i.kind==="line"&&LK[i.lk]));
  if(!its.length){toast("Cet élément ne se duplique pas.");return}
  commit();const D=22,out=[];
  for(const it of its){const c=JSON.parse(JSON.stringify(it.ref,(k,v)=>k==="_box"?undefined:v));if(it.kind==="line"){c.pts=c.pts.map(q=>[q[0]+D,q[1]+D]);(doc[LK[it.lk]]=doc[LK[it.lk]]||[]).push(c);out.push({kind:"line",lk:it.lk,ref:c,v:-1});continue}c.x=Math.round(c.x+D);c.y=Math.round(c.y+D);
    ({sym:doc.syms,label:doc.labels,bridge:doc.bridges=doc.bridges||[],wash:doc.washes})[it.kind].push(c);out.push({kind:it.kind,ref:c})}
  sel=out.length===1?out[0]:{kind:"multi",items:out};render();panel();updUndo();toast(out.length>1?TF("{1} éléments dupliqués.",out.length):"Élément dupliqué.");
}
function clearAll(){askConfirm("Vider entièrement la carte ?<br><small>Le cartouche, la rose des vents et le blason restent. « Annuler » (Ctrl+Z) permet de revenir en arrière.</small>","Tout supprimer",doClearAll)}
function doClearAll(){
  commit();Object.assign(doc,{rivers:[],lakes:[],roads:[],earth:[],relief:[],bridges:[],borders:[],syms:[],labels:[],washes:[]});
  sel=null;drawing=null;render();panel();updUndo();toast("Carte vidée.");
}
function deleteSel(){
  if(!sel)return;
  if(sel.kind==="multi"){commit();sel.items.forEach(removeItem);sel=null;render();panel();updUndo();return}
  if(sel.kind==="wash"){commit();removeItem(sel);sel=null;render();panel();updUndo();return}
  commit();
  if(sel.kind==="sym")doc.syms.splice(doc.syms.indexOf(sel.ref),1);
  else if(sel.kind==="label")doc.labels.splice(doc.labels.indexOf(sel.ref),1);
  else if(sel.kind==="bridge")doc.bridges.splice(doc.bridges.indexOf(sel.ref),1);
  else if(sel.kind==="line"){if(sel.v>=0&&sel.ref.pts.length>(sel.lk==="border"||sel.lk==="lake"||sel.lk==="relief"||(sel.lk==="earth"&&sel.ref.cl)?3:2)){sel.ref.pts.splice(sel.v,1)}else{if(sel.lk==="river")doc.rivers.splice(doc.rivers.indexOf(sel.ref),1);if(sel.lk==="road")doc.roads.splice(doc.roads.indexOf(sel.ref),1);if(sel.lk==="earth")doc.earth.splice(doc.earth.indexOf(sel.ref),1);if(sel.lk==="relief")doc.relief.splice(doc.relief.indexOf(sel.ref),1);if(sel.lk==="border")doc.borders.splice(doc.borders.indexOf(sel.ref),1);if(sel.lk==="lake")doc.lakes.splice(doc.lakes.indexOf(sel.ref),1)}}
  else if(sel.kind==="blason")doc.blason.on=false;else if(sel.kind==="cartouche")doc.cartouche.on=false;else if(sel.kind==="compass")doc.compass.on=false;else if(sel.kind==="echelle")doc.echelle.on=false;
  sel=null;render();panel();updUndo();
}
