# Crédits

## Photos (accueil, cartes de transition entre saisons, bilan)

Ces photos servent uniquement de fonds à l’accueil, aux cartes de transition entre saisons et au bilan de l’année. Elles ne servent jamais de fond au terrain de jeu, ni de modèle pour la carte.

| Fichier | Titre | Source | Droits |
| --- | --- | --- | --- |
| `assets/reference/A Kingdom Landscape_ Castle, Villages, River & Farmers _ AI Art Generator _ Easy-Peasy.AI.jpg` | A Kingdom Landscape: Castle, Villages, River & Farmers | Easy-Peasy.AI (générateur d’images) | Utilisée avec autorisation |
| `assets/reference/# This hidden mountain paradise has 46 ancient stone villages frozen in time (Greece's best-kept secret rivals Santorini).jpg` | This hidden mountain paradise has 46 ancient stone villages frozen in time | Article de voyage (lien à compléter) | Utilisée avec autorisation |
| `assets/reference/Iconic TV Show Locations - LifeShouts.com.jpg` | Iconic TV Show Locations | LifeShouts.com | Utilisée avec autorisation |
| `assets/reference/Winter fall in scenic countryside with small village and mountains.jpg` | Winter fall in scenic countryside with small village and mountains | Lien à compléter | Utilisée avec autorisation |

## Images de la vallée (modèle de la carte)

| Fichier | Rôle | Droits |
| --- | --- | --- |
| `assets/reference/vallee/printemps.png`, `ete.png`, `automne.png`, `hiver.png` | La même vallée aux quatre saisons : modèle de la carte et de ses couleurs, redessinée en p5.js (jamais affichée dans le jeu) | Images générées par l’auteur |

## Code

Comportements de pilotage copiés du cours de Michel Buffa (dossiers de `prof-buffa/`), d’après Craig Reynolds ; p5.js et p5.sound (licence LGPL).

## Terrain illustré du printemps

`assets/concepts/vallee-printemps-v1.png` : illustration générée avec l’outil de génération d’images, à partir de la référence printemps fournie par le propriétaire. Adaptation et utilisation comme terrain approuvées par le propriétaire le 30 novembre 2026. Les animaux sont dessinés séparément par le jeu. Les quatre photos d’accueil restent réservées aux écrans hors terrain.

## Jeu 3D (version-3d/)

| Fichier | Modèle | Auteur, source | Licence |
| --- | --- | --- | --- |
| `sheep.glb` | Sheep (mouton animé ; agneau et bélier en sont des variantes signalées : échelle, teinte, cornes construites en 3D) | tevy, https://tevy.dev/models/sheep | CC0 1.0 |
| `dog.glb` | Border Collie (animé : Idle, Walk, Trot, Run, Sit, Bark) | vinish.dev, https://vinish.dev/free-3d-models/dogs | CC BY 4.0 |
| `wolf.glb` | Wolf (animé : Idle, Walk, Gallop, Attack, Eating) | Quaternius, https://poly.pizza/m/P1gU3Qkr9r | CC0 1.0 |
| `house.glb` | Timber-Framed House (toit de chaume) | tevy | CC0 1.0 |
| `tree.glb` | Young Norway Spruce (forêt) | tevy | CC0 1.0 |
| `cherry.glb` | Cherry Blossom Tree (printemps) | tevy, https://tevy.dev/models/cherry-blossom-tree | CC0 1.0 |
| `beech.glb` | European Beech (été, automne ; nu en hiver) | tevy, https://tevy.dev/models/european-beech | CC0 1.0 |
| `mountains.glb` | Forested Mountain Ridge | tevy | CC0 1.0 |
| `grass.glb` | Meadow Grass Patch (herbe instanciée) | tevy | CC0 1.0 |
| `wall.glb` | Dry-Stone Field Wall (murets) | tevy | CC0 1.0 |
| `boulder.glb` | Granite Boulder (rochers, gué, rapides) | tevy, https://tevy.dev/models/granite-boulder | CC0 1.0 |
| `cattail.glb` | Cattail Clump (roseaux de la rive) | tevy, https://tevy.dev/models/cattail-clump | CC0 1.0 |
| `lupine.glb` | Lupine Clump (fleurs des pâturages) | tevy, https://tevy.dev/models/lupine-clump | CC0 1.0 |

Versions, empreintes et dimensions : `version-3d/assets/sources.json`. Église, pont voûté, ruches, congères, clôtures et enclos : géométries Three.js construites par le jeu.

**Sons** : aboiement enregistré `version-3d/assets/sons/aboiement.wav` — « Dog barking mono », Brandon Morris (soumis par HaelDB), https://opengameart.org/content/dog-barking-mono, licence CC0. Tous les autres sons (bêlements, loups, rivière, cloche, vent, ambiances, musique) sont générés par le code (Web Audio API, `version-3d/audio.js`).

**Bibliothèques** : Three.js 0.170.0 (MIT) ; TensorFlow.js 4.20.0 (Apache 2.0, même version que le dossier 9b du cours) ; p5.js et p5.sound (LGPL).

## Première scène 3D

Mouton animé et décor : tevy (https://tevy.dev/models), CC0 1.0. Border Collie : vinish.dev (https://vinish.dev/free-3d-models/dogs), CC BY 4.0, modèle non recoloré, animations originales dont la vitesse de lecture suit la simulation. Three.js 0.170.0 : MIT. Détails, versions et limites dans version-3d/README.md et version-3d/assets/sources.json.
