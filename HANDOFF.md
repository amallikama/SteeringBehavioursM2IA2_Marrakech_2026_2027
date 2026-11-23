# Reprise du projet

## État au 23 novembre 2026

Étape 2 terminée. Ouvrir `projet/index.html` via Live Server pour tester les six modes. Le socle comprend `vehicle.js`, `sketch.js` et p5.js 1.7.0 en local. Les formules et les règles de contribution sont dans [ARCHITECTURE.md](ARCHITECTURE.md) et [AGENTS.md](AGENTS.md).

## Ce qui fonctionne

La scène affiche un véhicule et, selon le mode, une cible pilotée par le pointeur ou une cible mobile. Le menu réinitialise la scène et la touche `d` affiche les vecteurs, le rayon de freinage, la prédiction ou le cercle de wander. Vérifié sur Chrome via Live Server sans erreur dans la console. Le contrôle a également vérifié le sens de la fuite, la projection et la somme pondérée.

## Bugs connus

Aucun bug constaté pendant la vérification. La scène de test utilise `edges()` pour le véhicule principal. Le jeu d’escorte doit encore intégrer `boundaries()`, le suivi du leader, l’évitement des obstacles et les conditions de fin de partie.

## Dernières décisions

- Le joueur est un `Vehicle` dirigé par `arrive` vers la souris et déplacé par intégration de sa vitesse.
- Les suiveurs arrivent derrière le leader, esquivent dans son cercle avant et gardent leurs distances entre eux. Les paramètres de cette géométrie seront réglables.
- L’API reprend `pos`, `vel`, `acc`, `maxSpeed`, `maxForce`, `r`, `applyBehaviors` et `edges`. Le containment de Reynolds s’appelle `boundaries`.
- L’adresse prévue pour GitHub Pages figure dans le README. Le lien YouTube attend la vidéo du projet.

## Prochaine étape

Attendre la validation de l’étape 2. Créer ensuite l’escorte jouable et ses conditions de victoire et de défaite. Le pilotage du joueur devra utiliser `arrive` vers la souris via `applyBehaviors()`. Dans la scène actuelle, la souris repositionne une cible de test.

L’étape 4 ajoutera les réglages et la vérification de la partie. L’étape 5 attachera un `BehaviorManager` à chaque véhicule. Chaque étape attend sa propre validation.
