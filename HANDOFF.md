# Reprise du projet

## État au 23 novembre 2026

Étape 2 terminée. Ouvrir `projet/index.html` via Live Server pour tester les six modes. Le socle comprend `vehicle.js`, `sketch.js` et p5.js 1.7.0 en local. Les formules et les règles de contribution sont dans [ARCHITECTURE.md](ARCHITECTURE.md) et [AGENTS.md](AGENTS.md).

Les tâches 1 et 2 de [la spécification](1-Specification.md) sont intégrées à cette scène. Les curseurs règlent jusqu’à 200 vaisseaux, leurs limites de mouvement et le dégradé radial. La case Debug sert d’état commun avec la touche D. La tâche 3 de la spécification reste à définir.

## Ce qui fonctionne

La scène affiche de 1 à 200 vaisseaux et, selon le mode, une cible pilotée par le pointeur ou une cible mobile. Le menu réinitialise la scène et la touche `d` affiche les vecteurs, le rayon de freinage, la prédiction ou le cercle de wander. Vérifié sur Chrome via Live Server sans erreur dans la console. Le contrôle de l’étape 2 a également couvert la fuite, la projection et la somme pondérée. Le contrôle de la spécification a exercé les six modes, les bornes de la flotte, l’accordéon, les curseurs, le halo et le debug.

## Bugs connus

Aucun bug constaté pendant la vérification. La scène de test utilise `edges()` pour les vaisseaux. Le jeu d’escorte doit encore intégrer `boundaries()`, le suivi du leader, l’évitement des obstacles et les conditions de fin de partie.

## Dernière opération

Ajout de réglages pour la taille des vaisseaux, le poids du comportement, le rayon de freinage, l’horizon de prédiction et les trois paramètres de wander. Les valeurs sont appliquées immédiatement et reprises par les vaisseaux ajoutés ensuite. Elles sont conservées lors d’un changement de mode. Le panneau regroupe les vaisseaux, les comportements et le halo. La spécification et le README décrivent les nouveaux réglages. Vérifié dans Chrome via Live Server sans erreur de console. Les contrôles ont couvert les bornes des curseurs, les 200 vaisseaux, la conservation des réglages après changement de mode, les effets de freinage/prédiction/wander et du poids. Le panneau a été inspecté à 1 440 px et son défilement au clavier vérifié à 390 px de largeur. La tâche 3 annulée reste à redéfinir.

## Dernières décisions

- Le joueur est un `Vehicle` dirigé par `arrive` vers la souris et déplacé par intégration de sa vitesse.
- Les suiveurs arrivent derrière le leader, esquivent dans son cercle avant et gardent leurs distances entre eux. Les paramètres de cette géométrie seront réglables.
- L’API reprend `pos`, `vel`, `acc`, `maxSpeed`, `maxForce`, `r`, `applyBehaviors` et `edges`. Le containment de Reynolds s’appelle `boundaries`.
- L’adresse prévue pour GitHub Pages figure dans le README. Le lien YouTube attend la vidéo du projet.

## Prochaine étape

Attendre la validation des réglages supplémentaires. Créer ensuite l’escorte jouable et ses conditions de victoire et de défaite. Le pilotage du joueur devra utiliser `arrive` vers la souris via `applyBehaviors()`. Dans la scène actuelle, la souris repositionne une cible de test.

L’étape 4 ajoutera les réglages et la vérification de la partie. L’étape 5 attachera un `BehaviorManager` à chaque véhicule. Chaque étape attend sa propre validation.
