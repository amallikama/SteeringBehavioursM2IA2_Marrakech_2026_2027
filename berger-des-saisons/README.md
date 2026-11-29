# Le Berger des Saisons

Un chien de berger guide un troupeau autonome à travers les quatre saisons, grâce aux *steering behaviors* de Craig Reynolds étudiés dans le cours de Michel Buffa. Le joueur ne dirige que le chien ; chaque mouton décide seul, à chaque image, de ce qu’il fait (fuir, suivre le bélier, brouter, traverser le pont en file indienne, éviter un loup…) en combinant des comportements du cours.

**État (29 novembre 2026) : version 2D terminée** — quatre saisons, l’année du berger et son bilan, puis la finition (hiver équilibré, cercle d’entrée devant la porte, message de pré encombré, retour aux `flee`/`evade` exacts du cours). Validation du propriétaire en attente pour les étapes 8, 9 et la finition. Une version 3D éventuelle sera faite à part.

## Jouer

- En local : ouvrir `berger-des-saisons/index.html` avec **Live Server** depuis la racine du dépôt ([ouvrir le jeu](http://127.0.0.1:5501/berger-des-saisons/) avec la configuration actuelle). Aucune compilation, aucune ressource réseau : p5.js est copié dans `libraries/`, et tout le décor est dessiné en p5.js, sans image.
- **En ligne (GitHub Pages)** : [lien à ajouter](#) <!-- URL GitHub Pages -->
- **Vidéo de démonstration (1 à 2 min)** : [lien à ajouter](#) <!-- URL de la vidéo -->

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

Tous les comportements viennent des dossiers du professeur (`prof-buffa/`), copiés à l’identique dans `vehicle.js` (ou dans la classe qui les utilise) ; les écarts nécessaires sont marqués `// MODIF` (liste plus bas).

**BehaviorManager.** Ce n’est pas un fichier du professeur : il est écrit d’après la consigne du cours (gestionnaire de comportements, optionnel). Chaque véhicule en a un : `add`, `remove`, `activate`, `deactivate`, `changeWeight`, `getBehavior`, `getSteeringForce` (somme pondérée des comportements actifs, limitée à `maxForce`), `save`/`load` (combinaisons enregistrées dans le navigateur). Il n’invente aucun comportement : il ne fait que combiner les forces retournées par les méthodes copiées du cours.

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
| Hiver | Loup solitaire | comme en automne (rôle « prudent »), entrée à 40 s | 4-Wander, 2-PursueEvade, 1-Seek, 3-Arrival |
| | Moutons | comme toutes saisons, plus le vent ; suivi du bélier seulement à moins de 260 px (nuit) ; glace (force max × 0,4) et congères (vitesse max × 0,6) changent seulement des paramètres | — |
| | Neige | wander (+ chute, vent) | 4-Wander |

Sélection d’action (Reynolds) : chaque agent active ou désactive ses comportements selon la situation (menace proche → fuite ; calme → brouter ; sur le pont → file indienne ; loup : fuite, chasse ou errance ; entré dans l’enclos → seulement sa place).

## Écarts au code du professeur : les `// MODIF`, par catégorie

Chaque comportement est copié à l’identique depuis `prof-buffa/` (mêmes noms, mêmes constantes, mêmes commentaires). Les seuls écarts sont des lignes marquées `// MODIF : raison`. `scripts/compare-prof.sh` refuse toute ligne ajoutée ou remplacée sans cette marque dans une méthode copiée ; `tools/pedagogical_audit.py --check` contrôle les empreintes des originaux. Liste ligne par ligne : [ARCHITECTURE.md](ARCHITECTURE.md#inventaire-exact-des-lignes-modif) (générée par `tools/modif_inventory.py`) ; diffs complets : [verification/diffs-professeur.md](verification/diffs-professeur.md).

`flee` (1-Seek) et `evade` (2-PursueEvade) sont des **copies exactes** : `seek(cible).mult(-1)` et `pursue(cible).mult(-1)`. Une correction (vitesse désirée inversée) a existé jusqu’au 25 novembre 2026 ; elle a été retirée pour revenir au code du cours, sans régression mesurée (voir Vérifications).

| Catégorie | Où | Écart | Justification |
| --- | --- | --- | --- |
| Assemblage des dossiers | `vehicle.js` (constructeur, 20 lignes ; noms `seekOriginal`, `findProjectionObstacle`) | Initialisation commune des propriétés de 7 dossiers et du BehaviorManager ; deux noms distincts | Les méthodes de plusieurs TP vivent dans une seule classe `Vehicle` ; deux versions du même nom y coexistent. |
| Correction de noms | `vehicle.js` (`separate`, 4 lignes) | `maxspeed` → `maxSpeed`, `velocity` → `vel`… | Le code du cours appelait des propriétés inexistantes dans cette classe. |
| Composition par le BehaviorManager | `vehicle.js` (`flock`, `avoid`) ; `entities/sheep.js` (règle du soldat, 5 lignes) | Forces retournées ou mémorisées au lieu de `applyForce` ; véhicules passés en paramètre | Le BehaviorManager fait la somme pondérée et l’applique une seule fois ; pas de variable globale. |
| Activation des poids | `entities/sheep.js` (cercle d’entrée) | Activation et désactivation de comportements existants (`arrive` vers le fond de l’enclos ; fuite, peur et troupeau coupés) | Sélection d’action de Reynolds devant la porte ; aucune formule nouvelle. |
| Forces de l’environnement | `entities/sheep.js`, `entities/petal.js` (4 lignes) | Courant de la rivière, vent de l’hiver, descente des pétales | Forces constantes absentes du cours (pas d’équivalent chez le professeur). |
| Peur | `entities/sheep.js` (2 lignes) | Fuite proportionnelle à la proximité de la menace ; peur transmise aux voisins | Demandées par le propriétaire (étapes 1 et 4). |
| Héritage | `entities/obstacle.js` (2 lignes) | `Obstacle extends Vehicle`, vitesse max nulle | Règle du cours : tout objet est un `Vehicle`. |
| Contraintes de position | `world/enclosure.js` (3 lignes) | Piquets solides ; loups et bélier non poussé hors de l’enclos ; troupeau et chien dans le pré | Comme `edges()` du cours : sans elles, 97 traversées de clôture sur 4 manches mesurées, 0 avec. |
| Affichage seulement | `vehicle.js` (32 lignes), `path.js` (15 lignes) | Dessins de debug isolés (`push`/`pop`) et limités à la vision IA ; diamètre du cercle de freinage ; retour du chemin fermé en pointillés | Aucun calcul de force ne change. |

## Architecture

Une classe par fichier ; tout objet animé est un Vehicle ou une sous-classe (animaux, obstacles, arbres, bergerie, pétales, feuilles, gouttes, flocons, fumée, brouillard, reflets de la glace) ; un BehaviorManager par véhicule. Les utilitaires sans mouvement (Path, Enclosure, HerdRound, Light, Scenery, WolfPack, Season et ses quatre sous-classes, Campaign, UI) ne sont pas des véhicules. Toutes les forces sont calculées avant le déplacement du premier agent. Tous les paramètres sont dans `config.js`. Détails, diagramme de classes et mesures : [ARCHITECTURE.md](ARCHITECTURE.md) ; étapes et décisions : [specification.md](specification.md).

## Vérifications

Depuis la racine du dépôt, avec un serveur statique (Live Server) sur le port 5501 :

```sh
scripts/compare-prof.sh                                         # copies identiques au cours, MODIF justifiées (code 0 attendu)
python3 berger-des-saisons/tools/pedagogical_audit.py --check   # empreintes des originaux du professeur
python3 berger-des-saisons/tools/modif_inventory.py --check      # inventaire des lignes MODIF à jour
node berger-des-saisons/tools/test-browser.cjs                  # parcours complet dans Chrome headless (Playwright)
node berger-des-saisons/tools/measure-winter.cjs                # 30 parties reproductibles, chien scripté et sans chien
```

Le test ouvre la page avec `?test` : records, étoiles, bilan et réglages sont enregistrés sous des clés à part, effacées à la fin ; il échoue sur toute erreur ou tout avertissement de la console. `PLAYWRIGHT_MODULE`, `CHROME_BIN` et `BERGER_URL` sont configurables. Dernier passage (29 novembre 2026) : 53 tests, 0 erreur, 0 avertissement ; `compare-prof.sh` et l’audit : 24 extraits identiques, 14 adaptations ; 96 lignes `// MODIF`.

Le banc `measure-winter.cjs` joue des parties sans rendu, au pas fixe de 1/60 s, avec `randomSeed`, `noiseSeed` et un `Math.random` à graine (les vitesses initiales de `p5.Vector.random2D` en dépendent). Le chien scripté ne choisit que la cible de la souris (le bélier d’abord quand il attend devant la porte, puis l’animal le plus éloigné ; contournement par l’extérieur) ; il ne remplace pas un joueur, il sert de mesure comparable. Options : `SAISON`, `WINTER` et `PATCH` (réglages essayés, rien n’est écrit), `FLEE=modif` (ancienne correction, pour comparer).

| Mesure (30 graines, 29 novembre 2026) | Chien scripté | Sans chien |
| --- | --- | --- |
| Printemps | 23 victoires, médiane 32 s | aucune victoire |
| Automne | 25 victoires, 7,3 pertes en moyenne | aucune victoire |
| Hiver (tempête à 6 min) | 19 victoires, médiane 87 s, 1,2 perte (4 au plus) | aucune victoire |
| Été | 0 victoire (le chien scripté ne sait pas passer le pont ; la suite de tests vérifie le pont et la victoire) | aucune victoire |
| flee/evade exacts contre l’ancienne correction | printemps 21 / 15, automne 25 / 19, hiver 17 / 9 victoires (avant le cercle d’entrée) | aucune victoire |

Autres mesures (ARCHITECTURE.md) : 60 images/s dans les quatre saisons avec 60 moutons, 10 agneaux et tous les effets (3,4 à 3,9 ms de calcul par image ; Chrome headless).

Résultats et captures : [suite](verification/browser-results-etape-9.json), [hiver](verification/hiver-mesure.json), [non-régression flee/evade](verification/non-regression-flee-evade.json), [diffs avec le professeur](verification/diffs-professeur.md) · accueil : [capture](verification/etape-9-accueil.png), [choix des saisons](verification/etape-9-choix.png), [bilan de l’année](verification/etape-9-bilan.png) · hiver : [capture](verification/etape-8-hiver.png), [vision IA](verification/etape-8-hiver-debug.png) · automne : [capture](verification/etape-7-automne.png), [vision IA](verification/etape-7-automne-debug.png) · été : [capture](verification/etape-6-ete.png), [vision IA](verification/etape-6-ete-debug.png) · printemps : [capture](verification/etape-5.png), [victoire](verification/etape-5-victoire.png).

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
