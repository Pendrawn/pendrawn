/* Pendrawn editor — boot loader.
   1. Chooses the interface language.
   2. Loads the displayed texts (lang/<language>.json, lang/help.<language>.html) and the name packs (data/names.json).
   3. Loads the editor scripts, in order.
   The "?v=" version on this script's URL is passed on to every file, so that a new release
   is never mixed with files cached from an older one. */

// Running inside Foundry (the editor is then an iframe of the Foundry page)?
const IN_FOUNDRY = (() => { try { return window.parent !== window && !!window.parent.game; } catch (e) { return false; } })();

// Language: #en / #fr or ?lang= in the address, then Foundry's language,
// then the choice remembered by the FR/EN button (outside Foundry), then the browser's language.
const LANG = (() => {
  let l = "";
  try {
    const h = (location.hash || "").replace("#", "");
    if (/^(fr|en)$/i.test(h)) l = h; else l = new URLSearchParams(location.search).get("lang") || "";
  } catch (e) {}
  if (!l && IN_FOUNDRY) { try { l = window.parent.game?.i18n?.lang || ""; } catch (e) {} }
  if (!l) { try { l = localStorage.getItem("pendrawn-lang") || ""; } catch (e) {} }
  l = l || navigator.language || "en";
  return /^fr/i.test(l) ? "fr" : "en";
})();
document.documentElement.lang = LANG;

// Filled below, read by js/i18n.js and js/generator.js
var PD_TEXTS = { dict: {}, help: "", names: {} };
// Version of the editor: the "?v=" of js/boot.js in index.html (set when a release is built)
var PD_VERSION = new URL(document.currentScript.src, location.href).searchParams.get("v") || "dev";

(async () => {
  const q = "?v=" + PD_VERSION;
  const get = async (path, as) => {
    try { const r = await fetch(path + q); if (!r.ok) throw new Error(r.status); return await r[as](); }
    catch (e) { console.error("Pendrawn: cannot load " + path, e); return null; }
  };
  const [dict, help, names] = await Promise.all([
    get(`lang/${LANG}.json`, "json"), get(`lang/help.${LANG}.html`, "text"), get("data/names.json", "json")]);
  // lang/*.json is grouped by section ({ "panel.js": { identifier: text } }): flatten it. Keys starting with "_" are notes.
  for (const [sec, entries] of Object.entries(dict || {}))
    if (!sec.startsWith("_") && entries && typeof entries === "object") Object.assign(PD_TEXTS.dict, entries);
  PD_TEXTS.help = help || "";
  PD_TEXTS.names = names || {};

  const FILES = ["i18n", "core", "parchment", "render", "draw-places", "draw-rocks", "draw-plan", "draw-cemetery", "draw-justice", "draw-sketches",
    "view", "actions", "interaction", "panel", "generator", "files", "packs", "main"];
  for (const f of FILES) {
    const s = document.createElement("script");
    s.src = `js/${f}.js${q}`;
    s.async = false;            // keep the order: each file uses what the previous ones defined
    document.body.appendChild(s);
  }
})();
