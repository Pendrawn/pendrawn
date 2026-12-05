/* Pendrawn editor — Colour picker, confirmation dialog, duplicate / clear all / delete. */
/* ---------- sélecteur de couleur maison (s'ouvre à gauche du bouton, reste dans la fenêtre) ---------- */
const CP_SETS={tinct:["#96281C","#C0392B","#2B4C7E","#3E6FA8","#2F6B3A","#4E8A4A","#B8902A","#D9B44A","#3A2618","#6B4A2E","#6A2C5E","#C26A1E","#000000","#5A5A5A","#FFFFFF"],
 lavis:["#788458","#2E4222","#745030","#C4923E","#30766F","#4E7096","#5E7F6A","#3F6B5A","#8A9A5B","#6B8E7F","#9C6B3C","#A0522D","#7D5BA6","#8C2F2F","#5A5A5A"],
 fond:["#ECE0C4","#F4EEDC","#E2CFA4","#D9BF8E","#DAD6CC","#DCE3CF","#F2E6CC","#E8D9B5","#D8C39A","#CDB38A","#E6E1D3","#D3DCE0","#E4D3C8","#D6D9C2","#C9C2B0"]};
function cpField(id,val,set,title){return `<input type="hidden" id="${id}" value="${val}"><button type="button" class="cpBtn" data-cp="${id}" data-set="${set}" title="${title||"Choisir la couleur"}" aria-label="${title||"Choisir la couleur"}" style="flex:none;width:44px;min-height:30px;background:${val};border:1px solid var(--line)"></button>`}
const hex2hsl=h=>{const n=parseInt(h.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let hh=0,ss=0;if(mx!==mn){const d=mx-mn;ss=l>.5?d/(2-mx-mn):d/(mx+mn);hh=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;hh*=60}return [Math.round(hh),Math.round(ss*100),Math.round(l*100)]};
const hsl2hex=(h,s2,l)=>{s2/=100;l/=100;const k=n=>(n+h/30)%12,a=s2*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return "#"+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,"0")).join("").toUpperCase()};
function openPicker(btn){document.getElementById("cpPop")?.remove();const id=btn.dataset.cp,inp=()=>document.getElementById(id),cur=(inp()?.value||"#ECE0C4").toUpperCase();
  const set=(v,live)=>{v=v.toUpperCase();const i=inp();if(!i)return;i.value=v;document.querySelectorAll(`.cpBtn[data-cp="${id}"]`).forEach(b=>b.style.background=v);sw.style.background=v;hx.value=v;if(!live)i.dispatchEvent(new Event("input",{bubbles:true}))};
  const p=document.createElement("div");p.id="cpPop";p.setAttribute("role","dialog");p.setAttribute("aria-label","Choisir une couleur");
  p.style.cssText="position:fixed;z-index:9999;width:232px;padding:10px;background:var(--panel,#f3ead6);border:1px solid var(--line,#b9a37c);border-radius:6px;box-shadow:0 6px 22px rgba(0,0,0,.3);font-size:13px";
  const [h0,s0,l0]=hex2hsl(cur);
  p.innerHTML=`<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-bottom:8px">${(CP_SETS[btn.dataset.set]||CP_SETS.tinct).map(c=>`<button type="button" data-c="${c}" title="${c}" style="height:26px;min-height:0;padding:0;background:${c};border:1px solid rgba(0,0,0,.25)"></button>`).join("")}</div>
   <label style="display:block">Teinte<input data-k="h" type="range" min="0" max="359" value="${h0}" style="width:100%"></label><label style="display:block">Saturation<input data-k="s" type="range" min="0" max="100" value="${s0}" style="width:100%"></label><label style="display:block">Luminosité<input data-k="l" type="range" min="0" max="100" value="${l0}" style="width:100%"></label>
   <div style="display:flex;gap:6px;align-items:center;margin-top:6px"><span class="sw" style="width:28px;height:28px;border:1px solid var(--line,#b9a37c);border-radius:3px;flex:none"></span><input class="hx" type="text" maxlength="7" style="flex:1;min-width:0;font-family:monospace"><button type="button" class="ok" style="flex:none">OK</button></div>`;
  document.body.appendChild(p);const sw=p.querySelector(".sw"),hx=p.querySelector(".hx");sw.style.background=cur;hx.value=cur;
  const b=btn.getBoundingClientRect(),ph=p.offsetHeight;p.style.left=Math.max(6,b.left-p.offsetWidth-8)+"px";p.style.top=Math.max(6,Math.min(innerHeight-ph-6,b.top+b.height/2-ph/2))+"px";
  const fromSl=live=>{const g=k=>+p.querySelector(`[data-k="${k}"]`).value;set(hsl2hex(g("h"),g("s"),g("l")),live)};
  p.querySelectorAll("[data-k]").forEach(r=>{r.oninput=()=>fromSl(true);r.onchange=()=>fromSl(false)});
  p.querySelectorAll("[data-c]").forEach(c=>c.onclick=()=>{set(c.dataset.c);const [h,s2,l]=hex2hsl(c.dataset.c);p.querySelector('[data-k="h"]').value=h;p.querySelector('[data-k="s"]').value=s2;p.querySelector('[data-k="l"]').value=l});
  hx.onchange=()=>{if(/^#[0-9a-f]{6}$/i.test(hx.value))set(hx.value)};
  const close=()=>{p.remove();removeEventListener("pointerdown",out,true);removeEventListener("keydown",esc,true)},out=e=>{if(!p.contains(e.target)&&!e.target.closest(".cpBtn"))close()},esc=e=>{if(e.key==="Escape"){e.stopPropagation();close()}};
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
