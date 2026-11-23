# Jeu d’escorte · Steering Behaviors

Projet de Master IA2 pour le cours de Michel Buffa. Le joueur guidé à la souris escorte des sondes jusqu’à une balise à travers des obstacles et des agents adverses. Ce dépôt est un fork du [dépôt pédagogique de Michel Buffa](https://github.com/micbuffa/SteeringBehavioursM2IA2_Marrakech_2026_2027).

La scène de test de l’étape 2 et les trois tâches de la spécification sont disponibles. Elle permet d’essayer `seek`, `arrive`, `flee`, `pursue`, `evade` et `wander`. Le jeu d’escorte viendra à l’étape 3.

## Lancer le jeu

Ouvrir le dépôt dans VS Code et lancer Live Server depuis `projet/index.html`. Le canvas mesure 1 600 × 900 px et s’adapte à la largeur disponible. Choisir un mode dans le menu. Dans `seek`, les vaisseaux suivent la cible circulaire verte, qui se déplace dans une direction aléatoire. Cocher **Fuir la cible** active `flee`, la décocher revient à `seek`. La case et le menu sont synchronisés. Les vaisseaux et la cible traversent les bords avec `edges()`. La cible se repositionne aléatoirement dès qu’un vaisseau entre dans son rayon. Les modes `pursue` et `evade` utilisent également cette cible mobile. En mode `arrive`, déplacer la souris dans le canvas pour repositionner la cible. Dans `wander`, le véhicule avance seul. La case **Debug** et la touche `D` affichent la vitesse en rouge, la force en orange et les repères en vert. L’accordéon **Réglages** pilote le nombre de vaisseaux, leur vitesse et leur accélération maximales, ainsi que le halo arc-en-ciel qui suit la souris. Les plages sont détaillées dans [la spécification](1-Specification.md).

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
