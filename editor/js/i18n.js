/* Pendrawn editor — displayed texts.
   The texts are written in the code in French, but that French text is only an identifier (like a gettext "msgid").
   What is displayed comes from lang/fr.json or lang/en.json (loaded by boot.js): the editor looks the identifier up
   and shows the text found there; an identifier missing from the file is displayed as it is.
   Texts with {1}, {2}… are templates (used through TF): the editor inserts numbers or names in their place.
   LANG and IN_FOUNDRY are set by boot.js. */
const TEXTS = PD_TEXTS.dict;
const T = s => TEXTS[s] ?? s;
// template with values: TF("Carte générée : {1} (graine {2}).", title, seed)
// Its results are remembered, so that they are not translated again when they reach the page.
const FMT = new Set();
const TF = (s, ...a) => {
  const r = T(s).replace(/\{(\d)\}/g, (m, n) => a[n - 1] ?? m);
  if (FMT.size > 2000) FMT.clear();
  FMT.add(r.trim()); return r;
};

// translation of a displayed fragment: exact, « heading : value », « heading N »
function trText(t) {
  if (!t) return t;
  const k = t.trim(); if (!k || FMT.has(k)) return t;
  const wrap = v => t.replace(k, v);
  if (TEXTS[k] != null) return wrap(TEXTS[k]);
  let m = k.match(/^(.+?)\s*:\s*(.*)$/s);
  if (m && TEXTS[m[1]] != null) return wrap(TEXTS[m[1]] + (LANG === "fr" ? " : " : ": ") + (LANG === "fr" ? m[2] : m[2].replace(/(\d) %/g, "$1%")));
  if (LANG !== "fr" && /^\d+ %$/.test(k)) return wrap(k.replace(" %", "%"));   // 25 % → 25%
  m = k.match(/^(.+?)\s+(\d+)$/);
  if (m && TEXTS[m[1]] != null) return wrap(TEXTS[m[1]] + " " + m[2]);
  return t;
}

// Translate the page as it is built: HTML built by the code holds identifiers, translated here.
// What was already translated is remembered (per node), so that a displayed text that happens
// to be another identifier is not translated twice. Text translated by the code itself goes in with
// setText(), or comes from TF() (whose results are remembered).
const TR_ATTRS = ["title", "placeholder", "aria-label", "alt"];
const DONE = new WeakMap();   // node → text it was given / element → {attribute: value it was given}
function trTextNode(n) {
  if (!n.parentNode || /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName) || DONE.get(n) === n.nodeValue) return;
  if (n.parentNode.closest?.("[data-notr]")) return;   // the user guide has its own files (lang/help.*.html)
  const v = trText(n.nodeValue);
  if (v !== n.nodeValue) { n.nodeValue = v; DONE.set(n, v); }
}
function trAttr(el, a) {
  const v = el.getAttribute && el.getAttribute(a); if (!v || el.closest?.("[data-notr]")) return;
  const d = DONE.get(el) || {}; if (d[a] === v) return;
  const t = trText(v);
  if (t !== v) { d[a] = t; DONE.set(el, d); el.setAttribute(a, t); }
}
// put text already translated by the code (T, TF) into an element, so that it is not translated again
function setText(el, text) { el.textContent = text; if (el.firstChild) DONE.set(el.firstChild, el.textContent); }
function trNode(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n = root;
  do { if (n.nodeType === 3) trTextNode(n); else if (n.nodeType === 1) for (const a of TR_ATTRS) trAttr(n, a); }
  while (n = w.nextNode());
}
// lists marked data-sort are put in alphabetical order of their (translated) labels; data-first options stay on top
function sortSelects(root) {
  const ss = root.nodeType !== 1 ? [] : root.tagName === "OPTION" ? [root.parentNode] : [...(root.matches("select[data-sort]") ? [root] : []), ...root.querySelectorAll("select[data-sort]")];
  for (const s of ss) {
    if (!s || !s.matches || !s.matches("select[data-sort]")) continue;
    const o = [...s.options], first = o.filter(x => x.hasAttribute("data-first"));
    const want = [...first, ...o.filter(x => !x.hasAttribute("data-first")).sort((a, b) => a.textContent.localeCompare(b.textContent, LANG, { sensitivity: "base", numeric: true }))];
    if (want.some((x, i) => x !== o[i])) { const v = s.value; want.forEach(x => s.appendChild(x)); s.value = v; }   // only when not sorted yet (no endless loop)
  }
}
new MutationObserver(ms => {
  for (const m of ms) {
    if (m.type === "characterData") continue;
    if (m.type === "attributes") { trAttr(m.target, m.attributeName); continue; }
    m.addedNodes.forEach(x => { trNode(x); sortSelects(x); });
  }
}).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: TR_ATTRS });
trNode(document.body); sortSelects(document.body);
