# Changelog

## Unreleased
- Decor: the Engraved figure category is merged into Figure (its figures follow the existing ones, at their usual size); its last image (a torture scene) moves to Gallows and pillory. Figure is now offered in both views, so its figures also appear when the View is set to Plan. Saved maps are converted when opened (document format 7).

## 1.0.2
Symbols: 2,403 (605 plan, 1,768 perspective, 30 both); added in this version: 5 (3 plan, 2 perspective).
- Generator: bridges are built square to the river (shortest crossing), the road being straightened on both banks to meet them; the path to the water mill stops at the mill instead of bridging the river under it, and a mill right against a bridge is moved a little along the river.
- Generator: when the cartouche had been moved (e.g. to the top left), almost the whole map was kept free for it, so forests, hills and marshes had nowhere to go. The areas kept free now follow the real places of the cartouche, the compass rose and the scale bar; villages avoid them too.
- Generator: the Forests, Hills and Marshes sliders show None / A few / Some / A lot instead of a percentage (they were not real percentages); the end of the slider gives bigger zones than the former maximum.
- Parchment: the "grain" setting (a number, easily mixed up with the generator's seed) becomes a Granularity slider (0–100) that really changes the paper, from smooth to rough with stains, fine grain, specks and fibres; an Other pattern button draws its stains again.
- Parchment: new texture (crumbly light and dark patches, sparse vertical streaks and a light relief, like worn plaster or old suede), with two sliders: contrast (0 = none; still readable at 100) and sharpness (soft to crisp edges).
- Cemeteries (Place tool, and placed by the generator beside the chapel), drawn by the code: 3 seen from above (walled square churchyard, irregular churchyard, burial ground fenced with stakes) and 2 in perspective (rustic graveyard, chapel of the dead).
- Place tool: marshes, fields (ploughed, open, hedged, plan) and vineyards can be placed one at a time.
- Eyedropper: a pipette cursor that stays while the eyedropper is on, with no hover effect on the map.

## 1.0.1
Symbols: 2,398 (602 plan, 1,766 perspective, 30 both); added in this version: 221 (23 plan, 198 perspective).
- Title: "Pendrawn - Engraved Estate Maps" (short dash), as on the package page.
- Generator: fields, woods, trees, hills and marshes no longer cover the river, ponds or roads; a symbol in the way is moved a little, or removed when there is no room. The same seed gives the same map as before apart from these symbols.
- Scale bar: decimal point in English (0.25), comma in French (0,25).
- New Drawing tool (I): freehand strokes with a colour and a thickness; each stroke is an item that can be moved, resized, turned, recoloured and stacked above or under the symbols.
- Mountains: new Mountains terrain (Brush tool, or one at a time with the Place tool), 49 engraved peaks and ranges from K. M. Alexander's Walser set and 79 sketchier ones from his Lumbia set (both CC0), and 40 more hills from Walser; Walser and Lumbia added to the Collection menu.
- Mountains (plan): new terrain, 23 hachured summits, ridges and slopes made from K. M. Alexander's 19th Century Mountains (CC BY 4.0).
- Cliffs: new Cliffs terrain (Brush and Place tools), 30 escarpments from Lumbia (CC0).
- Lists of categories, terrains, kinds and collections in alphabetical order of the interface language.
- Export: the dialog no longer stays closed when a symbol image failed to load (it waited for it forever); any other error is now shown.
- Colour picker: eyedropper to take a colour on the map.
- Cover image, screenshots and icon declared in module.json (media), for the package page.

## 1.0.0
First version submitted to the Foundry VTT package list. All French texts validated by the author; English texts proofread by an English speaker.
- Colour picker (boundaries, wash, background tint…): a saturation × brightness square and a hue slider, instead of three sliders.
- Wash: new blue-green tint, for marshes, and an Other colour chosen with the colour picker (as for boundaries); this browser remembers it.
- English texts proofread: percentages without a space, clearer eraser hint, export error and download message.

## 0.6.2
- Packs: their collection now appears in the Collection menu (the menu was built before the packs were read).

## 0.6.1
- Packs: their images now load in Foundry too (the editor runs there in an embedded frame, where image addresses were computed against the wrong base).

## 0.6.0
- Packs: a Foundry module can add symbols, categories, frames and an illuminated initial for the cartouche title to Pendrawn. It declares `"flags": {"pendrawn": {"pack": "pack.json"}}` in its module.json; when it is active, the editor reads its pack.json (categories, images, collection) and loads its scripts, which use the `Pendrawn` object (`registerFrame`, `setLettrine`, `image`). Its collection appears in the Collection menu. Outside Foundry, packs can be given in the address: `index.html?packs=path/pack.json`. A map that uses a pack keeps its symbols and frame when the pack is not active (the frame is then drawn as a plain one).
- Standalone editor: on a screen smaller than 1000 × 600, a notice says Pendrawn is designed for a computer or a large tablet in landscape (1280 × 800 recommended); “Continue anyway” closes it for the session.
- Faster parchment fill for the opaque parts of drawn symbols (towers, merlons, trees seen from above).
- Online editor: shows the version of the latest release (plus the commit when it is ahead), and refreshes the browser cache at each update; working copies show “dev”.

## 0.5.0
- New symbols from K. M. Alexander's Donia set (CC0): 4 churches, 2 small towns (Village), 2 manors with their park (Manor).
- Curved texts: a Curve setting (−100 to 100) bends a text along an arc, arched or hollow.
- Symbols are stored by source set (`editor/sprites/vischer/`, `blaeu/`, `braun/`, `gomboust/`, `lisle/`, `donia/`…), with a `set` field in the manifest. A Collection menu under View limits the Place, Decor and Brush tools to one collection; the generator has a Symbol collection option. With "All", maps are unchanged.
- 591 symbols from K. M. Alexander's Hogenburg set (CC0), recoloured in brown ink: castles, town walls, gates and towers, houses, villages, town blocks, notable buildings, fountains, tents, people, figures, animals, objects and banners, forests, trees, bushes, caves, ponds and rocks. New categories: Gates and towers, Town blocks, Notable buildings, Pond (Place); Fountain, Objects, banners (Decor). Engraved rocks join Rocks, engraved animals join Animals. The generator keeps drawing from the original sets unless a Symbol set is chosen. Import script: `tools/import-hogenburg.py`.
- 491 symbols from K. M. Alexander's de Fer sets (Settlement, Cartography and its Bonus pack; CC0), in brown ink: manors, a castle, villages, towns and walled villages, farms, churches and chapels, abbeys, windmills, crosses, gallows, ferry landings, forests, trees, swamps, hills, animals; and seen from above, fields and water mills. The engraved gallows join Gallows and pillory. Import script: `tools/import-defer.py`; `tools/abr-extract.py` reads the sampled brushes of a Photoshop .abr file.
- 235 symbols from K. M. Alexander's Mercator Settlement set (CC0, extracted from its Photoshop brushes), in brown ink: 131 towns and villages, 56 hills, 31 forests, 15 trees including conifers, 2 gallows hills. Import script: `tools/import-mercator.py`.
- 275 relief hachures from K. M. Alexander's Zatta set (CC0, extracted from its Photoshop brushes), in a new Hills (plan) category: slope fragments by direction (north, north-east… north-west) and summits, to build hills seen from above; also 50 woods seen from above (Forest (plan)), a field and a walled garden (Fields (plan)). Import script: `tools/import-zatta.py`.
- Symbols from K. M. Alexander's Müller set (CC0, extracted from its Photoshop brushes): 98 walled towns seen from above (Village (plan)), 49 ponds seen from above (new Pond (plan) category), 22 woods seen from above, 19 vineyards, 29 hills. Import script: `tools/import-muller.py`.
- Symbols seen from above are now drawn by the editor when displayed, instead of being stored as images: walls, towers and gates (13), houses (10), churches (4), manors (6), ruins (3), water mills (3), trees (10), marshes (5) and villages with their road (6); a drawn category can give each variant its own size. The former forest and field images seen from above are replaced by those of the collections. Maps saved with earlier versions are converted when opened (document format 4).
- Villages seen from above (houses along a dashed road) are drawn again, before Müller's towns (document format 6).
- The towers, castles and walls in perspective that Pendrawn stored as images are removed; in saved maps, the engravings now at their place stand in for them (document format 5). The generator's motte tower in perspective is now a Hogenburg tower. The module no longer contains any image made for it: every symbol is either an engraving from K. M. Alexander's CC0 sets or drawn by the editor's code.
- Hills, cultivated hills and forests can also be placed one by one with the Place tool, choosing the variant, as single trees already could.
- A category drawn by the editor (rocks, animals, figures, gallows…) can also hold engraved images after its drawn variants. The engraved passers-by (Gomboust) are now in Figure, after the drawn ones, and the engraved sheep is in Animals; maps saved with earlier versions are converted when opened (document format 2).
- A symbol is drawn at the size given in the manifest, so an image can be stored at a higher resolution than it is shown.
- Symbol images are loaded when first needed instead of all at startup.
- Map owner: in Foundry, the GM can right-click a scene › **Map owner…** to give it to a player (and let the others see it or not), since Foundry 14 no longer offers scene ownership in its menus. Also `api.setOwner(sceneId, userId, othersCanSee)` for macros.
- Export no longer fails when the symbol images are served from another address (CDN): they are requested with CORS; if a map still cannot be read back, a message says so.
- Compass rose “Circles and letters”: W in English (was O).
- Code clean-up: leftovers of frames, initials and decorations that are not part of Pendrawn removed.
- When a symbol is selected, its variants follow the View and Collection filters, like when placing one (its own variant always stays visible).
- Left / right arrow keys rotate the selected item(s) by 5° (15° with Shift); texts can now be rotated with Shift + wheel too.

## 0.4.1
- Link to support Pendrawn on Ko-fi at the top of the help window, next to the version number; Ko-fi links in the README.
- README: wording of the description and of the origin of the name.

## 0.4.0
- Editor code split into separate files (`editor/js/`, `editor/css/`); see `editor/README.md`.
- All displayed texts moved out of the code: `editor/lang/fr.json`, `editor/lang/en.json`, user guide in `editor/lang/help.*.html`, generator place names in `editor/data/names.json`.
- Domain boundaries: as many as wanted (each with its own markers and colour), and they can be duplicated (Ctrl+D). Maps saved with the single boundary of earlier versions open unchanged.
- Generating a new estate keeps the Map panel settings (cartouche, coat of arms, compass rose, scale, frame, parchment tint and grain, subdivision, region, date) instead of resetting them.
- Generator: each family of elements (villages, forest, hills, marsh, fields, ponds…) has its own random sequence, so changing one setting with the same seed no longer reshuffles the whole map. A given seed gives a different map than in 0.3.0 (saved maps are not affected).
- Rocks: 8 variants in perspective (boulder, slab, pairs, clusters, crag, scree, granite chaos, mossy rock) and 8 in plan, drawn by the editor; in the Place tool and the Brush.
- Single trees (perspective and plan) can also be placed one by one with the Place tool.
- New seal icon; shown with the tagline next to the name in the editor header.
- French: the module button and window are now “Cartographie - Pendrawn”; French texts and place names revised.
- Plurals in the multiple-selection panel (“2 washes”, “2 coats of arms”).
- Files carry the version in their address, so an update is never mixed with files cached from the previous one.
- `tools/textes.mjs`: progress of the rewriting of the French texts (`docs/TEXTES.md`).

## 0.3.0
- New name: **Pendrawn** (module id `pendrawn`).
Brings in the features of the Pendragon estate maps editor 2.0.0:
- View filter (All / Perspective / Plan) for Place, Decor, Brush and bridge styles; the generator follows it (plan-view buildings, fields, forests, contour-line hills, moat, banks, motte, watermills on the river).
- New tools: Bank (F) and Relief (H, contour-line hills with slope zone); plan-view bridges (stone, timber); blue wash.
- New items: walls and enclosures (26), plan-view trees, forests, buildings, fields and marshes.
- Compass rose: 6 styles, rotation and size. Background tint. Built-in colour picker.
- Easier selection of areas (hover outline, click inside), Ctrl+D on lines and reliefs, compact tool column.
- Export window: size 25–200 %, auto-crop, keep/hide cartouche, compass, scale bar and arms, WebP/PNG/JPEG. Apply to scene uses it; the scene takes the image size.
- Estate map button shown to any player who owns at least one estate scene, with a chooser when they own several.
- All new texts in English and French.

## 0.2.0
- Stacking order for symbols (⇈ ↑ ↓ ⇊ buttons, Page Up / Page Down).

## 0.1.0
- First system-agnostic release, English and French interface, name sets, configurable coat of arms.
