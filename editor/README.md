# Pendrawn editor — how the files fit together

The editor is a plain web page: no build step, no dependencies. It runs as it is on GitHub Pages
and inside Foundry (in an iframe opened by `scripts/main.js` at the root of the module).

```
index.html            page layout (header buttons, canvas, panels)
css/editor.css        styles
js/boot.js            chooses the language, loads the texts, then loads the scripts below in order
js/i18n.js            T() / TF(): displayed texts, translation of the page as it is built
js/core.js            constants, utilities, the map document, undo / redo
js/parchment.js       parchment background, decorative frames
js/render.js          map rendering (water, roads, symbols, labels, cartouche, compass, scale, relief)
js/draw-places.js     hand-drawn places and decor (menhir, dolmen…)
js/draw-justice.js    gallows and pillory
js/draw-rocks.js      rocks, in perspective and in plan
js/draw-sketches.js   animals, riders, lakes and other sketches
js/view.js            zoom and pan, selection, help window
js/actions.js         colour picker, confirmation dialog, duplicate / clear all / delete
js/interaction.js     brush, mouse and keyboard
js/panel.js           tool bar and side panel
js/generator.js       random estate generator
js/files.js           open / save, image export
js/main.js            start-up: sprites, fonts, reopen the last map
lang/fr.json          texts displayed in French
lang/en.json          texts displayed in English
lang/help.fr.html     user guide, French
lang/help.en.html     user guide, English
data/names.json       place names used by the generator
img/                  Pendrawn logo (header)
sprites/, fonts/      engraved symbols (CC0) and IM Fell fonts (OFL) — see NOTICE.md
```

The scripts are classic scripts sharing one global scope, loaded in the order listed in `js/boot.js`:
a file may use anything defined by the files before it.

## Texts

Texts are written in the code in French, but that French text is only an **identifier**
(like a gettext *msgid*). What is displayed comes from `lang/fr.json` or `lang/en.json`:

```json
"panel.js": {
  "Taille": "Taille",
  "Un repère tous les {1} points": "Un repère tous les {1} points"
}
```

- left: the identifier, exactly as in the code — never change it in the JSON file alone;
- right: the displayed text;
- `{1}`, `{2}`: values inserted by the editor (used through `TF()` in the code);
- sections (`"panel.js"`…) only say where the text first appears; keys starting with `_` are notes.

Text placed in the page (HTML built by the code) is translated as it appears; text drawn on the map
or shown in messages goes through `T("…")` or `TF("…", value)`.

When adding a text to the code: add it to **both** `lang/fr.json` and `lang/en.json`,
and to `tools/fr-origine.json` if it was written with AI. `node tools/textes.mjs` checks all of this.

## Testing locally

Serve the folder over HTTP (the editor loads its JSON files with `fetch`), for example:

```
cd editor && python -m http.server 8000
```

then open `http://localhost:8000/` (add `#en` or `#fr` to force a language).
