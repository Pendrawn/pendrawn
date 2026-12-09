<p align="center"><img src="media/pendrawn-icon-256.png" width="160" alt="Pendrawn"></p>

# Pendrawn - Engraved Estate Maps

*Français plus bas.*

Generate and draw maps of manors, fiefs or village estates in the style of an old engraved map inside Foundry VTT (works with any game system) or in your browser with the standalone version.
Use them as background on FoundryVTT scenes, or export them as images.

## Features
- **Generator**: one click gives a complete estate (manor house, villages, fields, woods, hills, river with bridges, roads, chapel, mill, boundary). Same seed, same map. Place-name sets: English, French, German, and English landscape with French-style names.
- **Perspective or plan**: a View filter switches between engraved symbols drawn in perspective and items seen from above (buildings, fields, forests, walls and enclosures, contour-line hills, banks and ditches, plan-view bridges); the generator follows it.
- **Symbols** (version 1.0.2): 2,403 — 605 seen from above, 1,768 in perspective, 30 for both views; 2,279 engraved images by K. M. Alexander and 124 drawn by the code.
- **Editor**: place symbols and decorations, paint terrain with a brush, draw rivers, roads (three kinds), bodies of water and boundaries, colour washes, texts, bridges (three styles), cartouche, compass rose (6 styles), scale bar, frame, background tint, coat of arms, stacking order.
- **Stored in the scene**: the editable map is saved in the scene itself; reopen the editor any time to change it. **Apply to scene** exports an image (size, cropping and format chosen in the export window) and sets it as the scene background.
- **Players**: a player who owns a scene can open the editor for it. If players cannot upload files, the image is relayed through the GM's browser.
- Interface in English and French (follows Foundry's language).

## Use
### In Foundry VTT (module)
1. Install the module (see **Install** below) and enable it in your world (Game Settings › Manage Modules).
2. Open the scene that will receive the map.
3. Click the **Estate map** button in the token controls (left toolbar), or right-click the scene in the Scenes directory and choose **Estate map**.
4. Generate or draw the map, then click **Apply to scene**: the image becomes the scene background, and the editable map is kept in the scene, ready to be reopened and changed.

To let a player draw the map of their own estate: as GM, right-click the scene in the Scenes directory, choose **Map owner…** and pick the player (Foundry 14 no longer offers scene ownership in its own menus). That player then opens the editor with the **Estate map** button, whatever scene is displayed, and can apply the map; if players cannot upload files, the image goes through the GM's browser.

From a macro: `game.modules.get("pendrawn").api.open("<scene id>")`; to set the owner: `api.setOwner("<scene id>", "<user id>", true)` (the last value lets the other players see the scene).

### In your browser (standalone)
Open https://pendrawn.github.io/pendrawn/: nothing to install, no Foundry needed. Maps are kept in your browser; use **Save (.json)** to keep an editable copy, which **Open…** loads back into the editor (in the browser or in Foundry), and **Export image** to use the map elsewhere.

## Settings
- **Image folder**: where applied images are stored (default `assets/pendrawn`).
- **Coat of arms pages**: journal page names that hold a coat of arms image (default: Heraldry, Coat of arms, Blason, Armoiries, Wappen).
- **Actor coat of arms field**: actor field holding a coat of arms image, if your system has one (for example `system.heraldry` with Pendragon).
- **Resize the scene**: give the scene the size of the image when applying.

## Support the project
Pendrawn is free. If it is useful at your table and you would like to support its development, you can buy me a coffee on Ko-fi: https://ko-fi.com/tontione

[![Support me on Ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/tontione)

## Install
In Foundry, Add-on Modules › Install Module, search for “Pendrawn”, or paste this manifest URL:
`https://github.com/Pendrawn/pendrawn/releases/latest/download/module.json`

Bugs and ideas: https://github.com/Pendrawn/pendrawn/issues

## Where it comes from
*Pendrawn* was born from a *Pendragon* roleplaying campaign (hence its name, a nod to both *Pendr…agon* and *pen-drawn*, drawn with a quill): we wanted every player-knight's manor to have its own map, in the spirit of old engraved maps, and to watch the estate change from one Winter Phase to the next. The tool grew from there, then became system agnostic so that any medieval or fantasy game can use it. *Pendragon* players get a small extra: the coat of arms is read straight from the character sheet (setting “Actor coat of arms field” = `system.heraldry`).

*Pendragon* is a trademark of Chaosium Inc. Pendrawn is an independent project; it is not affiliated with, nor endorsed by, Chaosium, and it contains no Chaosium content.

## Credits and licences
- Code: MIT License (see `LICENSE`; third-party assets are listed in `NOTICE.md`).
- Engraved symbols: K. M. Alexander's free map brush sets (Vischer, Blaeu, Braun, L'Isle, Gomboust, Donia, Hogenburg, de Fer, Mercator, Zatta, Müller, Walser, Lumbia), released under **CC0** (public domain) — https://kmalexander.com/free-stuff/fantasy-map-brushes/. Plan-view mountains: K. M. Alexander’s *19th Century Mountains*, **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/), whose pattern-brush tiles are laid along new paths for Pendrawn — PNG conversions by Richard Moyer. Symbols recoloured and cropped for this module.
- Typeface: IM Fell English and IM Fell English SC by Igino Marini, SIL Open Font License 1.1 (see `editor/fonts/OFL.txt`).
- Walls and enclosures, plan-view items, bridges, roads, reliefs, banks, washes, frames, compass roses, figures, animals and other decorations without a K. M. Alexander sprite are drawn by the module.
- Design and direction: Tontione. Code written with the help of **Claude** (Anthropic), an AI assistant; the engraved symbols and the typeface are the human-made works credited above.

---

# Pendrawn - Cartographie à l'ancienne

Générez et dessinez des cartes de manoirs, fiefs ou villages dans le style d'une carte ancienne manuscrite dans Foundry VTT (avec n'importe quel système de jeu) ou directement dans votre navigateur pour la version autonome. Utilisez-les comme image de fond de vos scènes, ou exportez-les sous forme d'images.

