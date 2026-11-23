# Reprise du projet

## État au 23 novembre 2026

Étape 2 terminée et scène de test transformée en chasse aux cibles. Ouvrir `projet/index.html` via Live Server, configuré sur le port 5501 dans `.vscode/settings.json`. Le socle comprend `config.js`, `vehicle.js`, `target.js`, `particle.js`, `rainbowglow.js`, `sketch.js` et p5.js 1.7.0 en local. Les formules et les règles de contribution sont dans [ARCHITECTURE.md](ARCHITECTURE.md) et [AGENTS.md](AGENTS.md).

Les tâches 1 et 2 de [la spécification](1-Specification.md) et les tâches sur les cibles multiples sont intégrées, avec les précisions demandées par le propriétaire : `pursue`, `wander`, `separation`, `evade`, automate d’endurance, contact au rayon, invulnérabilité, `CONFIG` et bonus.

## Ce qui fonctionne

- De 1 à 200 vaisseaux et de 0 à 20 cibles.
- Les vaisseaux utilisent `pursue` vers la cible détectée la plus proche et `wander` sinon, avec `separation` dans les deux cas.
- Les cibles utilisent `wander`, puis `evade` sur le vaisseau le plus proche selon l’automate `NORMAL`, `FUITE`, `EPUISEE`, `RECUPERATION`.
- Contact quand la distance entre centres est inférieure au rayon de la cible : perte d’un point de vie, réapparition et 0,5 s d’invulnérabilité clignotante.
- À la mort, explosion de particules, retrait de la cible et incrément du compteur de cibles tuées. La touche R relance la partie.
- Tous les poids sont réglables. Les curseurs lisent et écrivent `CONFIG`, que les agents relisent à chaque image.

## Bugs connus

Aucun bug constaté pendant la vérification. Le jeu d’escorte doit encore intégrer `boundaries()`, le suivi du leader, l’évitement des obstacles et les conditions de fin de partie.

## Dernière opération

Intégration des précisions sur les cibles. Vérifié dans Chrome via Live Server (port 5501), sans erreur de console, à 60 images/s :

- les 24 curseurs reçoivent leur valeur initiale de `CONFIG` ;
- avec 60 vaisseaux pendant 8 s, 28 impacts ont tous eu lieu à une distance inférieure au rayon de la cible ;
- l’écart minimal entre deux impacts d’une même cible est de 499 ms, ce qui confirme l’invulnérabilité ;
- 4 morts ont produit des explosions (80 particules au maximum), et les compteurs ainsi que le curseur sont restés synchronisés ;
- les transitions `NORMAL→FUITE`, `FUITE→EPUISEE`, `FUITE→RECUPERATION` et `RECUPERATION→NORMAL` ont été observées en jeu ;
- avec `dt` fixé, `FUITE→EPUISEE` prend 2,02 s, `EPUISEE→NORMAL` 1,00 s sans fuite possible, et la recharge partielle de E = 0,74 prend 0,27 s ;
- `evade` donne la force (7, 0) attendue pour V = 12 et vel = 5, ce qui confirme l’inversion de la vitesse désirée ;
- la séparation repousse du voisin et devient nulle hors du rayon ;
- la touche R remet le compteur à zéro, recrée 5 cibles et vide les particules ;
- le rendu du debug des vaisseaux (wander, séparation, détection) a été inspecté.

La connexion à Chrome a été coupée avant la capture des cibles en debug. Les couleurs des barres, le clignotement et l’explosion n’ont donc pas été vus à l’écran et restent à contrôler par le propriétaire.

## Dernières décisions

- `EPUISEE` et `RECUPERATION` rechargent au même rythme (une barre par seconde). Elles se distinguent par leur origine, épuisement complet ou fuite réussie, et par leur couleur, rouge ou orange. Les durées validées précédemment restent inchangées.
- Barre verte en `NORMAL`, bleue en `FUITE`, rouge en `EPUISEE`, orange en `RECUPERATION`.
- La séparation suit la formule de Reynolds : `pilotage(V × unitaire(Σ (p − pVoisin) / d²))`. L’écart avec la version « somme bornée » d’ARCHITECTURE est justifié dans ce fichier.
- Le menu des six modes, le repère en croix, le poids unique et le rayon de freinage ont été retirés. `arrive` reste dans `Vehicle` pour le joueur.
- La touche R recrée la population demandée au curseur, et non la population vivante.
- Cinq cibles au démarrage. La norme initiale de 0 à 7 px/image sert de vitesse maximale de croisière en `wander`.
- Le joueur sera un `Vehicle` dirigé par `arrive` vers la souris. Les suiveurs arriveront derrière le leader, esquiveront dans son cercle avant et garderont leurs distances.
- L’API reprend `pos`, `vel`, `acc`, `maxSpeed`, `maxForce`, `r`, `applyBehaviors` et `edges`. Le containment de Reynolds s’appelle `boundaries`.

## Prochaine étape

Attendre la validation de cette évolution par le propriétaire, notamment le contrôle visuel des barres, du clignotement et de l’explosion. Créer ensuite l’escorte jouable et ses conditions de victoire et de défaite (étape 3). L’étape 4 ajoutera les réglages et la vérification de la partie, l’étape 5 un `BehaviorManager` par véhicule. Chaque étape attend sa propre validation.
