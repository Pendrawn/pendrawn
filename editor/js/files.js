/* Pendrawn editor — Open / save, image export. */
/* ---------- fichiers ---------- */
let downloads=null;
if(window.claude&&claude.use)claude.use("downloads").then(d=>{downloads=d}).catch(()=>{});
/* ---------- export de l'image : taille, recadrage, format ---------- */
function renderTo(s,x0,y0,w,h,o){const cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(w*s));cv.height=Math.max(1,Math.round(h*s));Object.assign(EXP,{cv,s,ox:-x0*s,oy:-y0*s});render(cv.getContext("2d"),o);EXP.cv=null;return cv}
function contentBox(noDeco){// compare la carte sans cadre au parchemin seul, en petit : tout ce qui diffère est du contenu
  const s=.25,a=renderTo(s,0,0,W,H,{noDeco}),b=document.createElement("canvas");b.width=a.width;b.height=a.height;const bx=b.getContext("2d");bx.drawImage(parchment,0,0,b.width,b.height);
  const A=a.getContext("2d").getImageData(0,0,a.width,a.height).data,B=bx.getImageData(0,0,b.width,b.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;
  for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){const i=(y*a.width+x)*4;if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>30){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  return x1<0?null:[x0/s,y0/s,(x1+1)/s,(y1+1)/s]}
async function exportDialog(onBlob,title,forScene){
  try{await exportDialog0(onBlob,title,forScene)}catch(e){console.error(e);toast("L’export a échoué : "+(e&&e.message||e))}}
async function exportDialog0(onBlob,title,forScene){
  const slow=setTimeout(()=>toast("Chargement des images…"),600);
  await loadSprites(doc.syms);
  await Promise.all(Object.values(PACK_IMG).filter(im=>!im.complete).map(im=>new Promise(r=>{im.addEventListener("load",r);im.addEventListener("error",r);setTimeout(r,8000)})));  // frames and initials of packs
  clearTimeout(slow);
  document.getElementById("pdrExp")?.remove();const prev=sel;sel=null;render();
  const st=(()=>{try{return JSON.parse(localStorage.getItem("pdr-export"))||{}}catch(e){return {}}})(),cfg=Object.assign({sc:100,crop:false,m:60,fr:true,deco:true,fmt:"webp"},st);
  let boxes;try{boxes={1:contentBox(false),0:contentBox(true)}}catch(e){console.error(e);if(e&&e.name==="SecurityError"){toast("Impossible de lire la carte pour l’exporter : une image vient d’un autre site qui ne l’autorise pas.");return}boxes={1:null,0:null}/* other error: no cropping, the dialog still opens */}let box=boxes[cfg.deco?1:0]||boxes[1];
  const d=document.createElement("div");d.id="pdrExp";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
  d.style.cssText="position:fixed;inset:0;background:rgba(40,26,16,.35);display:flex;align-items:center;justify-content:center;z-index:50";
  d.innerHTML=`<div style="background:var(--panel,#f3ead6);color:var(--ink,#2e1f14);border:1px solid var(--line,#b9a47e);border-radius:8px;padding:16px 20px;width:360px;box-shadow:0 8px 30px rgba(0,0,0,.3)">
   <h2 style="margin:0 0 10px">${title||"Exporter l’image"}</h2>
   <label for="xSc">Taille</label><select id="xSc">${[25,50,75,100,150,200].map(v=>`<option value="${v}"${v==cfg.sc?" selected":""}>${v} %${v===100?" (taille d’origine)":""}</option>`).join("")}</select>
   <label class="chk" style="margin-top:8px"><input id="xCrop" type="checkbox"${cfg.crop?" checked":""}${box?"":" disabled"}> Recadrer sur la partie dessinée</label>
   <div id="xCropOpt"><label for="xM">Marge autour : <span id="xMv">${cfg.m}</span> px</label><input id="xM" type="range" min="0" max="300" step="10" value="${cfg.m}" style="width:100%">
   <label class="chk"><input id="xFr" type="checkbox"${cfg.fr?" checked":""}> Cadre autour de la zone recadrée</label><label class="chk"><input id="xDeco" type="checkbox"${cfg.deco?" checked":""}> Garder cartouche, rose des vents, échelle et blason</label></div>
   <label for="xFmt" style="margin-top:8px${forScene?";display:none":""}">Format</label><select id="xFmt"${forScene?' style="display:none"':""}><option value="webp"${cfg.fmt==="webp"?" selected":""}>WebP (léger, pour Foundry)</option><option value="png"${cfg.fmt==="png"?" selected":""}>PNG (sans perte)</option><option value="jpeg"${cfg.fmt==="jpeg"?" selected":""}>JPEG</option></select>
   <p id="xInfo" class="note" style="margin:10px 0"></p>
   <div style="display:flex;gap:8px;justify-content:flex-end"><button data-a="no">Annuler (fermer la fenêtre)</button><button data-a="ok" class="primary">${forScene?"Appliquer":"Enregistrer"}</button></div>${forScene?`<p class="note" style="margin:8px 0 0">La scène prendra la taille de l’image ; les jetons, murs et lumières déjà posés ne sont pas déplacés.</p>`:""}</div>`;
  document.body.appendChild(d);const q=id=>d.querySelector("#"+id);
  const geom=()=>{box=boxes[q("xDeco").checked?1:0]||boxes[1];const crop=q("xCrop").checked&&box,m=+q("xM").value;let x0=0,y0=0,x1=W,y1=H;if(crop){x0=Math.max(0,box[0]-m);y0=Math.max(0,box[1]-m);x1=Math.min(W,box[2]+m);y1=Math.min(H,box[3]+m)}return {crop,x0,y0,w:x1-x0,h:y1-y0,s:+q("xSc").value/100}};
  const upd=()=>{const g=geom();q("xCropOpt").style.display=g.crop?"":"none";q("xMv").textContent=q("xM").value;q("xInfo").textContent=trMsg(`Image finale : ${Math.round(g.w*g.s)} × ${Math.round(g.h*g.s)} px`+(g.s>1?" — agrandie : traits plus fins et nets, mais les dessins des symboles ne gagnent pas en détail.":"")+(box?"":" (rien n’est encore dessiné : recadrage indisponible)"))};
  d.oninput=upd;d.onchange=upd;upd();
  const close=()=>{d.remove();removeEventListener("keydown",key,true);sel=prev;render()},key=e=>{if(e.key==="Escape"){e.stopPropagation();close()}};addEventListener("keydown",key,true);
  d.onclick=e=>{const a=e.target.closest("button")?.dataset.a;if(a==="no"||e.target===d){close();return}if(a!=="ok")return;
    const g=geom(),fmt=forScene?"webp":q("xFmt").value;try{localStorage.setItem("pdr-export",JSON.stringify({sc:+q("xSc").value,crop:q("xCrop").checked,m:+q("xM").value,fr:q("xFr").checked,deco:q("xDeco").checked,fmt}))}catch(err){}
    const o=g.crop?Object.assign({noDeco:!q("xDeco").checked},q("xFr").checked?{frame:true,fx:g.x0,fy:g.y0,fw:g.w,fh:g.h}:{}):(doc.frame?{frame:true,fx:0,fy:0,fw:W,fh:H}:{});
    const cv=renderTo(g.s,g.x0,g.y0,g.w,g.h,o);close();toast("Préparation de l’image…");
    try{cv.toBlob(b=>onBlob(b,fmt==="jpeg"?"jpg":fmt),"image/"+fmt,fmt==="png"?undefined:0.9)}catch(e){console.error(e);toast("Impossible de lire la carte pour l’exporter : une image vient d’un autre site qui ne l’autorise pas.")}}}
async function save(filename,data){
  if(downloads){try{await downloads.save({filename,data});toast("Fichier proposé : "+filename);return}catch(e){if(e&&e.code==="declined"){toast("Enregistrement annulé.");return}}}
  try{let W=window;try{if(window.parent&&window.parent!==window&&window.parent.document)W=window.parent}catch(e){}
    const blob=data instanceof Blob?data:new Blob([data],{type:/\.json$/.test(filename)?"application/json":"application/octet-stream"});
    const svf=W.foundry?.utils?.saveDataToFile??W.saveDataToFile;
    if(svf&&W!==window){await svf(blob,blob.type||"application/octet-stream",filename);toast("Téléchargement : "+filename);return}
    // ancre hors du document : les gestionnaires de clic de la page ne la voient pas
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;a.rel="noopener";
    a.dispatchEvent(new MouseEvent("click",{bubbles:false,cancelable:true,view:window}));setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast("Téléchargement : "+filename)}catch(e){toast("L'enregistrement n'est pas possible ici.")}
}
const slug=()=>doc.title.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"domaine";
$("bExport").onclick=()=>exportDialog((b,ext)=>save(slug()+"."+ext,b));
$("bSave").onclick=()=>{const clean=JSON.parse(JSON.stringify(doc,(k,v)=>k==="_box"?undefined:v));save(slug()+".json",JSON.stringify(clean,null,1))};
$("bOpen").onclick=()=>$("fileIn").click();
const cleanDoc=()=>JSON.parse(JSON.stringify(doc,(k,v)=>k==="_box"?undefined:v));
if(FAPI&&SCENE_ID){
  $("bSave").textContent="Enregistrer dans la scène";$("bExport").textContent="Appliquer à la scène";
  $("bDlJson").hidden=false;$("bDlImg").hidden=false;
  $("bDlJson").onclick=()=>save(slug()+".json",JSON.stringify(cleanDoc(),null,1));
  $("bDlImg").onclick=()=>exportDialog((b,ext)=>save(slug()+"."+ext,b),"Télécharger l’image");
  $("bSave").onclick=async()=>{try{await FAPI.saveMap(SCENE_ID,cleanDoc());toast("Carte enregistrée dans la scène.")}catch(e){toast(e.message||"Enregistrement impossible.")}};
  $("bExport").onclick=()=>exportDialog(async blob=>{const b=$("bExport");b.disabled=true;toast("Envoi de l'image à Foundry…");
    try{const url=await new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=rej;fr.readAsDataURL(blob)});await FAPI.applyMap(SCENE_ID,cleanDoc(),url);toast("Fond de la scène mis à jour.")}catch(e){toast(e.message||"Application impossible.")}
    b.disabled=false},"Appliquer à la scène",true);
}
$("fileIn").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!d||!Array.isArray(d.syms))throw 0;commit();doc=fixDoc(Object.assign(emptyDoc(),d));sel=null;render();panel();updUndo();toast("Carte ouverte : "+f.name)}catch(err){toast("Ce fichier n'est pas une carte de domaine.")}e.target.value=""};
$("bClear").onclick=clearAll;
$("bHelp").onclick=showHelp;
$("bGen").onclick=()=>{if(tool!=="gen")setTool("gen");generate()};
$("bUndo").onclick=doUndo;$("bRedo").onclick=doRedo;
$("zIn").onclick=()=>{const r=view.getBoundingClientRect();zoomAt(1.25,r.width/2,r.height/2)};$("zOut").onclick=()=>{const r=view.getBoundingClientRect();zoomAt(0.8,r.width/2,r.height/2)};$("zFit").onclick=fit;
new ResizeObserver(()=>paint()).observe($("stage"));
