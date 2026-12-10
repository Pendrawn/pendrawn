/* Pendrawn editor — Constants, utilities, the map document, undo / redo. */
const W = 2400, H = 1600;   // map size in pixels
const FAPI = (()=>{try{return window.parent!==window?window.parent.game?.modules?.get("pendrawn")?.api||null:null}catch(e){return null}})();
const SCENE_ID = new URLSearchParams(location.search).get("scene") || (()=>{try{return window.frameElement?.dataset?.scene||null}catch(e){return null}})();
const LSKEY = "pendrawn-map"+(SCENE_ID?"-"+SCENE_ID:"");
const C = {parch:"#ECE0C4", ink:"#3A2618", water:"rgba(128,152,160,0.62)", red:"#96281C", wash:"rgba(120,132,88,0.30)"};
const WASH = {vert:{n:"Vert pastel",rgb:"rgb(120,132,88)",a:.32},vert_sombre:{n:"Vert sombre",rgb:"rgb(46,66,34)",a:.42},marron:{n:"Marron",rgb:"rgb(116,80,48)",a:.30},ocre:{n:"Ocre",rgb:"rgb(196,146,62)",a:.32},vert_bleu:{n:"Vert-bleu",rgb:"rgb(48,118,116)",a:.34},bleu:{n:"Bleu",rgb:"rgb(78,112,150)",a:.34}};
// a wash colour is a key of WASH or a free colour "#RRGGBB" (chosen with the colour picker)
const washOf=c=>WASH[c||"vert"]||(/^#[0-9a-f]{6}$/i.test(c)?{n:c,rgb:c,a:.34}:WASH.vert);
const LAYER = c => /^champ|^vigne/.test(c) ? 0 : 1;
// ordre d'affichage : plan choisi (z), puis champs sous le reste, puis du haut vers le bas de la carte
const zOrder=(a,b)=>(a.z||0)-(b.z||0)||LAYER(a.c)-LAYER(b.c)||a.y-b.y;
function restack(how){if(!sel)return;const its=(sel.kind==="multi"?sel.items:[sel]).filter(i=>i.kind==="sym").map(i=>i.ref);if(!its.length)return;
  commit();const zs=doc.syms.map(s=>s.z||0),mx=Math.max(...zs),mn=Math.min(...zs);
  its.forEach(s=>{const z=s.z||0;s.z=how==="top"?mx+1:how==="bottom"?mn-1:how==="up"?z+1:z-1;if(!s.z)delete s.z});
  render();panel();updUndo();toast({top:"Mis au premier plan.",bottom:"Mis à l’arrière-plan.",up:"Avancé d’un plan.",down:"Reculé d’un plan."}[how])}
const CAT_FR = {cimetiere:"Cimetière",cimetiere_plan:"Cimetière (plan)",dessin:"Dessin",moulin_eau:"Moulin à eau",gibet:"Gibet",pilori:"Pilori",justice:"Gibet et pilori",bataille:"Bataille",personnage:"Personnage",cavalier:"Cavalier",animal:"Animaux",figure:"Figure gravée",charrue:"Charrue",convoi:"Attelage, convoi",tente:"Tente, campement",bateau:"Bateau",bac:"Bac (passage d'eau)",poisson:"Poisson",monstre:"Monstre",grotte:"Grotte",calvaire:"Calvaire",menhir:"Menhir",dolmen:"Dolmen",manoir:"Manoir",chateau:"Tours et châteaux",enceinte:"Murs et enceintes",village:"Village",maison:"Ferme / maison",repere:"Lieu-dit",eglise:"Église",monastere:"Monastère",moulin:"Moulin à vent",ruine:"Ruine / tumulus",
  foret:"Forêt",arbre:"Arbres",arbre_plan:"Arbres (plan)",manoir_plan:"Manoir (plan)",village_plan:"Village (plan)",maison_plan:"Ferme / maison (plan)",eglise_plan:"Église (plan)",moulin_plan:"Moulin à eau (plan)",ruine_plan:"Ruine (plan)",champ_plan:"Champs (plan)",marais_plan:"Marais (plan)",foret_plan:"Forêt (plan)",broussaille:"Broussailles",marais:"Marais",colline:"Collines",montagne:"Montagnes",falaise:"Falaises",colline_cultivee:"Collines cultivées",champ_laboure:"Champs labourés",champ_ouvert:"Champs ouverts",champ_haies:"Champs à haies",vigne:"Vignes",rocher:"Rochers",rocher_plan:"Rochers (plan)",porte:"Portes et tours",quartier:"Quartier urbain",edifice:"Édifice remarquable",mare:"Mare",fontaine:"Fontaine",objet:"Objets, bannières",colline_plan:"Collines (plan)",montagne_plan:"Montagnes (plan)",etang_plan:"Étang (plan)"};
const DECOR_CATS = ["personnage","cavalier","animal","charrue","convoi","tente","bataille","bateau","bac","poisson","monstre","justice","objet","fontaine"];
const SYM_CATS = ["manoir","manoir_plan","chateau","porte","enceinte","village","village_plan","quartier","maison","maison_plan","repere","eglise","eglise_plan","cimetiere","cimetiere_plan","monastere","edifice","moulin","moulin_eau","moulin_plan","ruine","ruine_plan","calvaire","menhir","dolmen","grotte","rocher","rocher_plan","mare","etang_plan","colline","colline_plan","colline_cultivee","montagne","montagne_plan","falaise","foret","foret_plan","arbre","arbre_plan","marais","marais_plan","champ_laboure","champ_ouvert","champ_haies","champ_plan","vigne"];
const BRUSH_CATS = ["foret","arbre","foret_plan","arbre_plan","colline","montagne","montagne_plan","falaise","colline_cultivee","marais","marais_plan","broussaille","rocher","rocher_plan","champ_laboure","champ_ouvert","champ_haies","champ_plan","vigne"];
const DEF_SCALE = {cimetiere:1.2,cimetiere_plan:1.3,enceinte:1.3,moulin_eau:1.1,gibet:1.1,pilori:1.1,justice:1.1,bataille:.55,personnage:1,cavalier:1.1,animal:1.3,figure:.45,gens:1.1,charrue:1,convoi:.45,tente:.5,bateau:.45,bac:.3,poisson:1,monstre:1,grotte:.85,calvaire:1,menhir:1,dolmen:1,manoir:1.5,chateau:1.3,village:1.0,maison:0.9,repere:0.9,eglise:1.1,monastere:1.0,moulin:1.2,ruine:1.1,foret:1.05,arbre:1.0,foret_plan:1.05,arbre_plan:1.0,manoir_plan:1.3,village_plan:1.2,maison_plan:1,eglise_plan:1.1,moulin_plan:1.1,ruine_plan:1,champ_plan:1,marais_plan:1,broussaille:0.95,marais:1.0,colline:0.85,montagne:0.85,falaise:0.9,colline_cultivee:0.9,champ_laboure:0.9,champ_ouvert:0.9,champ_haies:0.9,vigne:0.9,rocher:1,rocher_plan:1,porte:1.3,quartier:1,edifice:1,mare:1,fontaine:1,objet:1,colline_plan:1,montagne_plan:1,etang_plan:1};
const FONTS = {it:'italic {s}px "Fell"', sc:'{s}px "Fell SC"', rm:'{s}px "Fell"'};

const $ = id => document.getElementById(id);
const view = $("view"), vctx = view.getContext("2d");
const map = document.createElement("canvas"); map.width = W; map.height = H;
const mctx = map.getContext("2d");
let parchment = null, parchSeed = null;
let manifest = {};
// Symbol sets, by origin (folder under sprites/ and "set" field of the manifest). Names are proper nouns.
const SETS={vischer:"Vischer",blaeu:"Blaeu",braun:"Braun",gomboust:"Gomboust",lisle:"L’Isle",donia:"Donia",hogenburg:"Hogenburg",defer:"de Fer",mercator:"Mercator",zatta:"Zatta",muller:"Müller",walser:"Walser",lumbia:"Lumbia",mountains19:"19th Century Mountains",pendrawn:"Pendrawn"};
// Sprite images are loaded on demand: spriteImg() returns the image once it has loaded, otherwise starts
// loading it and returns null; the map is redrawn as images arrive. Sizes come from the manifest.
const IMG_CACHE = {};let imgRaf = 0;
// A category drawn by code (PROC) can also hold images after its drawn variants.
const isProc=(c,i)=>!!PROC[c]&&i<PROC[c].n;
const procBox=(c,i)=>PROC[c].boxes?PROC[c].boxes[i%PROC[c].n]:PROC[c].box;
function defScale(c,i){const e=spriteEntry(c,i);return +((DEF_SCALE[c]||1)*(e&&e.sc||1)).toFixed(2)}  // a manifest entry may carry its own scale factor (sc)
function spriteEntry(c,i){const l=manifest[c];return l&&l.length?l[i%l.length]:null}
function spriteImg(c,i){const s=spriteEntry(c,i);if(!s||!s.f)return null;const u=s.url||"sprites/"+s.f;let im=IMG_CACHE[u];
  if(!im){im=new Image();im.crossOrigin="anonymous";/* images may come from another address (CDN): ask for CORS so the map can be read back for export */IMG_CACHE[u]=im;im.onload=()=>{if(!imgRaf)imgRaf=requestAnimationFrame(()=>{imgRaf=0;if(doc)render()})};im.src=u}
  return im.complete&&im.naturalWidth?im:null}
function spriteSize(c,i){const s=spriteEntry(c,i);return s&&s.w?[s.w,s.h]:[60,60]}
// wait until the given symbols ({c,i}) have their images (used before exporting an image)
function loadSprites(syms){return Promise.all(syms.filter(s=>!isProc(s.c,s.i)).map(s=>new Promise(res=>{if(spriteImg(s.c,s.i))return res();const e=spriteEntry(s.c,s.i),im=e&&IMG_CACHE[e.url||"sprites/"+e.f];if(!im||im.complete)return res();  // complete: loaded or already failed (no event will come)
  im.addEventListener("load",res,{once:true});im.addEventListener("error",res,{once:true});setTimeout(res,8000)})))}
let doc = null, undo = [], redo = [], hoverLine = null;
let tool = "select", sel = null, drawing = null, hover = null;
let viewT = {s:0.4, x:0, y:0};
let opt = {drawCol:"#3A2618",drawW:4,decCat:"personnage",decIdx:0,lakeKind:"etang",lakeReeds:null,bridgeSt:"arches",bridgeW:10,borderMk:"drapeau",borderEv:12,borderCol:"#96281C",washColor:"vert",washCustom:(()=>{try{return localStorage.getItem("pdr-lavis")||"#5E7F6A"}catch(e){return "#5E7F6A"}})(),washErase:false,vue:(()=>{try{return localStorage.getItem("pdr-vue")||"tout"}catch(e){return "tout"}})(),jeu:(()=>{try{return localStorage.getItem("pdr-jeu")||""}catch(e){return ""}})(),roadKind:"chemin",earthKind:"talus",earthW:34,earthSide:1,earthCl:false,earthDen:5,relN:5,relIrr:4,relT:true,relSl:100,symCat:"manoir", symIdx:0, brushCat:"foret", radius:90, density:5, lineWidth0:14, lineWidth1:30, labelSize:30, labelFont:"it"};
let gen = {seed:Math.floor(Math.random()*9000)+1000, names:LANG==="fr"?"fr_france":"en_england", manor:"", hundred:"", county:"", year:"", villages:3, forest:0.7, hills:0.7, marsh:0.7, river:true, jeu:""};

/* ---------- utilitaires ---------- */
function rng(seed){let a = seed>>>0; return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let R = rng(1);
const rnd = (a,b)=>a+(b-a)*R(), pick = arr => arr[Math.floor(R()*arr.length)];
const dist = (a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function spline(pts, closed, n=14){
  if(pts.length<2) return pts.slice();
  const P = closed ? [pts[pts.length-1],...pts,pts[0],pts[1]] : [pts[0],...pts,pts[pts.length-1]];
  const out=[];
  for(let i=1;i<P.length-2;i++){for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;
    out.push([0,1].map(j=>0.5*(2*P[i][j]+(-P[i-1][j]+P[i+1][j])*t+(2*P[i-1][j]-5*P[i][j]+4*P[i+1][j]-P[i+2][j])*t2+(-P[i-1][j]+3*P[i][j]-3*P[i+1][j]+P[i+2][j])*t3)))}}
  out.push(closed?out[0]:pts[pts.length-1]); return out;
}
function offsetLine(line, wf){
  const L=[],Rr=[];
  for(let i=0;i<line.length;i++){const a=line[Math.max(i-1,0)],b=line[Math.min(i+1,line.length-1)];
    let dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1;const nx=-dy/n,ny=dx/n,w=wf(i/(line.length-1||1));
    L.push([line[i][0]+nx*w,line[i][1]+ny*w]);Rr.push([line[i][0]-nx*w,line[i][1]-ny*w])}
  return [L,Rr];
}
(()=>{const b=document.getElementById("bLang");if(!b)return;if(IN_FOUNDRY){b.hidden=true;return}
  b.textContent=LANG==="fr"?"EN":"FR";b.title="Changer de langue (info-bulle)";
  b.onclick=()=>{const n=LANG==="fr"?"en":"fr";try{localStorage.setItem("pendrawn-lang",n)}catch(e){}
    try{if(/^#(fr|en)$/i.test(location.hash))history.replaceState(null,"",location.pathname+location.search)}catch(e){}location.reload()}})();
function toast(msg){const t=$("toast");setText(t,trMsg(msg));t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("on"),2200)}
// toasts: whole message, or the identifiers it contains (longest first)
function trMsg(m){let r=trText(m);if(r!==m)return r;
  const keys=Object.keys(TEXTS).filter(k=>k.length>3&&TEXTS[k]!==k&&m.includes(k)).sort((a,b)=>b.length-a.length);for(const k of keys)r=r.split(k).join(TEXTS[k]);return r}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

/* ---------- document ---------- */

const ECH_UNITS=T("Unités de l’échelle").split(/\s*,\s*/);   // a list, separated by commas
const ECH_DEF=()=>({on:false,x:430,y:1490,val:1,unit:ECH_UNITS[0],len:420,div:4});
// Categories merged since 0.4: engraved passers-by (gens) now follow the drawn figures in Personnage.
// Documents of format 1 (up to 0.4) are converted once, then marked as format 2.
function fixDoc(d){const v0=d.v||1;if(!(d.v>=2)){for(const s of d.syms||[]){
    if(s.c==="gens"){s.c="personnage";s.i+=3}          // engraved passers-by follow the 3 drawn figures
    else if(s.c==="figure"){if(s.i===0){s.c="animal";s.i=60;s.s=+(s.s*103/34).toFixed(3)}else s.i-=1}}  // the sheep moves to Animals
  d.v=2}
  if(d.v<3){for(const s of d.syms||[])if(s.c==="enceinte"&&s.i<=25)s.i=s.i>=12&&s.i<=24?s.i-12:s.i<12?s.i+13:25;  // walls seen from above are now drawn (0-12), perspective images follow
  d.v=3}
  if(d.v<4){const N={foret_plan:8,champ_plan:6};  // these plan images left the module: older ones fall back on the collections' symbols, later ones keep theirs
    for(const s of d.syms||[])if(N[s.c]&&s.i>=N[s.c])s.i-=N[s.c];d.v=4}
  if(d.v<5){const N={chateau:[4,8],enceinte:[13,13]};  // perspective towers and walls left the module: the engravings now at their place stand in for them
    for(const s of d.syms||[]){const n=N[s.c];if(n&&s.i>=n[0]+n[1])s.i-=n[1]}d.v=5}
  if(d.v<6){if(v0>=4)for(const s of d.syms||[])if(s.c==="village_plan")s.i+=6;  // villages seen from above are drawn again (0-5), before Müller's towns
    d.v=6}
  if(d.v<7){for(const s of d.syms||[])if(s.c==="figure"){if(s.i>=18){s.c="justice";s.i=15}else{s.c="personnage";s.i+=80}}  // 1.0.3: engraved figures join Personnage (after its 3 drawn and 77 engraved), the last one goes to Gibet et pilori
    d.v=7}if(d.border){d.borders=[...(d.borders||[]),d.border]}delete d.border;if(!Array.isArray(d.borders))d.borders=[];if(!Array.isArray(d.earth))d.earth=[];if(!Array.isArray(d.relief))d.relief=[];if(!d.echelle)d.echelle=ECH_DEF();if(typeof d.hundred!=="string")d.hundred="";{const m=(d.subtitle||"").match(/^(.*?)\s*[—–-]\s*l['’]an\s+(.+)$/i);if(m){d.subtitle=m[1];d.year=m[2]}else if(typeof d.year!=="string")d.year=""}if(!d.blason)d.blason={x:190,y:230,h:170,on:false,src:""};return d}
function emptyDoc(){return {v:7,echelle:ECH_DEF(),seed:gen.seed,title:T("Domaine de …"),hundred:"",subtitle:gen.county,year:gen.year,rivers:[],lakes:[],roads:[],earth:[],relief:[],bridges:[],borders:[],syms:[],labels:[],washes:[],cartouche:{x:2080,y:1450,on:true},blason:{x:190,y:230,h:170,on:false,src:""},compass:{x:2230,y:170,on:true},frame:true}}
function commit(){undo.push(JSON.stringify(doc));if(undo.length>80)undo.shift();redo=[];updUndo()}
function updUndo(){$("bUndo").disabled=!undo.length;$("bRedo").disabled=!redo.length;try{localStorage.setItem(LSKEY,JSON.stringify(doc))}catch(e){}}
function doUndo(){if(!undo.length)return;redo.push(JSON.stringify(doc));doc=JSON.parse(undo.pop());sel=null;render();panel();updUndo()}
function doRedo(){if(!redo.length)return;undo.push(JSON.stringify(doc));doc=JSON.parse(redo.pop());sel=null;render();panel();updUndo()}
