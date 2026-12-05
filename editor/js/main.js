/* Pendrawn editor — Start-up: load sprites and fonts, reopen the last map. */
/* ---------- démarrage ---------- */
(async()=>{
  try{manifest=await (await fetch("sprites/manifest.json")).json()}catch(e){toast("Impossible de charger les symboles.")}
  for(const c of Object.keys(PROC)){manifest[c]=[...Array.from({length:PROC[c].n},(_,i)=>({f:"",src:procThumb(c,i),set:"pendrawn"})),...(manifest[c]||[])]}
  await loadPacks();
  try{await Promise.all(['40px "Fell"','italic 40px "Fell"','40px "Fell SC"'].map(f=>document.fonts.load(f)))}catch(e){}
  let saved=null;
  if(FAPI&&SCENE_ID){try{saved=FAPI.loadMap(SCENE_ID)}catch(e){}if(!saved){const nm=(FAPI.sceneName(SCENE_ID)||"").replace(/^(domaine|seigneurie|fief|manoir|terres?|the\s+manor\s+of|manor\s+of|estate\s+of|rittergut|gut)\s+(de\s+|d['’]\s*|des\s+|du\s+)?/i,"").replace(/\s*\(.*\)\s*$/,"").trim();if(nm&&!/test/i.test(nm))gen.manor=nm}}
  else{try{saved=JSON.parse(localStorage.getItem(LSKEY)||"null")}catch(e){}}
  doc=emptyDoc();setTool("select");
  if(saved&&Array.isArray(saved.syms)){doc=fixDoc(Object.assign(emptyDoc(),saved));render();panel();updUndo();toast(FAPI?"Carte de la scène rouverte.":"Dernière carte rouverte.")}else{doc=emptyDoc();generate();if(FAPI&&FAPI.heraldry){const hs=FAPI.heraldry(SCENE_ID);if(hs.length){doc.blason.src=hs[0].src;doc.blason.on=true;render();panel()}}undo=[];updUndo()}
  fit();
  smallScreenNotice();
})();

/* Pendrawn needs a computer or a large tablet: say so once per session on a small screen (standalone editor only) */
function smallScreenNotice(){
  if(IN_FOUNDRY||(innerWidth>=1000&&innerHeight>=600))return;
  try{if(sessionStorage.getItem("pdr-small-ok"))return}catch(e){}
  const d=document.createElement("div");d.id="smallScreen";
  d.innerHTML=`<div class="ssBox"><h2>${T("Écran trop petit")}</h2><p>${T("Pendrawn est conçu pour un ordinateur ou une grande tablette tenue à l’horizontale. Écran conseillé : au moins 1280 × 800 pixels.")}</p><p>${TF("Cet écran : {1} pixels.",innerWidth+" × "+innerHeight)}</p><button type="button" class="ssOk">${T("Continuer quand même")}</button></div>`;
  d.querySelector(".ssOk").onclick=()=>{try{sessionStorage.setItem("pdr-small-ok","1")}catch(e){}d.remove()};
  document.body.appendChild(d)}
