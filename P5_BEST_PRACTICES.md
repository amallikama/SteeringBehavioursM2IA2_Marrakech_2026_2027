# Bonnes pratiques p5.js

## Cycle du sketch

Créer le canvas, les sliders, les entités et les vecteurs de travail réutilisables dans `setup()`, appelé au démarrage. `draw()` lit les entrées, calcule les forces, met à jour les véhicules et dessine la scène. Pour les comportements de groupe, calculer les forces de tous les agents avant de les déplacer afin que chaque agent perçoive le même état de départ. [Référence p5.js 1.x](https://v1.p5js.org/reference/)

## Styles et vecteurs

Encadrer le dessin de chaque entité et de ses repères avec `push()` et `pop()`. Cela isole les couleurs, l’épaisseur des traits et les transformations comme `translate()` et `rotate()`. [Référence de `pop()`](https://v1.p5js.org/reference/p5/pop/)

`p5.Vector.sub(cible, pos)` retourne un nouveau vecteur et conserve les deux opérandes. `delta.sub(vel)` modifie `delta`. Pour réutiliser un vecteur de travail initialisé dans `setup()` ou dans le constructeur, écrire par exemple `delta.set(cible).sub(pos)`. Garder des vecteurs de travail distincts lorsque plusieurs résultats doivent rester disponibles pour la somme pondérée ou le debug. [Référence de `p5.Vector`](https://v1.p5js.org/reference/p5/p5.Vector/)

## Performance avec beaucoup d’agents

Éviter les créations de vecteurs, tableaux et éléments HTML répétées dans `draw()` quand les données peuvent être réutilisées. Comparer les distances au carré lors du filtrage des voisins, puis calculer la distance réelle quand la formule l’exige, par exemple pour la séparation en `1/distance`. Avec un parcours exhaustif, la recherche de voisins est quadratique. Mesurer le temps par image avec et sans debug, puis envisager une grille spatiale si les recherches de voisins dominent. [Guide p5.js sur l’optimisation](https://p5js.org/tutorials/how-to-optimize-your-sketches/) · [Voisinage et séparation chez Reynolds](https://www.red3d.com/cwr/steer/gdc99/)

## Version locale

Figer p5.js à la version **1.7.0** dans `projet/libraries/p5.min.js` en reprenant la version embarquée par les exemples. Charger le fichier avec un chemin relatif depuis `projet/index.html` pour utiliser la même version avec Live Server et GitHub Pages. [Publication officielle p5.js 1.7.0](https://github.com/processing/p5.js/releases/tag/v1.7.0)