## Fonctions
- **Générateur** : un clic donne un domaine complet (demeure, villages, champs, bois, collines, rivière et ponts, chemins, chapelle, moulin, limites). Même graine, même carte. Jeux de noms : anglais, français, allemands, et campagne anglaise avec des noms francisés.
- **Perspective ou plan** : un filtre Vue bascule entre les symboles en perspective et les éléments vus de dessus (bâtiments, champs, forêts, murs et enceintes, collines en courbes de niveau, talus et fossés, ponts en plan) ; le générateur le suit.
- **Symboles** (version 1.0.2) : 2 403 — 605 vus de dessus, 1 768 en perspective, 30 pour les deux vues ; 2 279 gravures de K. M. Alexander et 124 dessinés par le code.
- **Éditeur** : lieux et décors, pinceau de terrain, rivières, chemins (trois types), étendues d'eau, limites, lavis de couleur, textes, ponts (trois styles), cartouche, rose des vents (6 styles), échelle, cadre, teinte du fond, blason, ordre de superposition.
- **Rangée dans la scène** : la carte modifiable est enregistrée dans la scène elle-même. **Appliquer à la scène** exporte l’image (taille, recadrage et format dans la fenêtre d’export) et la met en fond de la scène.
- **Joueurs** : un joueur propriétaire d'une scène peut ouvrir l'éditeur pour cette scène. S'il n'a pas le droit de téléverser, l'image passe par le navigateur du MJ.
- Interface en français et en anglais (suit la langue de Foundry).

## Utilisation
### Dans Foundry VTT (module)
1. Installer le module (voir **Installation** plus bas) et l'activer dans votre monde (Paramètres › Gérer les modules).
2. Ouvrir la scène qui recevra la carte.
3. Cliquer sur le bouton **Cartographie - Pendrawn** dans les outils des jetons (barre de gauche), ou faire un clic droit sur la scène dans le répertoire des scènes et choisir **Cartographie - Pendrawn**.
4. Générer ou dessiner la carte, puis cliquer sur **Appliquer à la scène** : l'image devient le fond de la scène, et la carte modifiable reste enregistrée dans la scène, prête à être rouverte et retouchée.

