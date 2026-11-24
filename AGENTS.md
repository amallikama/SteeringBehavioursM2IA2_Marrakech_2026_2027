# Instructions du dépôt

Ce fichier est la référence commune de tous les assistants. Consulter aussi [l’architecture](ARCHITECTURE.md), [les pratiques p5.js](P5_BEST_PRACTICES.md), [les pratiques p5.js du cours](P5JS_BEST_PRACTICES.md) et [l’état de reprise](HANDOFF.md).

- Travailler uniquement dans ce dépôt. `origin` est le fork amallikama et `upstream` pointe vers le dépôt de Michel Buffa.
- Préserver tous les dossiers d’exemples du professeur, y compris ceux ajoutés ultérieurement par `upstream`, pour faciliter `git pull upstream main`.
- Placer le code sous `projet/` et la documentation à la racine. `.github/copilot-instructions.md` sert de renvoi pour Copilot.
- Garder une classe par fichier, sauf classe interne. Le nom est celui de la classe en minuscules, par exemple `Vehicle` dans `vehicle.js`. Ne jamais ajouter de doublon `Vehicule.js`.
- Commenter chaque comportement en français, avec sa formule et son lien avec Reynolds. Signaler et justifier les écarts avec le cours avant de les introduire.
- Après **chaque opération sur le projet**, mettre à jour `HANDOFF.md` avec le résultat, les vérifications et la prochaine étape.
- Après **chaque modification de code**, mettre à jour `README.md`, `HANDOFF.md` et `CHANGELOG.md` **dans le même commit**. Laisser les rubriques de `MON EXPERIENCE` au propriétaire.
- Avancer par étapes testables, avec un commit local clair à chaque étape. À la fin de chacune, résumer le travail et les fichiers créés, indiquer comment tester, puis attendre la validation du propriétaire. Demander son accord avant tout push.
- Pour une étape jouable, vérifier le scénario concerné via Live Server et contrôler la console du navigateur avant d’annoncer la fin de l’étape.

## Règles du cours

Règles apportées par `upstream` (Michel Buffa), à appliquer en plus des règles ci-dessus.

1. **Tout élément graphique animé ou potentiellement mobile** est un `Vehicle` ou une sous-classe (`extends Vehicle`) et se déplace par les steering behaviors (`applyForce()` puis `update()`). Cela vaut aussi pour les éléments fixes qui pourraient bouger : obstacles, cibles, bonus, murs mobiles.
2. **Tout objet spécialisé** (joueur, ennemi, vaisseau, score animé, missile, particule…) hérite de `Vehicle`, dans son propre fichier.
3. **Comportements purs** : `seek`, `flee`, `arrive`, `pursue`, `evade`, `wander`, `avoid`, `separate`, `cohesion`, `align`, `follow`, `boundaries`… retournent une force `p5.Vector` bornée par `maxForce`, sans modifier `acc` directement. `applyBehaviors()` pondère les forces et appelle `applyForce()`, puis `update()` intègre.
4. **Mode debug** : `static debug = false` sur `Vehicle` pour tracer vecteurs, zones de freinage et capteurs.
5. **Performance p5.js** : `push()`/`pop()` autour de `show()`, distances au carré (`magSq()`) plutôt que `dist()` ou `copy()` dans les boucles en O(n²), éléments DOM mis en cache dans `setup()`, scripts chargés dans le bon ordre dans `index.html`, `p5.disableFriendlyErrors = true` si la performance l’exige. Détails dans [P5JS_BEST_PRACTICES.md](P5JS_BEST_PRACTICES.md).
6. **Inventaire du README** : `./scripts/update-readme.sh` régénère uniquement le bloc `AUTO-GENERATED:SKETCHES` de `README.md`. Le lancer après l’ajout ou la suppression d’un dossier ou d’une classe.

## Travail sur les avions

La consigne du propriétaire du 24 novembre 2026 autorise le travail directement dans `2-PursueEvade/`, sur la branche `avions`. Pour ce chantier, la spécification est `2-PursueEvade/2-Specification.md`. Conserver les noms des classes et méthodes du cours. Attendre la validation du plan avant le code, puis la validation de chaque tâche avant la suivante.

Le propriétaire a ensuite demandé de réaliser toutes les tâches restantes du chantier avions : poursuivre les tâches 2 à 8 sans attendre de validations intermédiaires, en conservant les vérifications et commits par tâche.

Pour la nouvelle série 9 à 14, le propriétaire demande à nouveau une validation entre chaque tâche. La dérogation précédente ne concernait que les tâches 2 à 8.

## Travail sur l’arrivée

