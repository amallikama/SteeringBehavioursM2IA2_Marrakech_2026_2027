<<<<<<< HEAD
# Instructions du dépôt

Ce fichier est la référence commune de tous les assistants. Consulter aussi [l’architecture](ARCHITECTURE.md), [les pratiques p5.js](P5_BEST_PRACTICES.md) et [l’état de reprise](HANDOFF.md).

- Travailler uniquement dans ce dépôt. `origin` est le fork amallikama et `upstream` pointe vers le dépôt de Michel Buffa.
- Préserver tous les dossiers d’exemples du professeur, y compris ceux ajoutés ultérieurement par `upstream`, pour faciliter `git pull upstream main`.
- Placer le code sous `projet/` et la documentation à la racine. `.github/copilot-instructions.md` sert de renvoi pour Copilot.
- Garder une classe par fichier, sauf classe interne. Le nom est celui de la classe en minuscules, par exemple `Vehicle` dans `vehicle.js`. Ne jamais ajouter de doublon `Vehicule.js`.
- Commenter chaque comportement en français, avec sa formule et son lien avec Reynolds. Signaler et justifier les écarts avec le cours avant de les introduire.
- Après **chaque opération sur le projet**, mettre à jour `HANDOFF.md` avec le résultat, les vérifications et la prochaine étape.
- Après **chaque modification de code**, mettre à jour `README.md`, `HANDOFF.md` et `CHANGELOG.md` **dans le même commit**. Laisser les rubriques de `MON EXPERIENCE` au propriétaire.
- Avancer par étapes testables, avec un commit local clair à chaque étape. À la fin de chacune, résumer le travail et les fichiers créés, indiquer comment tester, puis attendre la validation du propriétaire. Demander son accord avant tout push.
- Pour une étape jouable, vérifier le scénario concerné via Live Server et contrôler la console du navigateur avant d’annoncer la fin de l’étape.

## Travail sur les avions

La consigne du propriétaire du 24 novembre 2026 autorise le travail directement dans `2-PursueEvade/`, sur la branche `avions`. Pour ce chantier, la spécification est `2-PursueEvade/2-Specification.md`. Conserver les noms des classes et méthodes du cours. Attendre la validation du plan avant le code, puis la validation de chaque tâche avant la suivante.

Le propriétaire a ensuite demandé de réaliser toutes les tâches restantes du chantier avions : poursuivre les tâches 2 à 8 sans attendre de validations intermédiaires, en conservant les vérifications et commits par tâche.

Pour la nouvelle série 9 à 14, le propriétaire demande à nouveau une validation entre chaque tâche. La dérogation précédente ne concernait que les tâches 2 à 8.

## Travail sur l’arrivée

La consigne du propriétaire du 24 novembre 2026 autorise le travail directement dans `3-Arrival/`, sur la branche `arrival` (créée depuis `avions`). La spécification est `3-Arrival/3-Specification.md`. Ne pas modifier `3-Arrival_correction/`. Conserver les fichiers et méthodes du professeur (`seek`, `arrive(target, d)`, `applyForce`, `update`, `show`, `Vehicle.debug`) ; tout élément animé est un `Vehicle` ou une sous-classe ; paramètres dans `CONFIG`. Après validation du plan, le propriétaire a demandé de réaliser toutes les tâches 0 à 6 à la suite, avec une vérification navigateur et un commit local par tâche, sans push.

Pour la série d’améliorations 7 à 11 (même dossier, même branche), le propriétaire demande une validation entre chaque tâche : ne commencer une tâche qu’après validation de la précédente. La dérogation précédente ne concernait que les tâches 0 à 6. Le propriétaire a ensuite demandé de réaliser toutes les tâches 7 à 11 à la suite, sans validation intermédiaire, en conservant une vérification navigateur et un commit par tâche.

Pour la série 12 à 16 (améliorations du scénario 7), le propriétaire demande de nouveau une validation entre chaque tâche : ne pas commencer la tâche suivante sans son accord. Exigences supplémentaires : README.md à jour à chaque tâche et 60 images/s avec 150 poissons. Après la tâche 12, le propriétaire a demandé de réaliser les tâches 13 à 16 à la suite, sans validation intermédiaire, avec une vérification et un commit par tâche.
=======
# AGENTS.md — Instructions pour agents IA (Codex & agents autonomes)

Ce dépôt contient des applications **p5.js** basées sur les **Steering Behaviors** de Craig Reynolds (GDC 1999).

## Contexte obligatoire
Avant d'écrire ou de modifier du code, lire :
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Règles d'architecture et catalogue des steering behaviors
- [P5JS_BEST_PRACTICES.md](./P5JS_BEST_PRACTICES.md) — Optimisation et conventions p5.js
- [HANDOFF.md](./HANDOFF.md) — État courant et historique de passation

## Règles non négociables
1. **1 classe maximum par fichier** (sauf classe interne).
2. **Tout élément graphique animé ou potentiellement mobile** (y compris les obstacles, cibles, bonus) doit être un `Vehicle` ou une **sous-classe de `Vehicle`** (`extends Vehicle`) et utiliser les steering behaviors.
3. **Tout objet spécialisé** (joueur, ennemi, vaisseau spatial, score animé, missile, etc.) doit hériter de `Vehicle`.
4. **Comportements purs** : chaque comportement retourne une force `p5.Vector` bornée par `maxForce` ; l'application effective passe par `applyBehaviors()` → `applyForce()` → `update()`.
5. **Performance p5.js** : encapsuler `show()` avec `push()`/`pop()`, éviter `dist()` et `p5.Vector.copy()` dans les boucles $O(n^2)$ (utiliser `magSq()` / distances au carré), mettre en cache les appels DOM dans `setup()`.

## Mise à jour automatique obligatoire
- Mettre à jour [README.md](./README.md) après chaque ajout ou modification significative de sketch ou de classe (et/ou lancer `./scripts/update-readme.sh`).
- Mettre à jour [HANDOFF.md](./HANDOFF.md) avant de terminer la session.
>>>>>>> upstream/main
