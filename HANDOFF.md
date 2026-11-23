# Reprise du projet

## État au 23 novembre 2026

Étape 1 terminée. Le dépôt contient les exemples du cours et la documentation du jeu d’escorte. `projet/` reste à créer. Les règles de contribution sont dans [AGENTS.md](AGENTS.md) et les formules dans [ARCHITECTURE.md](ARCHITECTURE.md).

## Ce qui est vérifiable

Les instructions pour les assistants renvoient vers `AGENTS.md`. Les exemples fournissent la version locale p5.js 1.7.0 à reprendre. Contrôler le contenu du commit avec `git show --name-only HEAD` et afficher le diagramme de classes dans l’aperçu Markdown de GitHub. La console du jeu sera vérifiée dès qu’une scène pourra être ouverte dans Live Server.

## Bugs connus

Le jeu n’a pas encore d’exécutable. Aucun défaut d’exécution du jeu n’a donc pu être constaté à cette étape.

## Dernières décisions

- Le joueur est un `Vehicle` dirigé par `arrive` vers la souris et déplacé par intégration de sa vitesse.
- Les suiveurs arrivent derrière le leader, esquivent dans son cercle avant et gardent leurs distances entre eux. Les paramètres de cette géométrie seront réglables.
- L’API reprend `pos`, `vel`, `acc`, `maxSpeed`, `maxForce`, `r`, `applyBehaviors` et `edges`. Le containment de Reynolds s’appelle `boundaries`.
- L’adresse prévue pour GitHub Pages figure dans le README. Le lien YouTube attend la vidéo du projet.

## Prochaine étape

Attendre la validation de l’étape 1. Ensuite, créer le socle p5.js sous `projet/` et tester `seek`, `arrive`, `flee`, `pursue`, `evade` et `wander` dans une scène minimale avec Live Server. Contrôler la console et inclure les trois mises à jour documentaires dans le commit.

Après validation de ce socle, l’étape 3 porte sur le jeu d’escorte, l’étape 4 sur les réglages et la vérification de la partie, puis l’étape 5 ajoute `BehaviorManager` à chaque véhicule. Chaque étape attend sa propre validation.
