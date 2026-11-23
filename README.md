# Jeu d’escorte · Steering Behaviors

Projet de Master IA2 pour le cours de Michel Buffa. Le joueur guidé à la souris escorte des sondes jusqu’à une balise à travers des obstacles et des agents adverses. Ce dépôt est un fork du [dépôt pédagogique de Michel Buffa](https://github.com/micbuffa/SteeringBehavioursM2IA2_Marrakech_2026_2027).

La scène de test de l’étape 2 est disponible. Elle permet d’essayer `seek`, `arrive`, `flee`, `pursue`, `evade` et `wander`. Le jeu d’escorte viendra à l’étape 3.

## Lancer le jeu

Ouvrir le dépôt dans VS Code et lancer Live Server depuis `projet/index.html`. Le canvas mesure 1 600 × 900 px et s’adapte à la largeur disponible.

Cinq cibles circulaires apparaissent au démarrage avec une couleur claire, un rayon aléatoire et 5 à 10 points de vie. Les vaisseaux poursuivent avec `seek` la cible la plus proche dans leur rayon de détection. À moins de 5 px de son centre, elle perd un point de vie et se repositionne si elle survit. À zéro, elle disparaît et le compteur en haut à droite diminue.

Les cibles détectent les vaisseaux et fuient jusqu’à la distance de sécurité ou pendant 2 secondes au maximum. Leur barre d’endurance se recharge ensuite en orange, en 1 seconde après épuisement. Elles reprennent la fuite une fois la barre pleine. Le chiffre sombre au centre indique les points de vie restants.

Ouvrir **Réglages** pour changer le nombre de cibles (0 à 20), les rayons de détection, la distance de sécurité et les limites de fuite. Les curseurs des vaisseaux, des comportements et du halo restent disponibles. Les valeurs sont conservées au changement de mode et reprises par les nouveaux agents. Les plages sont détaillées dans [la spécification](1-Specification.md).

La case **Debug** et la touche **D** affichent les vitesses en rouge et les cercles de détection. Les pointillés orange montrent la distance de sécurité des cibles en fuite. Hors détection, les vaisseaux suivent le mode choisi dans le menu. Le repère en croix suit la souris en `seek`, `arrive` et `flee`, et se déplace en `pursue` et `evade`. `wander` produit une promenade autonome.

Le jeu sera publié sur [GitHub Pages](https://amallikama.github.io/SteeringBehavioursM2IA2_Marrakech_2026_2027/projet/). Le lien de la vidéo YouTube reste à renseigner après publication de la vidéo.

## Commandes prévues pour le jeu

| Commande | Action |
| --- | --- |
| Souris | Guider le joueur. Il ralentit à l’approche du pointeur. |
| `d` | Afficher ou masquer les vecteurs et les rayons de debug. |
| Curseurs | Régler les vitesses, les forces, les poids, les rayons et les distances. |

## Comportements prévus

Le joueur utilise `arrive`. Les sondes suivent un point derrière le joueur avec `arrive`, utilisent `evade` lorsqu’elles entrent dans son cercle avant, et se répartissent avec `separation`. Les adversaires patrouillent avec `wander` et anticipent les sondes avec `pursue`. Les agents peuvent contourner les obstacles et revenir dans l’aire de jeu avec `boundaries`. Voir [l’architecture et les formules](ARCHITECTURE.md).

## Outils

IDE utilisé pour le projet — Visual Studio Code avec Live Server et l’extension Codex. Modèle IA indiqué pour le projet — GPT-6.2 Astra.

## MON EXPERIENCE

### Pourquoi ce jeu

### Comportements choisis

### Réglages

### Difficultés

### Solutions