Pour qu'un joueur dessine la carte de son propre domaine : en tant que MJ, faire un clic droit sur la scène dans le répertoire des scènes, choisir **Propriétaire de la carte…** et désigner le joueur (Foundry 14 ne propose plus de régler les droits d'une scène dans ses propres menus). Ce joueur ouvre ensuite l'éditeur avec le bouton **Cartographie - Pendrawn**, quelle que soit la scène affichée, et peut y appliquer la carte ; si les joueurs ne peuvent pas téléverser de fichiers, l'image passe par le navigateur du MJ.

Depuis une macro : `game.modules.get("pendrawn").api.open("<id de scène>")` ; pour désigner le propriétaire : `api.setOwner("<id de scène>", "<id du joueur>", true)` (la dernière valeur laisse les autres joueurs voir la scène).

### Dans le navigateur (version autonome)
Ouvrir https://pendrawn.github.io/pendrawn/ : rien à installer, pas besoin de Foundry. Les cartes restent dans votre navigateur ; **Enregistrer (.json)** en garde une copie modifiable, que le bouton **Ouvrir…** recharge dans l'éditeur (dans le navigateur comme dans Foundry), et **Exporter l'image** permet d'utiliser la carte ailleurs.

## Réglages
- **Dossier des images** : où sont déposées les images appliquées aux scènes (par défaut `assets/pendrawn`).
- **Pages des blasons** : noms de pages de journal contenant une image de blason (par défaut : Heraldry, Coat of arms, Blason, Armoiries, Wappen).
- **Champ de blason des acteurs** : champ d'acteur contenant une image de blason, si votre système en a un (par exemple `system.heraldry` avec Pendragon).
- **Redimensionner la scène** : donne à la scène la taille de l'image quand la carte est appliquée.

## Soutenir le projet
Pendrawn est gratuit. S'il vous rend service et que vous souhaitez soutenir son développement, vous pouvez m'offrir un café sur Ko-fi : https://ko-fi.com/tontione

[![Soutenir sur Ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/tontione)

## Installation
Dans Foundry, Modules › Installer un module, cherchez « Pendrawn », ou collez l'URL du manifeste :
`https://github.com/Pendrawn/pendrawn/releases/latest/download/module.json`

Bugs et idées : https://github.com/Pendrawn/pendrawn/issues

## D'où ça vient
*Pendrawn* est né d'une campagne du jeu de rôle *Pendragon* (d'où son nom, un clin d'œil : *Pendr…agon* et *pen-drawn*, dessiné à la plume)&nbsp;: nous voulions que le manoir de chaque chevalier ait sa propre carte, dans le style des cartes médiévales manuscrites, et voir le domaine évoluer d'une Phase d'hiver à l'autre. L'outil a grandi à partir de là, puis il est devenu indépendant de tout système pour servir à n'importe quel jeu médiéval ou de fantasy. Les joueurs de *Pendragon* ont un petit bonus : le blason est lu directement sur la fiche du personnage (réglage « Champ de blason des acteurs » = `system.heraldry`).

*Pendragon* est une marque de Chaosium Inc. Pendrawn est un projet indépendant, sans lien avec Chaosium ni approuvé par elle, et ne contient aucun contenu de Chaosium.

## Crédits et licences
- Code : licence MIT (voir `LICENSE` ; les éléments tiers sont listés dans `NOTICE.md`).
- Symboles : jeux de pinceaux gratuits de K. M. Alexander (Vischer, Blaeu, Braun, L'Isle, Gomboust, Donia, Hogenburg, de Fer, Mercator, Zatta, Müller, Walser, Lumbia), sous licence **CC0** (domaine public) — https://kmalexander.com/free-stuff/fantasy-map-brushes/. Montagnes vues de dessus : *19th Century Mountains* de K. M. Alexander, sous licence **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/), dont les motifs sont disposés le long de nouveaux tracés pour Pendrawn — conversions PNG de Richard Moyer.
- Police : IM Fell English et IM Fell English SC d'Igino Marini, SIL Open Font License 1.1.
- Conception et direction : Tontione. Code écrit avec l'aide de **Claude** (Anthropic), un assistant d'intelligence artificielle ; les symboles et la police sont les œuvres humaines créditées ci-dessus.
