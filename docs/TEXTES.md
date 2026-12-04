# Réécrire les textes de Pendrawn

Tous les textes affichés par Pendrawn sont maintenant dans quelques fichiers, séparés du code.
Ce sont eux qu’il faut réécrire (et faire relire en anglais) pour respecter la politique de Foundry
sur l’IA : les textes de l’interface doivent être écrits par un humain.

## Les fichiers

| Fichier | Contenu |
|---|---|
| `editor/lang/fr.json` | tous les textes de l’éditeur en français (boutons, panneaux, info-bulles, messages) |
| `editor/lang/help.fr.html` | le mode d’emploi (bouton « ? ») |
| `editor/data/names.json` | les noms de lieux du générateur |
| `lang/fr.json` | les textes du module dans Foundry (bouton de la barre d’outils, réglages, messages) |
| `editor/lang/en.json`, `editor/lang/help.en.html`, `lang/en.json` | les mêmes en anglais, à traduire ensuite puis faire relire par un anglophone |

## Comment réécrire `editor/lang/fr.json`

Chaque ligne a deux parties :

```json
"Garder cartouche, rose des vents, échelle et blason": "Garder cartouche, rose des vents, échelle et blason",
```

- **à gauche : l’identifiant.** C’est le texte tel qu’il est écrit dans le code. **Ne pas y toucher.**
- **à droite : le texte affiché.** C’est lui qu’on réécrit, librement :

```json
"Garder cartouche, rose des vents, échelle et blason": "Conserver les ornements (cartouche, rose, échelle, blason)",
```

Quelques règles :

- garder les guillemets `"` autour des deux parties, les deux-points entre elles et la virgule en fin de ligne
  (sauf la dernière ligne d’une rubrique) ;
- pour mettre un guillemet dans un texte, utiliser « » ou écrire `\"` ;
- `{1}`, `{2}` sont remplacés par un nombre ou un nom : les garder (on peut les déplacer dans la phrase) ;
- quelques identifiants servent de note et n’ont pas la même valeur à droite, par exemple
  `"Unités de l’échelle": "lieue, mille, perche, …"` (liste séparée par des virgules) ou
  `"Annuler (fermer la fenêtre)": "Annuler"` ;
- les rubriques (`"index.html"`, `"panel.js"`…) indiquent seulement où le texte apparaît en premier.

Dans `help.fr.html`, on réécrit le texte entre les balises (`<b>`, `<li>`, `<h3>`…) sans toucher aux balises.
Dans `names.json`, `{n}` est le nom tiré au sort et `{de n}` donne « de … » ou « d’… ».

## Suivre l’avancement

```
node tools/textes.mjs
```

affiche combien de textes sont réécrits, liste ceux qui ne le sont pas encore, et signale les erreurs
(un `{1}` oublié, un texte vide, un texte présent dans une langue mais pas dans l’autre).
`node tools/textes.mjs --tout` montre aussi les textes déjà réécrits.

Le script compare `fr.json` à `tools/fr-origine.json`, qui garde les textes d’origine écrits avec l’IA,
et à `tools/fr-valide.json`, qui liste les textes relus et validés tels quels.
Un texte qu’on décide de garder tel quel (un mot simple comme « Pont ») restera dans la liste
« pas encore réécrits » : c’est normal.

## Voir le résultat

Le plus simple : pousser les modifications sur GitHub (dans la branche de travail), puis tester le module
dans Foundry, ou lancer l’éditeur sur son ordinateur (voir `editor/README.md`, « Testing locally »).

## État au 4 décembre 2026

- Textes français de l’éditeur : réécrits ou relus et validés par Tontione (`tools/fr-valide.json`).
- Noms de lieux du générateur (`editor/data/names.json`) : complétés et validés par Tontione.
- Traduction anglaise (`editor/lang/en.json`, `editor/lang/help.en.html`, `lang/en.json`) : **pas encore relue** ; à faire relire par une personne anglophone.
- Tout texte ajouté ensuite par l’IA apparaîtra de nouveau dans `node tools/textes.mjs` (absent de `fr-valide.json`).
