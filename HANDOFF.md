# Reprise du projet

## État au 23 novembre 2026

Étape 2 terminée. Ouvrir `projet/index.html` via Live Server pour tester les six modes. Le socle comprend `vehicle.js`, `sketch.js` et p5.js 1.7.0 en local. Les formules et les règles de contribution sont dans [ARCHITECTURE.md](ARCHITECTURE.md) et [AGENTS.md](AGENTS.md).

Les tâches 1 et 2 de [la spécification](1-Specification.md) sont intégrées à cette scène. Les curseurs règlent jusqu’à 200 vaisseaux, leurs limites de mouvement et le dégradé radial. La case Debug sert d’état commun avec la touche D. La tâche 3 de la spécification reste à définir.

## Ce qui fonctionne

La scène affiche de 1 à 200 vaisseaux et, selon le mode, une cible pilotée par le pointeur ou une cible mobile. Le menu réinitialise la scène et la touche `d` affiche les vecteurs, le rayon de freinage, la prédiction ou le cercle de wander. Vérifié sur Chrome via Live Server sans erreur dans la console. Le contrôle de l’étape 2 a également couvert la fuite, la projection et la somme pondérée. Le contrôle de la spécification a exercé les six modes, les bornes de la flotte, l’accordéon, les curseurs, le halo et le debug.

## Bugs connus

Aucun bug constaté pendant la vérification. La scène de test utilise `edges()` pour les vaisseaux. Le jeu d’escorte doit encore intégrer `boundaries()`, le suivi du leader, l’évitement des obstacles et les conditions de fin de partie.

## Dernière opération

Annulation de la tâche 3 à la demande du propriétaire. La scène revient à la version du commit `4b3749a`, avec le canvas de 1 600 × 900 px, les six modes, les curseurs et le halo arc-en-ciel. La cible suit de nouveau la souris en modes `seek`, `arrive` et `flee`. La tâche 3 reste à redéfinir. Le code de `projet/` correspond à celui de `4b3749a`. Chrome via Live Server confirme le retour à la scène précédente et une console sans erreur.

## Dernières décisions

- Le joueur est un `Vehicle` dirigé par `arrive` vers la souris et déplacé par intégration de sa vitesse.
- Les suiveurs arrivent derrière le leader, esquivent dans son cercle avant et gardent leurs distances entre eux. Les paramètres de cette géométrie seront réglables.
- L’API reprend `pos`, `vel`, `acc`, `maxSpeed`, `maxForce`, `r`, `applyBehaviors` et `edges`. Le containment de Reynolds s’appelle `boundaries`.
- L’adresse prévue pour GitHub Pages figure dans le README. Le lien YouTube attend la vidéo du projet.

## Prochaine étape

Attendre la validation de l’étape 2. Créer ensuite l’escorte jouable et ses conditions de victoire et de défaite. Le pilotage du joueur devra utiliser `arrive` vers la souris via `applyBehaviors()`. Dans la scène actuelle, la souris repositionne une cible de test.

L’étape 4 ajoutera les réglages et la vérification de la partie. L’étape 5 attachera un `BehaviorManager` à chaque véhicule. Chaque étape attend sa propre validation.
