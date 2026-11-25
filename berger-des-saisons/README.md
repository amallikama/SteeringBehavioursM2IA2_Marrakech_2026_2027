# Le Berger des Saisons

Un chien de berger guidera un troupeau autonome à travers quatre saisons grâce aux steering behaviors de Craig Reynolds étudiés dans le cours de Michel Buffa.

**État : étape 8 — les quatre saisons.** Après l’automne et ses loups vient l’hiver : une nuit de neige où l’on ne voit bien qu’autour du chien. La rivière est gelée (on y glisse), le vent souffle en rafales et pousse le troupeau, les congères ralentissent, et un loup solitaire rôde : dans le noir, on ne voit que ses yeux. La lanterne et la fumée de la bergerie guident vers l’enclos. Toutes les saisons ont un décor animé dessiné en p5.js : arbres qui se balancent (de vrais obstacles), bergerie qui fume, ombres selon la lumière de la saison, pluie fine et brouillard en automne, neige et glace qui scintille en hiver ; la case « Décor animé » le masque en vision IA. Le bélier n’entre jamais seul dans l’enclos : c’est au chien de l’y pousser. Les étapes 0 à 7 ont été validées.

## Lancer et tester

Depuis la racine du dépôt, ouvrir `berger-des-saisons/index.html` avec **Live Server**. Avec la configuration actuelle : [ouvrir la prairie](http://127.0.0.1:5501/berger-des-saisons/).

1. Déplacer la souris dans le pré : le chien suit le repère et ralentit à l’approche. Le troupeau réagit à sa proximité et suit le bélier (le plus gros, avec des cornes).
2. Pousser le bélier vers la porte de l’enclos (côté gauche, seule entrée de la clôture) : le troupeau suit. Chaque animal entré rejoint sa place et n’en ressort plus. Le compteur « x / N dans l’enclos » et le chronomètre sont en bas ; quand tout le troupeau est rentré, un bandeau donne le temps et le record.
3. Maintenir **Maj** : sprint à 1,8 fois la vitesse normale. La réserve se vide en 4 s et se recharge en 6 s. Après épuisement, relâcher Maj et récupérer au moins 25 % pour repartir.
4. Ouvrir « Réglages du chien et du troupeau » : le panneau semi-transparent est **par-dessus le canvas**, repliable. Régler vitesse/force du chien, nombre de moutons, peur, voisinage et poids des comportements.
5. Régler de 10 à 60 moutons et de 0 à 10 agneaux : le troupeau est reconstruit et la manche relancée. Régler la distance d des agneaux et les poids de séparation, alignement, cohésion, fuite, confinement, suivi du bélier et écart devant le bélier.
6. Activer D ou la checkbox : cercle de freinage au bon diamètre, forces colorées, cercle avant du bélier (rouge) et place visée derrière lui (verte), trait agneau → mère, places de l’enclos. TAB maintenue donne une vision temporaire lorsqu’on utilise le terrain.
7. P met en pause, y compris l’endurance ; R remet le chien et le troupeau au départ avec les réglages choisis.
8. Les boutons Enregistrer/Restaurer sauvegardent la **combinaison du chien** et celle du **troupeau** (poids et états, par `BehaviorManager.save`/`load`). Tous les moutons partagent la même combinaison ; elle se restaure aussi après rechargement et s’applique aux moutons ajoutés ensuite.

| Commande | Action |
| --- | --- |
| Souris dans le terrain | Cible du chien ; sur le panneau, la cible ne change pas |
| Clic gauche dans le pré / Espace | Aboiement (recharge 3 s, barre dans le HUD) |
| Maj maintenue | Sprint, consommation de l’endurance |
| D / checkbox | Verrou de vision IA ; la ligne « Calques de la vision IA » du panneau choisit ce qui est dessiné (évitement masqué par défaut) |
| TAB maintenue | Vision IA temporaire ; navigation native conservée dans le panneau |
| Clic droit dans le pré | Poser un obstacle (rayon 20 à 100) ; sur un obstacle posé, le retirer ; refusé près de l’enclos |
| P | Pause / reprise |
| R | Nouvelle manche : chien replacé, réserve rechargée, troupeau et fleurs recréés, chronomètre remis à zéro ; les obstacles posés restent (bouton « Retirer les obstacles ») |

Le HUD indique les animaux rentrés, les animaux alertés, le temps, le record et l’endurance. Le bouton « Effacer le record » du panneau oublie le meilleur temps ; le curseur « Longueur des vecteurs » règle la taille des forces dessinées en vision IA (×80 par défaut). « broute » s’affiche au-dessus d’un mouton quand le broutage domine. En vision IA, un mouton n’a pas d’étiquette tant qu’il suit le troupeau ; « fuite » (chien) ou « écart » (cercle devant le bélier) s’affiche seulement quand cette force devient dominante. Le chien affiche « arrive » et « bords » lorsque le confinement agit. Chaque force reste dessinée séparément. Les couleurs violet/chemin et évitement anticipent des étapes futures.

La fuite du chien vaut `flee(chien.pos) × max(0, 1 − distance / rayonPeur)`, puis le poids du BehaviorManager est appliqué. Les trois méthodes de groupe sont copiées à l’identique ; toutes les forces sont calculées avant le déplacement du premier animal. Les moutons démarrent à 1,8 px/image maximum et maxForce 0,2. Le confinement est une force, pas un mur : ses limites aux coins restent celles du code original.

## Sources du cours

| Fonctions | Origine dans `prof-buffa/` |
| --- | --- |
| seekOriginal, flee (corrigé : vitesse désirée inversée, `// MODIF`) | 1-Seek/vehicle.js |
| pursue, evade (corrigé : vitesse désirée inversée, `// MODIF`), interceptions parfaites | 2-PursueEvade/vehicle.js |
| seek principal, arrive(target, d), applyForce, update | 3-Arrival/vehicle.js |
| Ram : getFrontExclusionCenter, getFormationSlot, update | 3-Arrival/cockroachLeader.js |
| Sheep.leaderFollowing (règle du soldat) | 3-Arrival/cockroachSoldier.js |
| Obstacle : constructor, show | 6-ObstacleAvoidance/obstacle.js |
| Agneau : arrive(précédent.pos, d) | 3-Arrival_correction/snake.js (même méthode arrive) |
| wander, drawWanderDebug, drawArrow | 4-Wander/vehicle.js |
| Path, follow, findProjection (sentier du bélier en été) | **5-3-PathFollowingComplex/** |
| wander des pétales, feuilles, gouttes, flocons, fumée, brouillard, abeilles et loups | 4-Wander/vehicle.js (méthode commune de Vehicle) |
| avoid, avoidCorrige, boundaries, separate, voisinage, drawVector | 6-ObstacleAvoidance/vehicle.js |
| align, separation, cohesion, flock | 7-Boids/boids.js |

Voir [l’architecture](ARCHITECTURE.md), [les étapes](specification.md) et **[les diffs complets par méthode](verification/diffs-professeur.md)**. Les commentaires originaux sont conservés dans les corps copiés ; les différences nécessaires sont marquées `// MODIF`.

## Vérifications reproductibles

```sh
scripts/compare-prof.sh
```

Le script extrait les méthodes copiées de `vehicle.js`, `entities/ram.js`, `entities/sheep.js` et `entities/obstacle.js`, imprime les vrais diffs et refuse toute ligne ajoutée/remplacée sans `// MODIF :`, ainsi que les suppressions isolées. Il lit `../prof-buffa/` et ne l’écrit jamais. Pour une autre localisation : `--source /chemin/vers/prof-buffa`. Il contrôle que le rapport enregistré correspond encore aux sources et aux copies, sans masquer les changements autorisés.

Le test navigateur nécessite Live Server, Node, Playwright et Chrome. Si Playwright n’est pas résolu par Node, fournir `PLAYWRIGHT_MODULE` avec son chemin local ; `CHROME_BIN` et `BERGER_URL` sont également configurables :

```sh
node berger-des-saisons/tools/test-browser.cjs
```

Le test ouvre la page avec `?test` : records et réglages y sont enregistrés sous des clés à part, effacées à la fin, dans un profil Chrome temporaire. Il n’écrit jamais dans les records du joueur.

[Résultats navigateur de l’étape 8](verification/browser-results-etape-8.json) · Hiver : [capture](verification/etape-8-hiver.png), [vision IA](verification/etape-8-hiver-debug.png) · Décor : [automne](verification/etape-8-automne-decor.png), [printemps](verification/etape-8-printemps-decor.png) · [Étape 7](verification/browser-results-etape-7.json) · Automne : [capture](verification/etape-7-automne.png), [vision IA](verification/etape-7-automne-debug.png) · Été : [carte](verification/etape-6-ete-depart.png), [capture](verification/etape-6-ete.png), [vision IA](verification/etape-6-ete-debug.png) · Printemps : [carte](verification/etape-5-depart.png), [capture](verification/etape-5.png), [victoire](verification/etape-5-victoire.png) · Étape 4 : [résultats](verification/browser-results-etape-4.json), [capture](verification/etape-4.png) · Étape 3 : [résultats](verification/browser-results-etape-3.json), [capture](verification/etape-3.png) · Étape 2 : [résultats](verification/browser-results-etape-2.json), [capture](verification/etape-2.png) · Étape 1 : [résultats](verification/browser-results-etape-1.json), [capture](verification/etape-1.png) · [Sortie compare-prof](verification/compare-prof.txt). Les preuves de l’étape 0 restent conservées.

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
