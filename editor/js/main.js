/* Pendrawn editor — Start-up: load sprites and fonts, reopen the last map. */
/* ---------- démarrage ---------- */
(async()=>{
  try{manifest=await (await fetch("sprites/manifest.json")).json()}catch(e){toast("Impossible de charger les symboles.")}
  await Promise.all(Object.entries(manifest).flatMap(([c,list])=>list.map((s,i)=>new Promise(res=>{const im=new Image();im.onload=im.onerror=res;im.src="sprites/"+s.f;(IMG[c]=IMG[c]||[])[i]=im}))));
  for(const c of Object.keys(PROC)){manifest[c]=Array.from({length:PROC[c].n},(_,i)=>({f:"",src:procThumb(c,i)}))}
  try{await Promise.all(['40px "Fell"','italic 40px "Fell"','40px "Fell SC"'].map(f=>document.fonts.load(f)))}catch(e){}
  let saved=null;
  if(FAPI&&SCENE_ID){try{saved=FAPI.loadMap(SCENE_ID)}catch(e){}if(!saved){const nm=(FAPI.sceneName(SCENE_ID)||"").replace(/^(domaine|seigneurie|fief|manoir|terres?|the\s+manor\s+of|manor\s+of|estate\s+of|rittergut|gut)\s+(de\s+|d['’]\s*|des\s+|du\s+)?/i,"").replace(/\s*\(.*\)\s*$/,"").trim();if(nm&&!/test/i.test(nm))gen.manor=nm}}
  else{try{saved=JSON.parse(localStorage.getItem(LSKEY)||"null")}catch(e){}}
  doc=emptyDoc();setTool("select");
  if(saved&&Array.isArray(saved.syms)){doc=fixDoc(Object.assign(emptyDoc(),saved));render();panel();updUndo();toast(FAPI?"Carte de la scène rouverte.":"Dernière carte rouverte.")}else{doc=emptyDoc();generate();if(FAPI&&FAPI.heraldry){const hs=FAPI.heraldry(SCENE_ID);if(hs.length){doc.blason.src=hs[0].src;doc.blason.on=true;render();panel()}}undo=[];updUndo()}
  fit();
})();
