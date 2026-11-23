# Reprise du projet

## État au 23 novembre 2026

Étape 2 terminée. Ouvrir `projet/index.html` via Live Server pour tester les six modes. Le socle comprend `vehicle.js`, `sketch.js` et p5.js 1.7.0 en local. Les formules et les règles de contribution sont dans [ARCHITECTURE.md](ARCHITECTURE.md) et [AGENTS.md](AGENTS.md).

Les tâches 1 et 2 de [la spécification](1-Specification.md) sont intégrées à cette scène. Les curseurs règlent jusqu’à 200 vaisseaux, leurs limites de mouvement et le dégradé radial. La case Debug sert d’état commun avec la touche D. Les nouvelles tâches de cibles multiples, détection, fuite, endurance et points de vie sont intégrées.

## Ce qui fonctionne

La scène affiche de 1 à 200 vaisseaux et de 0 à 20 cibles circulaires. Les vaisseaux poursuivent la cible détectée la plus proche. Les cibles rebondissent, fuient avec endurance, perdent de la vie au contact et meurent à zéro. La case Debug et la touche `d` montrent les vecteurs et les rayons. Les réglages s’appliquent immédiatement aux agents présents et futurs. Les six modes restent accessibles hors détection.

## Bugs connus

Aucun bug constaté pendant la vérification. La scène de test utilise `edges()` pour les vaisseaux. Le jeu d’escorte doit encore intégrer `boundaries()`, le suivi du leader, l’évitement des obstacles et les conditions de fin de partie.

## Dernière opération

Intégration de `Target`, des cibles multiples et des nouveaux contrôles. Vérifié dans Chrome via Live Server sans erreur de console avec 0 à 20 cibles et jusqu’à 200 vaisseaux. Les contrôles ont couvert les quatre rebonds, la sélection de la plus proche, le seuil strict de contact à 5 px, un impact unique en cas de contacts simultanés, les limites temporaires de fuite, l’hystérésis jusqu’à la distance de sécurité, les 2 s d’endurance et la recharge de 1 s, la mort et la synchronisation du compteur. Le rendu des barres et des points de vie a été inspecté sur grand écran. Le panneau a été inspecté à 1 440 px et ses 19 curseurs sont accessibles au clavier à 390 px, sans débordement horizontal.

## Dernières décisions

- Cinq cibles au démarrage. Une direction aléatoire est multipliée par une vitesse signée entre −7 et +7, donnant une norme initiale de 0 à 7 px/image.
- Hors détection, les vaisseaux utilisent le mode choisi et son repère en croix.
- Un contact retire un point de vie. Une cible survivante conserve son endurance et sa vie après repositionnement. Les morts diminuent la valeur du curseur et le compteur.
- Les durées d’endurance sont en secondes. La récupération partielle est proportionnelle à l’endurance manquante, au rythme d’une barre par seconde.

- Le joueur est un `Vehicle` dirigé par `arrive` vers la souris et déplacé par intégration de sa vitesse.
- Les suiveurs arrivent derrière le leader, esquivent dans son cercle avant et gardent leurs distances entre eux. Les paramètres de cette géométrie seront réglables.
- L’API reprend `pos`, `vel`, `acc`, `maxSpeed`, `maxForce`, `r`, `applyBehaviors` et `edges`. Le containment de Reynolds s’appelle `boundaries`.
- L’adresse prévue pour GitHub Pages figure dans le README. Le lien YouTube attend la vidéo du projet.

## Prochaine étape

Attendre la validation des nouvelles tâches sur les cibles. Créer ensuite l’escorte jouable et ses conditions de victoire et de défaite. Le pilotage du joueur devra utiliser `arrive` vers la souris via `applyBehaviors()`. Dans la scène actuelle, la souris repositionne le repère du mode hors détection.

L’étape 4 ajoutera les réglages et la vérification de la partie. L’étape 5 attachera un `BehaviorManager` à chaque véhicule. Chaque étape attend sa propre validation.