La consigne du propriétaire du 24 novembre 2026 autorise le travail directement dans `3-Arrival/`, sur la branche `arrival` (créée depuis `avions`). La spécification est `3-Arrival/3-Specification.md`. Ne pas modifier `3-Arrival_correction/`. Conserver les fichiers et méthodes du professeur (`seek`, `arrive(target, d)`, `applyForce`, `update`, `show`, `Vehicle.debug`) ; tout élément animé est un `Vehicle` ou une sous-classe ; paramètres dans `CONFIG`. Après validation du plan, le propriétaire a demandé de réaliser toutes les tâches 0 à 6 à la suite, avec une vérification navigateur et un commit local par tâche, sans push.

Pour la série d’améliorations 7 à 11 (même dossier, même branche), le propriétaire demande une validation entre chaque tâche : ne commencer une tâche qu’après validation de la précédente. La dérogation précédente ne concernait que les tâches 0 à 6. Le propriétaire a ensuite demandé de réaliser toutes les tâches 7 à 11 à la suite, sans validation intermédiaire, en conservant une vérification navigateur et un commit par tâche.

Pour la série 12 à 16 (améliorations du scénario 7), le propriétaire demande de nouveau une validation entre chaque tâche : ne pas commencer la tâche suivante sans son accord. Exigences supplémentaires : README.md à jour à chaque tâche et 60 images/s avec 150 poissons. Après la tâche 12, le propriétaire a demandé de réaliser les tâches 13 à 16 à la suite, sans validation intermédiaire, avec une vérification et un commit par tâche.

### Fichiers du professeur dans 2-PursueEvade/ et 3-Arrival/

Le merge avec `upstream` du 24 novembre 2026 a ajouté dans ces dossiers les solutions du professeur (par exemple `plane.js`, `targetPlane.js`, `cockroachLeader.js`, `snakeHead.js`, `texteAnime.js`, les polices de `3-Arrival/assets/`). Sur décision du propriétaire, ils sont conservés mais **non chargés** par les `index.html` du propriétaire. Ne pas les supprimer ni les brancher sans son accord. Les spécifications du professeur sont rangées à part : `2-specification-prof.md` et `3-specification-prof.md`.

## Travail sur le Berger des Saisons

Jeu p5.js isolé dans `berger-des-saisons/`, sur la branche `berger`. Dérogation à la règle `projet/` : le code de ce jeu vit dans `berger-des-saisons/`. Les consignes détaillées sont dans `berger-des-saisons/specification.md`, `berger-des-saisons/ARCHITECTURE.md` et `berger-des-saisons/README.md`.

- **Règle prioritaire** : chaque comportement est copié **à l’identique** depuis `../prof-buffa/` (mêmes noms de méthodes et de variables, mêmes constantes, même logique, mêmes commentaires). Aucun autre algorithme. Seules des corrections minimales sont permises, marquées `// MODIF : <raison>` et listées dans `berger-des-saisons/ARCHITECTURE.md`. Après chaque copie, mettre à jour `berger-des-saisons/verification/diffs-professeur.md` avec les outils de `berger-des-saisons/tools/`.
- `../prof-buffa/` est en **lecture seule** : ne jamais le modifier.
- Sources : seek/flee (1-Seek), pursue/evade/pursuePerfect (2-PursueEvade), arrive(target, d) (3-Arrival), suivi du leader (3-Arrival/cockroachLeader.js et cockroachSoldier.js, ajoutés par le propriétaire à l’étape 2), wander (4-Wander), follow et `path.js` (5-3-PathFollowingComplex), avoid/avoidCorrige/boundaries/separate/Obstacle (6-ObstacleAvoidance), align/separation/cohesion/flock (7-Boids).
- Tout objet animé, obstacles compris, est une sous-classe de `Vehicle`. Les comportements de base sont dans `Vehicle` et retournent une force. Un `BehaviorManager` par véhicule (`add`, `remove`, `activate`, `deactivate`, `changeWeight`, `getBehavior`, `getSteeringForce`, `save`/`load`).
- Une classe par fichier, code commenté en français : le propriétaire doit pouvoir expliquer chaque ligne.
- Touches : D (vision IA, bascule), TAB (vision IA, maintenue), P (pause), R (recommencer).
- Fichiers de spécification en minuscules (conflits de casse sur macOS).
- Une étape à la fois. À la fin : résumé, fichiers modifiés, diffs avec le code du professeur, test avec Live Server, puis attendre la validation. Mettre à jour `specification.md` ([DONE]/[CURRENT]/[TODO]), `HANDOFF.md` et `CHANGELOG.md` après chaque opération. Un commit par étape sur `berger`, aucun push sans accord, aucune erreur console.
