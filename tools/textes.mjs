// Pendrawn — état des textes de l'éditeur (relecture / réécriture).
//
//   node tools/textes.mjs            résumé + liste des textes français pas encore réécrits
//   node tools/textes.mjs --tout     liste aussi les textes déjà réécrits
//
// Un texte de editor/lang/fr.json est « pas encore réécrit » quand le texte affiché (à droite)
// est encore identique au texte d'origine, écrit avec l'IA et conservé dans tools/fr-origine.json,
// sauf s'il a été relu et validé tel quel (tools/fr-valide.json).
// Le script signale aussi : les identifiants présents en anglais mais absents en français (et l'inverse),
// et les {1}, {2}… perdus ou ajoutés lors d'une réécriture.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const load = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));
const flat = (d) => {
  const out = new Map();
  for (const [sec, entries] of Object.entries(d)) {
    if (sec.startsWith("_") || typeof entries !== "object") continue;
    for (const [k, v] of Object.entries(entries)) out.set(k, { sec, v });
  }
  return out;
};
const fr = flat(load("editor/lang/fr.json"));
const en = flat(load("editor/lang/en.json"));
const origin = load("tools/fr-origine.json");
const valid = load("tools/fr-valide.json");   // textes relus et validés tels quels
const all = process.argv.includes("--tout");
const holes = (s) => (s.match(/\{\d\}/g) || []).sort().join(" ");

const todo = [], done = [], problems = [];
for (const [k, { sec, v }] of fr) {
  (v === (origin[k] ?? k) && valid[k] !== v ? todo : done).push([sec, k, v]);
  if (!(k in origin)) problems.push(`absent de tools/fr-origine.json (nouveau texte ?) : « ${k} »`);
  if (holes(k) !== holes(v)) problems.push(`marqueurs {n} différents : « ${k} » → « ${v} »`);
  if (!v.trim()) problems.push(`texte vide : « ${k} »`);
}
for (const k of en.keys()) if (!fr.has(k)) problems.push(`absent de fr.json (présent dans en.json) : « ${k} »`);
for (const k of fr.keys()) if (!en.has(k)) problems.push(`absent de en.json (présent dans fr.json) : « ${k} »`);

const pct = Math.round((100 * done.length) / (fr.size || 1));
console.log(`Textes français : ${fr.size} — réécrits ou validés : ${done.length} (${pct} %) — pas encore réécrits : ${todo.length}`);
if (problems.length) { console.log(`\nÀ vérifier (${problems.length}) :`); problems.forEach((p) => console.log("  ! " + p)); }
const show = (title, list) => {
  if (!list.length) return;
  console.log(`\n${title} :`);
  let sec = "";
  for (const [s, k, v] of list) {
    if (s !== sec) { console.log(`  [${s}]`); sec = s; }
    console.log(v === k ? `    · ${k}` : `    · ${k}\n        → ${v}`);   // identifiant, puis texte affiché s'il diffère
  }
};
show("Pas encore réécrits", todo);
if (all) show("Déjà réécrits", done);
console.log("\nÀ relire aussi à la main : editor/lang/help.fr.html (mode d’emploi), editor/data/names.json (noms de lieux),");
console.log("lang/fr.json (textes du module dans Foundry : bouton, réglages, messages).");
