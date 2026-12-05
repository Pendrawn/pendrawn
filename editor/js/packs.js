/* Pendrawn editor — Packs: symbols, frames and illuminated initials brought by add-on modules. */
/* ---------- packs ---------- */
// A pack is a Foundry module that declares, in its module.json, "flags": {"pendrawn": {"pack": "pack.json"}}.
// When it is active, the editor reads its pack.json:
//   {"id": "…", "name": "…",                                   the pack's collection (Collection menu)
//    "categories": {"cat": {"label": {"fr": "…", "en": "…"},  new categories
//                           "tool": "place"|"decor"|"brush", "scale": 1, "view": "both"}},
//    "sprites": {"cat": [{"f": "sprites/x.png", "w": 60, "h": 40}, …]},   images, paths relative to the pack
//    "scripts": ["pack.js"]}                                    optional code using the Pendrawn object below
// Outside Foundry, packs can be given in the address: index.html?packs=path/to/pack.json,other/pack.json
// A pack should bring its own categories: adding images to an existing category would change the numbering
// of the symbols added there later by Pendrawn.
const PACKS={list:[],frames:{},lettrine:null};
const PACK_IMG={};
// what a pack's script can use
const Pendrawn={
  /** a frame style: id, label {fr,en} or French text, draw(ctx, W, H) */
  registerFrame(id,label,draw){FRAME_FR[id]=packLabel(label);PACKS.frames[id]=draw},
  /** illuminated initial of the cartouche title: fn(letter A-Z) → loaded image or null */
  setLettrine(fn){PACKS.lettrine=fn},
  /** an image of the pack (absolute URL), loaded once; null until it is ready, the map is redrawn when it is */
  image(url){let im=PACK_IMG[url];if(!im){im=new Image();im.crossOrigin="anonymous";im.onload=()=>{if(doc)render()};im.src=url;PACK_IMG[url]=im}return im.complete&&im.naturalWidth?im:null},
  /** the frame helpers of the editor */
  get C(){return C}
};
// a label given as {fr, en}: the French text is the identifier, the other language goes into the texts
function packLabel(l){if(typeof l==="string")return l;const fr=l.fr||l.en||"?";if(LANG!=="fr"&&l[LANG])TEXTS[fr]=l[LANG];return fr}
function packSources(){const out=[];
  if(IN_FOUNDRY){try{const P=window.parent,route=p=>P.foundry?.utils?.getRoute?P.foundry.utils.getRoute(p):"/"+p;
    for(const m of P.game.modules)if(m.active&&m.flags?.pendrawn?.pack)out.push({id:m.id,base:route("modules/"+m.id).replace(/\/?$/,"/"),file:m.flags.pendrawn.pack})}catch(e){console.error(e)}}
  const q=new URLSearchParams(location.search).get("packs");
  if(q)for(const u of q.split(",").map(s=>s.trim()).filter(Boolean)){const i=u.lastIndexOf("/");out.push({id:null,base:u.slice(0,i+1),file:u.slice(i+1)})}
  return out}
async function loadPacks(){
  for(const src of packSources()){
    try{const p=await (await fetch(src.base+src.file)).json(),id=p.id||src.id||"pack";
      SETS[id]=p.name||id;
      for(const [c,d] of Object.entries(p.categories||{})){
        CAT_FR[c]=packLabel(d.label||c);
        const L=d.tool==="decor"?DECOR_CATS:d.tool==="brush"?BRUSH_CATS:SYM_CATS;if(!L.includes(c))L.push(c);
        DEF_SCALE[c]=d.scale||1;if(d.view==="both")VIEW_BOTH.add(c)}
      for(const [c,l] of Object.entries(p.sprites||{}))
        manifest[c]=[...(manifest[c]||[]),...l.map(e=>({...e,url:new URL(e.f,new URL(src.base,document.baseURI)).href,set:id}))];
      for(const s of p.scripts||[])await new Promise(r=>{const el=document.createElement("script");el.src=src.base+s;el.onload=el.onerror=r;document.head.appendChild(el)});
      PACKS.list.push(id);
      // the Collection menu is built before the packs are read
      const sel=document.getElementById("jeuSel");
      if(sel&&![...sel.options].some(o=>o.value===id)){const o=document.createElement("option");o.value=id;o.textContent=SETS[id];o.dataset.notr="";o.selected=opt.jeu===id;sel.appendChild(o)}}
    catch(e){console.error("Pendrawn: pack",src.base+src.file,e)}}}
