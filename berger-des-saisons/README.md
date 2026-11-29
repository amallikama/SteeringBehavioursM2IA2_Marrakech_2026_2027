# Le Berger des Saisons

Un chien de berger guide un troupeau autonome à travers les quatre saisons, grâce aux *steering behaviors* de Craig Reynolds étudiés dans le cours de Michel Buffa. Le joueur ne dirige que le chien ; chaque mouton décide seul, à chaque image, de ce qu’il fait (fuir, suivre le bélier, brouter, traverser le pont en file indienne, éviter un loup…) en combinant des comportements du cours.

> **Brouillon du README final** (après l’étape 9, 25 novembre 2026). À relire par le propriétaire : liens de publication, vidéo, outils et section MON EXPERIENCE.

**État : étapes 0 à 9 terminées.** Les étapes 0 à 7 sont validées ; les étapes 8 (décor animé et Hiver) et 9 (accueil, année du berger, bilan) attendent la validation. Une version 3D sera faite dans un dossier séparé (étape 10).

## Jouer

- En local : ouvrir `berger-des-saisons/index.html` avec **Live Server** depuis la racine du dépôt ([ouvrir le jeu](http://127.0.0.1:5501/berger-des-saisons/) avec la configuration actuelle). Aucune compilation, aucune ressource réseau : p5.js est copié dans `libraries/`, et tout le décor est dessiné en p5.js, sans image.
- En ligne (GitHub Pages) : *à renseigner après publication*.
- Vidéo de démonstration : *à renseigner par le propriétaire*.

L’accueil propose **L’année du berger** (les quatre saisons à la suite ; le troupeau de chaque saison est fait des survivants de la précédente) ou **Choisir une saison** (cartes avec record et meilleures étoiles). À la fin de l’année, un bilan donne les animaux sauvés, perdus et le temps de chaque saison, puis de l’année ; le meilleur bilan est gardé dans le navigateur.

| Saison | Objectif | Ce qui change |
| --- | --- | --- |
| Printemps | Rentrer tout le troupeau dans l’enclos | Pré fleuri : les moutons calmes broutent les fleurs ; pluie de pétales. |
| Été | Franchir le pont et rentrer le troupeau | Le bélier suit un sentier ; pont en file indienne ; rivière lente avec courant ; abeilles qui font peur. |
| Automne | Protéger le troupeau 2 minutes, puis le rentrer | Trois loups (dominant, opportuniste, prudent) chassent le mouton isolé ; pertes et défaite possible ; pluie fine, brouillard, feuilles. |
| Hiver | Ramener le troupeau à la bergerie avant la tempête (6 min) | Troupeau dispersé en 4 groupes ; un mouton ne suit le bélier que s’il le voit ; nuit : on ne voit bien qu’autour du chien ; glace où l’on glisse ; vent en rafales ; congères ; un loup solitaire dont on ne voit que les yeux. |

Le bélier n’entre jamais seul dans l’enclos : c’est au chien de l’y pousser (sans chien, aucune victoire). Devant la porte ouverte, un **cercle d’entrée** (visible en vision IA) : un mouton ou un agneau qui y arrive rentre seul jusqu’au fond de l’enclos ; le bélier seulement si le chien est tout près.

## Commandes

| Commande | Action |
| --- | --- |
| Souris dans le pré | Cible du chien (arrive) |
| Clic gauche / Espace | Aboyer : panique des moutons proches, fuite des loups (recharge 3 s) |
| Maj maintenue | Sprint (endurance) |
| Clic droit | Poser ou retirer un obstacle |
| 1 à 4 | Printemps, Été, Automne, Hiver directement (troupeau complet) |
| D / case « Vision IA » | Vision IA (forces, rayons, cibles), avec calques au choix |
| TAB maintenue | Vision IA temporaire |
| P | Pause |
| R | Recommencer la saison |

Si les obstacles posés au clic droit ne laissent plus de place au troupeau, la carte de départ l’indique et « Commencer » reste inactif jusqu’à leur retrait (puis R).

Le panneau « Réglages » (par-dessus le pré, repliable) règle le chien, l’effectif (10 à 60 moutons, 0 à 10 agneaux), les rayons et les poids des comportements, enregistre et restaure les combinaisons (`BehaviorManager.save`/`load`). La case « Décor animé » des calques masque, en vision IA, fumée, pluie, neige, brouillard et le balancement des arbres ; la nuit de l’hiver n’est jamais dessinée en vision IA.

## Comportements par saison et dossier source

Tous les comportements viennent des dossiers du professeur (`prof-buffa/`), copiés à l’identique dans `vehicle.js` (ou dans la classe qui les utilise) ; les écarts nécessaires sont marqués `// MODIF` (liste plus bas). Chaque animal a un `BehaviorManager` qui fait la somme pondérée des comportements actifs, limitée à `maxForce`.

| Saison | Agent | Comportements | Dossier source |
| --- | --- | --- | --- |
| Toutes | Chien | arrive vers la souris | 3-Arrival |
| | | avoidCorrige (obstacles), separate (troupeau), boundaries | 6-ObstacleAvoidance |
| | Moutons | separation, align, cohesion | 7-Boids |
| | | flee du chien (copie exacte), proportionnel à la proximité | 1-Seek |
| | | suivi du bélier : place derrière lui, fuite du cercle devant lui | 3-Arrival (cockroachLeader, cockroachSoldier) |
| | | arrive vers sa place dans l’enclos | 3-Arrival |
| | | cercle d’entrée : arrive vers le fond de l’enclos (fuite et peur coupées) | 3-Arrival |
| | | avoidCorrige, boundaries | 6-ObstacleAvoidance |
| | Bélier | wander | 4-Wander |
| | Agneaux | arrive(mère, d) | 3-Arrival_correction (snake.js) |
| | Obstacles, piquets, arbres, bergerie | Obstacle devenu Vehicle | 6-ObstacleAvoidance (obstacle.js) |
| | Fumée de la bergerie | wander (+ montée) | 4-Wander |
| Printemps | Moutons calmes | arrive vers une fleur (broutage) | 3-Arrival |
| | Pétales | wander (+ descente) | 4-Wander |
| Été | Bélier | follow du sentier (Path), puis arrive en fin de sentier | 5-3-PathFollowingComplex, 3-Arrival |
| | Moutons sur le pont | arrive vers le point 22 px derrière le précédent (file indienne) | 3-Arrival |
| | Abeilles | wander autour de la ruche, arrive pour y revenir | 4-Wander, 3-Arrival |
| Automne | Loups | wander, pursuePerfect du mouton isolé, flee du chien, seek pour partir | 4-Wander, 2-PursueEvade, 1-Seek, 3-Arrival |
| | Moutons | evade du loup (copie exacte), peur transmise aux voisins | 2-PursueEvade |
| | Feuilles, pluie | wander (+ chute) | 4-Wander |
| | Brouillard | wander | 4-Wander |
| Hiver | Loup solitaire | comme en automne (rôle « prudent ») | 4-Wander, 2-PursueEvade, 1-Seek, 3-Arrival |
| | Moutons | comme toutes saisons, plus le vent ; glace (force max × 0,4) et congères (vitesse max × 0,6) changent seulement des paramètres | — |
| | Neige | wander (+ chute, vent) | 4-Wander |

Sélection d’action (Reynolds) : chaque agent active ou désactive ses comportements selon la situation (menace proche → fuite ; calme → brouter ; sur le pont → file indienne ; loup : fuite, chasse ou errance ; entré dans l’enclos → seulement sa place).

## Écarts au code du professeur : les `// MODIF` justifiées

100 lignes portent `// MODIF : raison`. `scripts/compare-prof.sh` vérifie à chaque étape que toute ligne ajoutée ou remplacée dans une méthode copiée en porte une, et qu’aucune ligne n’est supprimée sans contrepartie. Inventaire ligne par ligne : [ARCHITECTURE.md](ARCHITECTURE.md#inventaire-exact-des-lignes-modif) ; diffs complets : [verification/diffs-professeur.md](verification/diffs-professeur.md).

| Fichier | Lignes | Écart | Justification |
| --- | --- | --- | --- |
| `vehicle.js` | 20 | Constructeur : initialisation des propriétés de tous les dossiers réunis, et du BehaviorManager | Les méthodes de 7 dossiers vivent dans une seule classe Vehicle. |
| | 2 | Noms distincts : `seekOriginal` (1-Seek), `findProjectionObstacle` (6) | Deux versions du même nom coexistent. |
| | 4 | `separate` : noms de propriétés (`maxspeed` → `maxSpeed`…) | Le code du cours appelait des propriétés inexistantes. |
| | 2 | `flock` retourne la somme sans l’appliquer | C’est le BehaviorManager qui applique la force. |
| | 1 | `avoid` reçoit les véhicules en paramètre | Pas de variable globale. |
| | 32 | Dessins de debug isolés (`push`/`pop`), affichés seulement en vision IA, calque « évitement » ; diamètre du cercle de freinage | Affichage seulement : aucun calcul de force ne change. |
| `path.js` | 15 | `display(returnFrom)` : segment de retour du chemin fermé en pointillés | Affichage seulement ; `follow` est identique. |
| `entities/obstacle.js` | 2 | Obstacle hérite de Vehicle, vitesse max nulle | Règle du cours : tout objet est un Vehicle. |
| `entities/petal.js` | 2 | Descente constante ; vent de l’hiver | Forces constantes absentes du cours (gravité des pétales, vent sur neige et fumée). |
| `entities/sheep.js` | 2 | Courant de la rivière ; vent de l’hiver | Forces constantes absentes du cours. |
| | 1 | Peur transmise aux voisins | Propagation de la peur, demandée par le propriétaire. |
| | 1 | Fuite proportionnelle à la proximité de la menace (flee ou evade) | Demandée par le propriétaire. |
| | 5 | Règle du soldat (cockroachSoldier) : nom distinct, forces mémorisées et commutation au lieu de `applyForce` | Le BehaviorManager applique la force. |
| `world/enclosure.js` | 3 | Contraintes de position en dernier recours : piquets solides, loups (et bélier non poussé) hors de l’enclos, troupeau et chien dans le pré | Comme `edges()` : `avoidCorrige` ne regarde que devant, et les poussées du troupeau faisaient traverser la clôture (97 traversées sur 4 manches sans contrainte, 0 avec) ; la bande derrière l’enclos piégeait des animaux. |

## Architecture

Une classe par fichier ; tout objet animé est un Vehicle ou une sous-classe (animaux, obstacles, arbres, bergerie, pétales, feuilles, gouttes, flocons, fumée, brouillard, reflets de la glace) ; un BehaviorManager par véhicule. Les utilitaires sans mouvement (Path, Enclosure, HerdRound, Light, Scenery, WolfPack, Season et ses quatre sous-classes, Campaign, UI) ne sont pas des véhicules. Toutes les forces sont calculées avant le déplacement du premier agent. Tous les paramètres sont dans `config.js`. Détails, diagramme de classes et mesures : [ARCHITECTURE.md](ARCHITECTURE.md) ; étapes et décisions : [specification.md](specification.md).

## Vérifications

```sh
scripts/compare-prof.sh                         # copies identiques au cours, MODIF justifiées (code de retour 0 attendu)
node berger-des-saisons/tools/test-browser.cjs  # parcours complet dans Chrome headless (Live Server, Playwright)
```

Le test ouvre la page avec `?test` : records, étoiles, bilan et réglages sont enregistrés sous des clés à part, effacées à la fin ; il échoue sur toute erreur ou tout avertissement de la console. `PLAYWRIGHT_MODULE`, `CHROME_BIN` et `BERGER_URL` sont configurables. Dernier passage : 60 groupes, 0 erreur, 0 avertissement ; `compare-prof.sh` : 22 méthodes identiques, 16 adaptations conformes.

Mesures principales (détails dans ARCHITECTURE.md) :

- 60 images/s dans les quatre saisons avec 60 moutons, 10 agneaux et tous les effets (3,4 à 3,9 ms de calcul par image, 4,6 à 5,0 ms en vision IA ; Chrome headless).
- Automne, chien scripté : 1 à 6 pertes (médiane 2) ; sans chien : 7 à 13 pertes, aucune victoire.
- flee/evade du professeur contre l’ancienne correction MODIF (29 novembre 2026, 30 graines, chien scripté) : printemps 21 contre 15 victoires, automne 25 contre 19 (7,3 contre 6,8 pertes), hiver 17 contre 9 ; été 0 dans les deux cas (le chien scripté ne sait pas passer le pont) ; aucune victoire sans chien. Détails : [non-regression-flee-evade.json](verification/non-regression-flee-evade.json).
- Hiver (29 novembre 2026, `tools/measure-winter.cjs`, 30 graines reproductibles, avec le cercle d’entrée) : chien scripté 19 victoires sur 30 avant la tempête, médiane 87 s, 1,2 perte en moyenne (4 au plus) ; sans chien : aucune victoire. Détails : [hiver-mesure.json](verification/hiver-mesure.json).

Résultats et captures : [étape 9](verification/browser-results-etape-9.json) · accueil : [capture](verification/etape-9-accueil.png), [choix des saisons](verification/etape-9-choix.png), [bilan de l’année](verification/etape-9-bilan.png) · hiver : [capture](verification/etape-8-hiver.png), [vision IA](verification/etape-8-hiver-debug.png) · décor : [automne](verification/etape-8-automne-decor.png), [printemps](verification/etape-8-printemps-decor.png) · automne : [capture](verification/etape-7-automne.png), [vision IA](verification/etape-7-automne-debug.png) · été : [capture](verification/etape-6-ete.png), [vision IA](verification/etape-6-ete-debug.png) · printemps : [capture](verification/etape-5.png), [victoire](verification/etape-5-victoire.png) · [sortie de compare-prof](verification/compare-prof.txt).

## Outils

- IDE : Visual Studio Code, extension Live Server.
- Assistants IA (*à vérifier par le propriétaire*) : Codex dans VS Code (modèle GPT-6.2 Astra), pour l’étape 0 et le début de l’étape 1 ; Claude Code dans VS Code (modèle Claude Opus 5.5, `claude-opus-5-5`), de la fin de l’étape 1 à l’étape 9.
- Bibliothèques : p5.js et p5.sound, copiés localement depuis `prof-buffa/1-Seek/libraries/`.
- Tests : Node, Playwright et Chrome headless.

## MON EXPERIENCE

### Pourquoi ce jeu

### Comportements choisis

### Réglages

### Difficultés

### Solutions

## Reprise du 25 novembre 2026
Suivi : [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md). La suite existante passe sur Live Server ; l’équilibrage hivernal modifié reste à mesurer. Dans cet environnement, lancer les tests avec :

```sh
PLAYWRIGHT_MODULE=/Users/Apple/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright node tools/test-browser.cjs
```

Live Server doit servir le dépôt parent sur le port 5501. Le chemin Playwright est propre à cet environnement ; ailleurs installer Playwright ou fournir PLAYWRIGHT_MODULE.

## Priorité pédagogique — 25 novembre 2026
Rapport PEDAGOGICAL_COMPLIANCE.md créé avec originaux, versions actuelles, diffs exacts et analyse des 16 adaptations. Nouvel outil tools/pedagogical_audit.py (--check) : contrôle des empreintes des fichiers sources complets et du rapport. Deux audits passent : 22 extraits identiques, 16 adaptations tracées. Cela ne constitue pas une validation par le professeur. BehaviorManager original non retrouvé dans prof-buffa ; provenance à confirmer. Aucun changement du moteur ni restauration effectuée. Suite : arbitrer les écarts de formule flee/evade avant tout nouvel équilibrage dépendant de leur comportement ; poursuivre les tests de placement indépendants.

## Restauration pédagogique autorisée — 25 novembre 2026
Seuls flee et evade ont été recopiés exactement depuis prof-buffa/1-Seek/vehicle.js et prof-buffa/2-PursueEvade/vehicle.js. Sauvegarde préalable : verification/avant-restauration/vehicle.js et rapport précédent. Comparaison : 60 groupes réussis avant, 60 après ; zéro erreur et avertissement après restauration. Suite existante sur Live Server : quatre saisons, agents, contrôles, campagne et stockage couverts ; ne prouve pas la jouabilité humaine de l’hiver. Audits : 24 extraits identiques, 14 adaptations restantes, SHA-256 conforme. Analyse des versions Vehicle et classement historique des 16 adaptations : verification/analyse-vehicle.md. BehaviorManager : provenance originale non confirmée. Aucun autre changement de code pédagogique autorisé ou réalisé. Prochaine action : tests déterministes de placement hivernal et équilibrage externe, sans changer les formules restaurées.

## Placement hivernal et série de référence — 25 novembre 2026
freeSpot sécurisé, dispersion circulaire et six groupes complets ou refus explicite. 30 simulations avec pilote et 30 sans : aucune victoire, toutes par tempête ; aucune erreur console. Non-régression : 60 groupes réussis. Résultats, définitions et limites dans verification/rapport-hiver-placement.md. L’hiver reste en cours, pas de migration 3D. Aucun extrait pédagogique modifié ; 24 identiques protégés par le contrôle existant. Recherche historique locale prof-buffa (-G class/function BehaviorManager) : aucun original retrouvé ; provenance non confirmée. Prochaine action : mesures de regroupement global et collisions puis variantes de pilote et paramètres externes.
