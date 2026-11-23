# Jeu d’escorte · Steering Behaviors

Projet de Master IA2 pour le cours de Michel Buffa. Le joueur guidé à la souris escorte des sondes jusqu’à une balise à travers des obstacles et des agents adverses. Ce dépôt est un fork du [dépôt pédagogique de Michel Buffa](https://github.com/micbuffa/SteeringBehavioursM2IA2_Marrakech_2026_2027).

La scène actuelle est une chasse aux cibles qui sert de banc d’essai aux comportements. Le jeu d’escorte viendra à l’étape 3.

## Lancer le jeu

Ouvrir le dépôt dans VS Code et lancer Live Server depuis `projet/index.html`. Le canvas mesure 1 600 × 900 px et s’adapte à la largeur disponible. Tous les paramètres par défaut sont dans l’objet `CONFIG` de `projet/config.js`.

Le menu **Scénario** choisit la situation :

1. Les vaisseaux suivent la souris avec `arrive`.
2. Ils ignorent la souris, changent de direction au hasard toutes les 4 secondes et foncent avec `pursue` sur la première cible qu’ils voient.
3. Comme au scénario 2, mais les cibles fuient.

Dans tous les scénarios, les vaisseaux gardent leurs distances avec `separation`.

Cinq cibles circulaires apparaissent au démarrage avec une couleur claire, un rayon aléatoire et 5 à 10 points de vie. Quand le centre d’un vaisseau entre dans le cercle d’une cible, elle perd un point de vie, réapparaît ailleurs et clignote, invulnérable, pendant 0,5 s. À zéro, elle explose en particules et le compteur de cibles tuées augmente.

Les cibles errent avec `wander`. Au scénario 3, elles fuient le vaisseau le plus proche avec `evade`. La couleur de leur barre d’endurance suit leur état : verte au repos, bleue pendant la fuite (2 s au plus), rouge après épuisement, orange en récupération. Elles ne peuvent fuir à nouveau qu’avec une barre pleine. Le chiffre sombre au centre indique les points de vie restants.

Ouvrir **Réglages** pour changer le nombre d’agents, les rayons de détection et de séparation, la distance de sécurité, les limites de fuite, les horizons de prédiction et le poids de chaque comportement. Les réglages s’appliquent aussi aux nouveaux agents. Les plages sont détaillées dans [la spécification](1-Specification.md).

La musique et les effets sonores démarrent au premier clic ou à la première touche, comme l’exigent les navigateurs. Les cibles émettent un son lorsqu’elles sont touchées, lorsqu’elles meurent et lorsqu’elles commencent à fuir. Le panneau règle le volume de la musique et celui des effets. La case **Couper le son** et la touche **M** activent la sourdine.

La case **Debug** et la touche **D** affichent les vitesses en rouge, les forces en orange, les cercles de détection et de séparation, les points prédits, le cercle de freinage autour de la souris, le cap aléatoire des vaisseaux et les cercles Wander des cibles. Les pointillés orange montrent la distance de sécurité des cibles en fuite. La touche **R** relance la partie.

Le jeu sera publié sur [GitHub Pages](https://amallikama.github.io/SteeringBehavioursM2IA2_Marrakech_2026_2027/projet/). Le lien de la vidéo YouTube reste à renseigner après publication de la vidéo.

## Commandes prévues pour le jeu

| Commande | Action |
| --- | --- |
| Souris | Guider le joueur. Il ralentit à l’approche du pointeur. |
| `d` | Afficher ou masquer les vecteurs et les rayons de debug. |
| `r` | Relancer la partie. |
| `m` | Couper ou rétablir le son. |
| Curseurs | Régler les vitesses, les forces, les poids, les rayons et les distances. |

## Comportements prévus

Le joueur utilise `arrive`. Les sondes suivent un point derrière le joueur avec `arrive`, utilisent `evade` lorsqu’elles entrent dans son cercle avant, et se répartissent avec `separation`. Les adversaires patrouillent avec `wander` et anticipent les sondes avec `pursue`. Les agents peuvent contourner les obstacles et revenir dans l’aire de jeu avec `boundaries`. Voir [l’architecture et les formules](ARCHITECTURE.md).

## Crédits audio

La musique (`music.wav`) et les effets (`hit.wav`, `death.wav`, `flee.wav`) de `projet/assets/sounds/` ont été synthétisés pour ce projet par `projet/tools/generate_sounds.py`, avec numpy, sans aucun échantillon externe. Ils sont placés sous licence [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.fr). Pour les régénérer : `python3 projet/tools/generate_sounds.py`. La bibliothèque p5.sound 1.0.1 est distribuée sous licence MIT avec p5.js.

## Outils

IDE utilisé pour le projet — Visual Studio Code avec Live Server et l’extension Codex. Modèle IA indiqué pour le projet — GPT-6.2 Astra.

## MON EXPERIENCE

### Pourquoi ce jeu

### Comportements choisis

### Réglages

### Difficultés

### Solutions
