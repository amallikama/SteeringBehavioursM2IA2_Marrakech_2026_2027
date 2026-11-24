# Le Berger des Saisons

Un chien de berger guidera un troupeau autonome à travers quatre saisons grâce aux steering behaviors de Craig Reynolds étudiés dans le cours de Michel Buffa.

**État : étape 1 — le chien et le troupeau.** Un chien guidé à la souris peut sprinter avec Maj et une réserve d’endurance. De 10 à 60 moutons forment un troupeau autonome, fuient son approche et restent près des limites du pré grâce au confinement du cours. Le bélier, les agneaux, l’enclos et les saisons seront ajoutés ensuite. L’étape 0 a été validée.

## Lancer et tester

Depuis la racine du dépôt, ouvrir `berger-des-saisons/index.html` avec **Live Server**. Avec la configuration actuelle : [ouvrir la prairie](http://127.0.0.1:5501/berger-des-saisons/).

1. Déplacer la souris dans le pré : le chien suit le repère et ralentit à l’approche. Le troupeau réagit à sa proximité.
2. Maintenir **Maj** : sprint à 1,8 fois la vitesse normale. La réserve se vide en 4 s et se recharge en 6 s. Après épuisement, relâcher Maj et récupérer au moins 25 % pour repartir.
3. Ouvrir « Réglages du chien et du troupeau » : le panneau semi-transparent est **par-dessus le canvas**, repliable. Régler vitesse/force du chien, nombre de moutons, peur, voisinage et poids des comportements.
4. Passer de 10 à 60 moutons : le nombre change immédiatement et les agents conservés gardent leur position. Régler les poids de séparation, alignement, cohésion, fuite et confinement.
5. Activer D ou la checkbox : cercle de freinage au bon diamètre, forces colorées et comportement actif. TAB maintenue donne une vision temporaire lorsqu’on utilise le terrain.
6. P met en pause, y compris l’endurance ; R remet le chien et le troupeau au départ avec les réglages choisis.
7. Les boutons Enregistrer/Restaurer sauvegardent la **combinaison du chien** et celle du **troupeau** (poids et états, par `BehaviorManager.save`/`load`). Tous les moutons partagent la même combinaison ; elle se restaure aussi après rechargement et s’applique aux moutons ajoutés ensuite.

| Commande | Action |
| --- | --- |
| Souris dans le terrain | Cible du chien ; sur le panneau, la cible ne change pas |
| Maj maintenue | Sprint, consommation de l’endurance |
| D / checkbox | Verrou de vision IA |
| TAB maintenue | Vision IA temporaire ; navigation native conservée dans le panneau |
| P | Pause / reprise |
| R | Replacer le chien, recharger sa réserve et recréer le troupeau |

Le HUD indique l’effectif, le nombre de moutons alertés et l’endurance. En vision IA, un mouton n’a pas d’étiquette tant qu’il suit le troupeau ; « fuite » s’affiche au-dessus de lui seulement quand la fuite devient sa force dominante. Le chien affiche « arrive » et « bords » lorsque le confinement agit. Chaque force reste dessinée séparément. Les couleurs violet/chemin et évitement anticipent des étapes futures.

La fuite du chien vaut `flee(chien.pos) × max(0, 1 − distance / rayonPeur)`, puis le poids du BehaviorManager est appliqué. Les trois méthodes de groupe sont copiées à l’identique ; toutes les forces sont calculées avant le déplacement du premier animal. Les moutons démarrent à 1,8 px/image maximum et maxForce 0,2. Le confinement est une force, pas un mur : ses limites aux coins restent celles du code original.

## Sources du cours

| Fonctions | Origine dans `prof-buffa/` |
| --- | --- |
| seekOriginal, flee | 1-Seek/vehicle.js |
| pursue, evade, interceptions parfaites | 2-PursueEvade/vehicle.js |
| seek principal, arrive(target, d), applyForce, update | 3-Arrival/vehicle.js |
| wander, drawWanderDebug, drawArrow | 4-Wander/vehicle.js |
| Path, follow, findProjection | **5-3-PathFollowingComplex/** |
| avoid, avoidCorrige, boundaries, separate, voisinage, drawVector | 6-ObstacleAvoidance/vehicle.js |
| align, separation, cohesion, flock | 7-Boids/boids.js |

Voir [l’architecture](ARCHITECTURE.md), [les étapes](specification.md) et **[les diffs complets par méthode](verification/diffs-professeur.md)**. Les commentaires originaux sont conservés dans les corps copiés ; les différences nécessaires sont marquées `// MODIF`.

## Vérifications reproductibles

```sh
scripts/compare-prof.sh
```

Le script extrait les méthodes de `vehicle.js`, imprime les vrais diffs et refuse toute ligne ajoutée/remplacée sans `// MODIF :`, ainsi que les suppressions isolées. Il lit `../prof-buffa/` et ne l’écrit jamais. Pour une autre localisation : `--source /chemin/vers/prof-buffa`. Il contrôle que le rapport enregistré correspond encore aux sources et aux copies, sans masquer les changements autorisés.

Le test navigateur nécessite Live Server, Node, Playwright et Chrome. Si Playwright n’est pas résolu par Node, fournir `PLAYWRIGHT_MODULE` avec son chemin local ; `CHROME_BIN` et `BERGER_URL` sont également configurables :

```sh
node berger-des-saisons/tools/test-browser.cjs
```

[Résultats navigateur de l’étape 1](verification/browser-results-etape-1.json) · [Capture normale](verification/etape-1.png) · [Capture vision IA](verification/etape-1-debug.png) · [Sortie compare-prof](verification/compare-prof.txt). Les preuves de l’étape 0 restent conservées.

La recette a utilisé Chrome headless isolé et le Live Server déjà actif sur le port 5501, car l’accès au navigateur interactif était indisponible. Aucune erreur console ou HTTP ; seuls les messages de Live Server apparaissent. La recette couvre les commandes, le sprint réel et sa réserve, la fuite proportionnelle, les curseurs, le panneau superposé, la persistance et 60 moutons sur 3 600 images simulées. Le rapport fournit aussi une mesure du rendu headless ; il ne préjuge pas des performances de la future vue 3D.

## Bonus prévu après l’étape 9 : vue 3D

L’étape 10 est inscrite dans la [spécification](specification.md), **sans implémentation à ce stade**. La simulation restera en 2D ; Renderer2D et Renderer3D dessineront le même état. La vue WEBGL proposera une caméra inclinée suivant le chien, un zoom molette, des volumes simples, le debug projeté au sol et un HUD 2D avec police chargée. La souris sera convertie vers le plan du sol par intersection rayon/plan. Objectif : 45 FPS minimum pour 40 moutons.

La touche 3 est demandée pour la bascule ; son conflit avec l’accès direct à Automne prévu à l’étape 9 sera réglé à l’étape 10. Aucun raccourci de saison ni renderer 3D n’est actif aujourd’hui.

## Publication et outils

- GitHub Pages : à renseigner après publication autorisée ; aucun déploiement effectué.
- Vidéo YouTube : à renseigner par le propriétaire.
- IDE : espace de travail VS Code, extension Live Server.
- Assistant IA : Codex (famille GPT-6 ; identifiant précis non exposé dans cette session).
- Bibliothèques : p5.js et p5.sound copiés localement depuis `prof-buffa/1-Seek/libraries/`.

## MON EXPERIENCE

### Pourquoi ce jeu

### Comportements choisis

### Réglages

### Difficultés

### Solutions
