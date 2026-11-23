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
