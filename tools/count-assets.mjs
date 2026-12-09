// Count the symbols of the editor by view (plan / perspective / both) and origin (engraved images / drawn by the code).
// Usage: node tools/count-assets.mjs [git-ref]   -> also the difference since git-ref (e.g. the last release tag)
import fs from "fs"; import vm from "vm"; import { execSync } from "child_process";
const ROOT = new URL("../editor/", import.meta.url).pathname;
function load(read) {
  const stub = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : stub, apply: () => stub, construct: () => stub, set: () => true });
  const ctx = { console, Math, JSON, Object, Array, Set, Map, WeakMap, Number, String, Boolean, Date, RegExp, Error, Promise, parseInt, parseFloat, isFinite, isNaN,
    document: stub, window: stub, navigator: stub, localStorage: stub, location: stub, addEventListener() {}, matchMedia: stub, Image: stub, Path2D: stub, devicePixelRatio: 1, setTimeout() {}, requestAnimationFrame() {} };
  vm.createContext(ctx);
  const files = ["core", "parchment", "render", "draw-places", "draw-rocks", "draw-plan", "draw-cemetery", "draw-justice", "draw-sketches"];
  for (const f of files) { try { vm.runInContext(read(`js/${f}.js`), ctx, { filename: f }); } catch (e) { /* drawing code needing the page: ignored */ } }
  const out = vm.runInContext("({PROC:typeof PROC!=='undefined'?Object.fromEntries(Object.entries(PROC).map(([c,v])=>[c,v.n])):{}})", ctx);
  const man = JSON.parse(read("sprites/manifest.json"));
  const panel = read("js/panel.js"), vp = panel.match(/const VIEW_PLAN=(\{[^;]*?\}),VIEW_BOTH=new Set\((\[[^\]]*\])\)/);
  const VIEW_PLAN = eval("(" + vp[1] + ")"), VIEW_BOTH = new Set(JSON.parse(vp[2]));
  const view = (c, i) => VIEW_BOTH.has(c) ? "both" : /_plan$/.test(c) ? "plan" : (VIEW_PLAN[c] || []).includes(i) ? "plan" : "perspective";
  const n = { engraved: { plan: 0, perspective: 0, both: 0 }, drawn: { plan: 0, perspective: 0, both: 0 } };
  for (const [c, k] of Object.entries(out.PROC)) for (let i = 0; i < k; i++) n.drawn[view(c, i)]++;
  for (const [c, l] of Object.entries(man)) if (Array.isArray(l)) l.forEach((e, j) => n.engraved[view(c, (out.PROC[c] || 0) + j)]++);
  return n;
}
const tot = n => { const t = {}; for (const v of ["plan", "perspective", "both"]) t[v] = n.engraved[v] + n.drawn[v]; t.total = t.plan + t.perspective + t.both; return t; };
const now = load(f => fs.readFileSync(ROOT + f, "utf8"));
const line = (name, x) => `${name.padEnd(10)} plan ${String(x.plan).padStart(5)}  perspective ${String(x.perspective).padStart(5)}  both ${String(x.both).padStart(4)}  total ${String(x.plan + x.perspective + x.both).padStart(5)}`;
console.log(line("engraved", now.engraved)); console.log(line("drawn", now.drawn)); console.log(line("all", tot(now)));
const ref = process.argv[2];
if (ref) {
  const old = load(f => execSync(`git show ${ref}:editor/${f}`, { cwd: ROOT, maxBuffer: 1 << 26 }).toString());
  const d = {}; for (const v of ["plan", "perspective", "both"]) d[v] = tot(now)[v] - tot(old)[v];
  console.log(line("added", d) + `   (since ${ref})`);
}
