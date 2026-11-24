# Le Berger des Saisons — spécification

## Cadre validé le 24 novembre 2026

Branche `berger`, créée depuis `arrival`. Code et documentation du jeu dans ce dossier ; seules les passations et le changelog communs sont mis à jour à la racine. Les exemples du dépôt et `../prof-buffa/` restent intacts. Une étape à la fois, un commit local par étape, puis validation du propriétaire. Aucun push sans accord.

## Progression

- [DONE] Étape 0 — arborescence, bibliothèques p5 locales, bibliothèque Vehicle copiée, BehaviorManager, panneau et vision IA, scène minimale arrive vers la souris, documentation et comparaisons. Vérifiée dans Chrome headless via Live Server le 24 novembre 2026. En attente de validation utilisateur.
- [TODO] Étape 1 — Dog piloté à la souris, sprint Maj et endurance ; Sheep : separation, align, cohesion, flee proportionnel à la proximité et boundaries. Nombre de moutons 10 à 60 et poids réglables.
- [TODO] Étape 2 — Ram en wander, suivi derrière le leader avec évitement du cercle avant ; Lamb en arrive derrière sa mère ; Enclosure, places, commutation des comportements, compteur, chronomètre et victoire.
- [TODO] Étape 3 — Obstacle extends Vehicle, show du professeur, évitement corrigé, rayons propres à chaque espèce, poids 0.2/3/0.2/3, clic droit (rayon 20 à 100), fleurs et renforcement du confinement dans les coins.
- [TODO] Étape 4 — aboiement clic gauche/Espace, fuite 1 s, recharge 3 s, personnalités courageux/peureux/paresseux et propagation de la peur.
- [TODO] Étape 5 — Spring : rentrer tout le troupeau, pré fleuri et pétales.
- [TODO] Étape 6 — Summer : transhumance, Path et follow de 5-3, pont en file indienne, courant et abeilles en wander.
- [TODO] Étape 7 — Autumn : protéger 2 minutes puis rentrer le troupeau ; loups en wander/pursuePerfect, moutons en evade, rôles de meute, aboiement et pertes.
- [TODO] Étape 8 — Winter : vent, vision limitée, congères et approche de la bergerie.
- [TODO] Étape 9 — accueil, choix des saisons, transitions, touches 1 à 4 et bilan des sauvés/perdus/temps total.

Aucune tâche 1 à 9 n’a commencé. `world/`, `entities/` et `assets/` sont réservés ; leurs classes seront créées à l’étape concernée, sans coquilles de code inutilisées.

## Décisions de copie validées

1. `seek` de 3-Arrival est principal ; celui de 1-Seek devient `seekOriginal`, utilisé par `flee`.
2. `flock` retourne sa somme pondérée limitée, sans appeler `applyForce`.
3. `separate` corrige uniquement les propriétés `maxspeed`, `velocity`, `maxforce`.
4. Debug isolé par `Vehicle.debug` et `push`/`pop` ; repères violet/bleu clair ajoutés à `avoidCorrige`.
5. `boundaries` garde sa vitesse désirée retournée, sans correction.
6. `path.js`, `follow` et sa projection proviennent de **5-3-PathFollowingComplex**, et non de 5-2. Le `debug` global de `follow` devient `Vehicle.debug`, sans changement de calcul.

Chaque étape met à jour README, architecture si nécessaire, spécification, HANDOFF et CHANGELOG. Les corps copiés sont comparés aux fichiers sources et les différences documentées. Les rubriques de MON EXPERIENCE restent vides pour le propriétaire.

## Recette de l’étape 0

- Canvas logique 1280 × 720, un seul Vehicle, arrivée avec distance d = 0.
- Panneau repliable : vitesse, force, freinage, poids arrive, état actif, enregistrement/restauration.
- D bascule la vision IA, TAB la maintient temporairement sur le terrain ; checkbox synchronisée avec le verrou D. TAB garde la navigation normale lorsqu’un contrôle du panneau a le focus.
- P fige la simulation, R remet le véhicule et la cible à leur position initiale et quitte la pause ; les réglages sont conservés.
- Sauvegarde JSON des poids et états des comportements nommés, pas des fonctions ni de la position.
- Comparaison des sources, vérification syntaxique et navigateur sans erreur.
