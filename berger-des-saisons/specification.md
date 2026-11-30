# Le Berger des Saisons — spécification

- [CURRENT] Amélioration visuelle de la vallée autorisée le 30 novembre : première passe décor, bâtiments, animaux et HUD réalisée ; validation globale et équilibrage B.9 à poursuivre. Aucun commit, push ou travail 3D.


## Cadre validé le 24 novembre 2026

Branche `berger`, créée depuis `arrival`. Code et documentation du jeu dans ce dossier ; passations et changelog à la racine, plus le script `scripts/compare-prof.sh` explicitement demandé à l’étape 1. Les exemples du dépôt et `../prof-buffa/` restent intacts. Une étape à la fois, un commit local par étape, puis validation du propriétaire. Aucun push sans accord.

## Progression

- [DONE] Étape 0 — arborescence, bibliothèques p5 locales, bibliothèque Vehicle copiée, BehaviorManager, panneau et vision IA, scène minimale arrive vers la souris, documentation et comparaisons. Vérifiée dans Chrome headless via Live Server le 24 novembre 2026. Validée par le propriétaire avant l’étape 1.
- [DONE] Étape 1 — Dog piloté à la souris, sprint Maj et endurance ; Sheep : separation, align, cohesion, flee proportionnel à la proximité et boundaries. Nombre de moutons 10 à 60 et poids réglables. Commencée par Codex, finalisée le 24 novembre 2026 (MODIF de fleeDog, sauvegarde du troupeau, panneau à 70 %, étiquettes de fuite). Vérifiée dans Chrome headless via Live Server. Validée par le propriétaire le 24 novembre 2026.
- [DONE] Étape 2 — Ram en wander, suivi derrière le leader avec évitement du cercle avant ; Lamb en arrive derrière sa mère ; Enclosure, places, commutation des comportements, compteur, chronomètre et victoire. Faite le 24 novembre 2026, vérifiée dans Chrome headless via Live Server. Validée par le propriétaire le 24 novembre 2026.
- [DONE] Étape 3 — Retouches (effacer le record, vecteurs ×80 réglables, panneau compact) ; Obstacle extends Vehicle (show du professeur), clôture de l’enclos en piquets Obstacle avec la porte de 120 px comme seule entrée, avoidCorrige (poids 3) pour tous les animaux, rayons par espèce, contrainte de collision sur les piquets, poids du chien 0.5/3/0.2/3, clic droit (rayon 20 à 100), buissons dans les coins, fleurs à brouter. Faite le 25 novembre 2026, vérifiée dans Chrome headless via Live Server. Validée par le propriétaire le 25 novembre 2026 ; ensuite, dessins propres pour la clôture (Post extends Obstacle) et les buissons (Bush extends Obstacle), show d’Obstacle inchangé.
- [DONE] Étape 4 — Aboiement au clic gauche ou Espace (onde BarkWave, rayon 220 px, panique 1 s avec vitesse × 1,3, recharge 3 s) ; personnalités courageux / peureux / paresseux par paramètres (40 % normaux, 20 % de chaque ; courageux à laine sombre, marques en vision IA) ; propagation de la peur entre voisins (facteur 0,6, MODIF). Faite le 25 novembre 2026, vérifiée dans Chrome headless via Live Server. Validée par le propriétaire le 25 novembre 2026 ; ensuite, calques de la vision IA (évitement masqué par défaut) et marques en losange.
- [DONE] Étape 5 — Spring : rentrer tout le troupeau ; Season / Spring ; pré fleuri (12 fleurs) ; pétales (pluie wander + descente MODIF, gerbe au broutage, 40 au plus) ; carte de départ « Commencer » ; objectif dans le HUD ; écran de victoire du niveau (étoiles, record du printemps) ; séparation adoucie pendant le broutage. Faite le 25 novembre 2026, vérifiée dans Chrome headless via Live Server. Validée par le propriétaire le 25 novembre 2026 ; ensuite : clés localStorage de test (`?test`), places vérifiées en partie réelle, panneau replié à « Commencer », test de fuite robuste (fenêtre d’1 s, 8 essais, médianes).
- [DONE] Étape 6 — Summer : transhumance. Le bélier suit le sentier (Path et follow de 5-3) jusqu’à 120 px de la porte puis attend ; pont en file indienne (commutation, cible 22 px derrière le précédent dans l’axe) ; rivière lente à courant (MODIF), rives de roseaux sauf au pont et au gué ; abeilles en wander que les moutons fuient. Faite le 25 novembre 2026, vérifiée dans Chrome headless via Live Server. Validée par le propriétaire le 25 novembre 2026 (bouchon d’entrée du pont gardé, jugé réaliste) ; ensuite, segment de retour du chemin fermé en pointillés gris en vision IA, avec sa légende.
- [DONE] Étape 7 — Autumn : protéger 2 minutes (porte fermée par une barrière de Post) puis rentrer le troupeau ; trois loups (une classe Wolf, rôles dominant / opportuniste / prudent dans CONFIG) en wander puis pursuePerfect sur le mouton isolé ; moutons en evade (corrigé, MODIF) ; l’aboiement fait fuir les loups ; pertes, défaite à 35 % du troupeau, étoiles selon les pertes ; le bélier n’entre que poussé par le chien. Faite le 25 novembre 2026, vérifiée dans Chrome headless via Live Server. Validée par le propriétaire le 25 novembre 2026 (4 et 5 pertes sur deux manches jugées acceptables avec un chien scripté basique).
- [DONE] Étape 8 — décor animé commun (arbres obstacles qui se balancent, bergerie et fumée, ombres par saison, pluie et brouillard en automne, neige et rivière gelée en hiver ; case « Décor animé ») et Winter : glace, vent en rafales (MODIF), congères, nuit autour du chien, lanterne de la bergerie, loup solitaire (rôle prudent) dont on ne voit que les yeux dans la nuit. Faite le 25 novembre 2026, vérifiée dans Chrome headless via Live Server. Enchaînée avec l’étape 9 sans validation intermédiaire (décision du propriétaire) ; validation au rapport final.
- [DONE] Étape 9 — accueil, choix des saisons (cartes avec record et étoiles), l’année du berger (troupeau = survivants de la saison précédente), fondus, touches 1 à 4, bilan des sauvés/perdus/temps et meilleur bilan ; corrections du terrain trouvées en jouant l’année (bergerie déplacée, bande derrière l’enclos bouchée, troupeau tenu dans le pré, coins solides). Faite le 25 novembre 2026, vérifiée dans Chrome headless via Live Server. En attente de validation du propriétaire (rapport unique des étapes 8 et 9).

Les étapes 0 à 7 sont validées ; les étapes 8 et 9 sont terminées et attendent la validation du propriétaire (rapport unique). L’étape 10 sera une version 3D **dans un dossier séparé**, décrite par le propriétaire après l’étape 9 ; elle ne touchera pas ce dossier. `entities/` et `world/` contiennent les classes listées dans ARCHITECTURE.md, sans coquilles inutilisées.

## Décisions de copie validées

1. `seek` de 3-Arrival est principal ; celui de 1-Seek est conservé sous le nom `seekOriginal`. `flee` est corrigé (après l’étape 5, décision du propriétaire) : il inverse la vitesse désirée et non la force (`// MODIF`).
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


## Recette de l’étape 1

- Panneau semi-transparent superposé en haut du canvas, accordéon replié au départ ; ses interactions ne déplacent pas la cible souris.
- Dog extends Vehicle : arrive vers la souris, vitesse/force réglables, Maj pour sprinter, endurance consommée/rechargée en secondes, repos après épuisement.
- Sheep extends Vehicle : separation + align + cohesion du dossier 7, flee du dossier 1 pondéré par la proximité du chien, boundaries du dossier 6 inchangée.
- Population 10 à 60 en direct ; réglages du rayon de peur, voisinage et poids des cinq comportements.
- Calcul de toutes les forces avant toute intégration des agents ; D/TAB/checkbox, pause et R conservés.
- Cercle de freinage : diamètre `rayonZoneDeFreinage * 2`, avec `// MODIF : affichage seulement`.
- Exécuter `scripts/compare-prof.sh` à la fin de chaque étape ; montrer le résultat et les vrais diffs. Les ajouts/remplacements doivent être annotés MODIF, aucune suppression isolée ne passe.
- `fleeDog` : la multiplication par `(1 − d/R)`, absente du code du professeur, porte `// MODIF` ; elle figure dans l’inventaire de ARCHITECTURE.md et dans la section « Écarts au cours hors des méthodes copiées » du rapport généré.
- Enregistrer/Restaurer : combinaison du chien (`socle`) et du troupeau (`troupeau`) par `BehaviorManager.save`/`load`, appliquée à tous les moutons et aux moutons ajoutés ensuite.
- Panneau à environ 70 % d’opacité. Vision IA : pas d’étiquette « troupeau » ; « fuite » au-dessus d’un mouton seulement quand la fuite devient sa force dominante.

## Recette de l’étape 2

- Sources ajoutées sur décision du propriétaire : `prof-buffa/3-Arrival/cockroachLeader.js` (getFrontExclusionCenter, getFormationSlot, update) et `cockroachSoldier.js` (règle du soldat, devenue `Sheep.leaderFollowing`), copiés à l’identique, déclarés dans `verification/sources.json` et vérifiés par `scripts/compare-prof.sh`. Adaptations `// MODIF` : nom distinct, forces mémorisées et retournées au BehaviorManager au lieu de applyForce, commutation evadeFront / followLeader au lieu d’appliquer la force.
- Ram extends Sheep : wander (dossier 4), fuite du chien, boundaries ; ni align, ni cohesion, ni separation (ses suiveurs s’écartent de lui).
- Suivi du leader (a) : tous les moutons adultes visent la place unique `getFormationSlot(0, 1.5)`, appelée sans modification (48 px derrière le bélier) ; le flocking les répartit ; dans le cercle avant (85 px, rayon 75), flee(centre) × 1,6.
- Lamb extends Sheep : `arrive(mère.pos, d)`, d = 20 px par défaut (valeur de la correction du professeur), curseur ; 0 à 10 agneaux, 4 par défaut.
- Enclosure : classe simple (pas un Vehicle), comme Path ; porte à gauche, places en grille. Entrée dans le rectangle → place attribuée, seul `place` (arrive) actif, l’animal ne ressort plus.
- **Étape 3 :** la clôture sera faite d’Obstacle (Vehicle) avec la porte comme seule entrée, pour que les animaux ne traversent plus les murs. D’ici là, les murs ne sont pas solides et le bélier peut entrer seul en errant.
- HerdRound : compteur, chronomètre hors pause, victoire quand tout le troupeau est rentré ; meilleur temps dans localStorage, affiché avec le temps de la manche dans le bandeau de victoire. R relance.

## Recette de l’étape 3

- Obstacle extends Vehicle : constructeur et show copiés de `6-ObstacleAvoidance/obstacle.js` (show identique ; `super(x, y)` et vitesse max 0 marqués MODIF), déclarés dans `sources.json`.
- Clôture : 84 piquets Obstacle (rayon 8, tous les 12 px), porte de 120 px seule ouverture. Contrainte physique de collision sur les piquets après le déplacement, en dernier recours, comme `edges()` du cours (97 entrées par un mur sans elle, 0 avec ; détails dans ARCHITECTURE.md). avoidCorrige reste identique et reste le comportement d’évitement normal.
- Rayons par espèce dans CONFIG (chien 18, bélier 16, mouton 12, agneau 8, zone = r / 2) : avec r = 3 × r_pourDessin, la porte était bouchée.
- Solution de secours (`followPennedLeader = false`) mesurée et laissée désactivée : elle aggrave la jouabilité.
- Chien : arrive 0,5 (0,5 × force max 0,4 = 0,2, la force d’arrivée du sketch du professeur), avoid 3, separate 0,2, boundaries 3.
- Clic droit : pose un obstacle de rayon random(20, 100) ou retire celui qu’on a posé ; refusé près de l’enclos. R garde les obstacles, bouton « Retirer les obstacles ».
- Coins : 4 buissons Obstacle (rayon 45) ; boundaries du cours reste inchangé.
- Fleurs : Flower extends Vehicle ; un mouton calme fait arrive vers la fleur libre la plus proche (80 px), la broute 2 s, elle repousse ailleurs ; réglages dans `CONFIG.flower`.
- Records remis à zéro (nouvelle clé) ; nouvelles clés de sauvegarde.

## Recette de l’étape 4

- Aboiement : clic gauche dans le pré ou Espace ; onde visible BarkWave (Vehicle) ; panique 1 s × personnalité, peur maximale, vitesse max × 1,3 pendant la panique seulement ; recharge 3 s ; paramètres dans `CONFIG.bark`.
- Personnalités des adultes : 40 % normaux, 20 % courageux, 20 % peureux, 20 % paresseux (`CONFIG.personalities`) ; bélier et agneaux normaux ; multiplicateurs de paramètres seulement. Courageux à laine sombre ; marques colorées et légende en vision IA uniquement.
- Propagation de la peur : max(proximité, peur reçue des voisins × 0,6 × transmission, panique), en deux passes ; ligne `// MODIF`, inventaire des écarts.
- Mesure de cohérence d’un aboiement (direction, cohérence, étalement, déplacement du centre) dans le test navigateur.

## Recette de l’étape 5

- Season (classe simple) et Spring extends Season ; réglages dans `CONFIG.seasons.spring` (nom, objectif, 12 fleurs, étoiles [90, 150], clé du record, palette).
- Pétales : Petal extends Vehicle ; pluie de 30 (wander + descente constante `// MODIF`), gerbe de 8 quand un mouton finit de brouter, 40 au plus ; réglages dans `CONFIG.spring`.
- Carte de départ : objectif affiché, simulation et chronomètre attendent « Commencer » (bouton ou Espace) ; objectif permanent dans le HUD.
- Écran de victoire : « Printemps réussi ! », étoiles, temps, record du printemps, animaux, Rejouer, Saison suivante désactivée.
- Broutage : séparation à 0,3 vers la fleur et pendant le broutage (`CONFIG.flower.grazeSeparationWeight`), remise à la normale au départ ; mesure 55 % → 97 % de réussite. Enregistrer ne capture plus la séparation temporaire d’un brouteur.

## Recette de l’étape 6

- Summer extends Season ; « Saison suivante » (printemps → été) ; `?saison=ete` ; record et étoiles de l’été (120 / 200 s).
- Sentier : Path et follow de 5-3 identiques ; le retour du chemin fermé passe hors du pré ; le bélier suit le sentier puis attend à 120 px de la porte (commutation follow → wait) ; le chien doit le faire entrer.
- Rivière : vitesse × 0,5 et courant (MODIF) ; roseaux (Reed, solides) le long des rives sauf au pont et au gué.
- Pont : garde-corps Post ; commutation flocking → `bridge` ; variante retenue (cible 22 px derrière le précédent, dans l’axe) car `arrive(précédent, d)` laissait jusqu’à 5 moutons de front.
- Abeilles : Bee extends Vehicle, wander + retour à la ruche ; fuite des moutons avec propagation de la peur (menace transmise).
- Mesures et seuils dans ARCHITECTURE.md ; tests de l’été dans le test navigateur.

## Recette de l’étape 7

- `evade` corrigé (MODIF) : vitesse désirée inversée vers le point prédit ; `evadePerfect` inchangé (inutilisé).
- Autumn extends Season : phase 1 de 120 s (barrière de Post à la porte), phase 2 (barrière retirée) ; pertes ; défaite à `defeatShare` = 0,35 ; étoiles selon les pertes ; feuilles (Leaf extends Petal).
- Wolf (une classe) : wander (dossier 4, lignes citées), pursuePerfect sur le mouton isolé (jamais le bélier), fuite du chien et après aboiement selon le rôle ; hors de l’enclos (contrainte des piquets et keepOut).
- Peur des loups par la propagation existante (menace = animal ; evade pour un loup).
- Le bélier n’entre dans l’enclos que poussé par le chien (toutes les saisons) : sans chien, aucune victoire (test).
- Réglage B validé : vitesse 2,2, retour 30 s, isolement 70/80/140, fuite 2/3/4 s, peur des loups 220 px.

## Recette de l’étape 8

- Décisions du propriétaire : arbres = vrais obstacles (cercles, `avoidCorrige` inchangé) ; hiver avec vent, glace, congères, nuit et un loup solitaire (classe Wolf, rôle « prudent »), dont on ne voit que les yeux hors du rayon de vision du chien ; « Décor animé » coché par défaut, pas d’obscurité en vision IA ; fumée de la bergerie dans toutes les saisons ; étapes 8 et 9 enchaînées, un commit chacune, arrêt seulement si une mesure rate sa cible ou si un test échoue.
- Tout élément animé est un Vehicle : Tree et Sheepfold (Obstacle), SmokePuff, Raindrop, Snowflake (Petal), FogBank, Sparkle (Vehicle). Light, Scenery et WolfPack sont des utilitaires (pas de mouvement).
- Vent : force constante sur le troupeau (MODIF dans Sheep) et sur flocons et fumée (MODIF unique dans Petal) ; le chien n’est pas poussé.
- Terrain centralisé (`Season.terrainFactors`) : eau, glace, congère ; appliqué au mouton, au chien et au loup.
- Mesures : équilibrage de l’hiver (avec et sans chien scripté) et images/s avec 60 moutons et tous les effets (ARCHITECTURE.md).
- Tests ajoutés : décor (classes, solides, fumée qui monte, masquage en vision IA), carte de l’hiver depuis l’automne, glace/congère/vent/neige, nuit et yeux du loup, sans chien pas de victoire en hiver.

## Recette de l’étape 9

- Accueil sans « ?saison » ; avec « ?saison=ete|automne|hiver », la carte de départ directement (tests et mesures).
- « L’année du berger » : printemps → été → automne → hiver ; troupeau de chaque saison = survivants de la précédente ; « Rejouer » garde le troupeau d’entrée ; changer l’effectif interrompt l’année.
- « Choisir une saison » et touches 1 à 4 : troupeau complet. Bouton « Accueil » sur les cartes de départ, de victoire et le bilan.
- Fondu à l’entrée de chaque saison (CSS, visuel seulement, n’empêche aucun clic).
- Bilan : par saison et pour l’année ; meilleur bilan et meilleures étoiles par saison dans localStorage (clés `.test` en mode test).
- Corrections : bergerie (rayon 45, centre y = 88), deux buissons solides au bout de la bande derrière l’enclos, `Enclosure.keepInField` (MODIF), buissons de coin solides. Mesures avant/après dans ARCHITECTURE.md.
- Tests ajoutés : accueil au chargement, cartes et touches, année complète avec pertes et survivants, bilan, meilleur bilan, interruption par l’effectif ; 6 buissons solides.
- Après l’étape 9 : brouillon du README final (MON EXPERIENCE vide pour le propriétaire, IDE et modèles d’IA, comportements par saison et dossier source, liste des MODIF justifiées).

## Étape 10 — version 3D dans un dossier séparé (décision du 25 novembre 2026)

Le propriétaire décrira la version 3D après l’étape 9 ; elle sera faite dans un autre dossier. Le plan ci-dessous, rédigé avant cette décision, est **caduc** pour ce dossier : il est gardé comme trace. Les touches 1 à 4 restent aux saisons.

- Simulation 100 % en 2D, aucune méthode de comportement copiée ne change. Mettre à jour le monde plan, puis appeler un renderer.
- Deux classes/fichiers : Renderer2D pour la vue actuelle et Renderer3D pour les volumes. Touche 3 pour basculer.
- WEBGL via canvas ou tampon createGraphics superposé ; caméra inclinée d’environ 55°, suivi du chien par lerp, molette pour zoomer.
- Sol : `push(); rotateX(HALF_PI); translate(-width/2, -height/2)` puis dessins 2D existants du terrain, sentier, enclos et debug du professeur, avant restauration des transformations.
- Volumes simples : sphères blanches et tête sombre pour le mouton ; bélier plus gros et cornes ; boîtes pour le chien et le loup gris ; cylindre et cônes pour l’arbre ; sphère aplatie pour le rocher. Orientation selon vel.heading().
- ambientLight, directionalLight, ombres simulées par ellipses au sol. HUD et textes 2D par-dessus, police chargée par loadFont pour WEBGL.
- Souris convertie vers le sol par intersection du rayon caméra/souris avec le plan. Expliquer en français le calcul et la conversion inverse vers les coordonnées de simulation.
- D/TAB également en 3D : les repères du professeur doivent apparaître sur le sol.
- Objectif : au moins 45 FPS avec 40 moutons ; simplifier les volumes si nécessaire.
- Mettre à jour README, ARCHITECTURE, cette spécification, HANDOFF et CHANGELOG.
- (Caduc : plus de conflit de touche 3, la 3D ne sera pas dans ce dossier.)

## Finition 2D — 29 novembre 2026
Demande du propriétaire : terminer le projet 2D, un commit par étape, sans push ni 3D.
- [DONE] 1 — Hiver gagnable : seulement CONFIG.winter (4 groupes, 140 px, leaderSight 260, loup à 40 s, tempête 360 s, étoiles 180/270). Mesures : tools/measure-winter.cjs, verification/hiver-mesure-etape-1.json.
- [DONE] 2 — Non-régression avec flee/evade du professeur : aucune saison ne casse (victoires du chien scripté : printemps 21 contre 15, automne 25 contre 19, hiver 17 contre 9, été 0 et 0) ; copies exactes conservées. verification/non-regression-flee-evade.json.
- [DONE] 3 — Cercle d’entrée devant la porte (rayon 70 px, centre 50 px devant la porte, CONFIG.enclosure) : arrive vers le fond de l’enclos, fuite et peur coupées, porte ouverte seulement, bélier seulement chien dans son rayon de peur ; MODIF sur l’activation des poids. Étoiles de l’hiver 120/240. Hiver : 19/30 victoires, médiane 87 s ; printemps 23/30, médiane 32 s.
- [DONE] 4 — Pré trop encombré : message sur la carte de départ, « Commencer » désactivé, plus d’erreur console (placementFailed marquée, attrapée par buildHerd ; même chemin pour les groupes de l’hiver). Test ajouté.
- [DONE] 5 — Ménage : fichiers de travail dans verification/archives/ (ignoré par git, non publié) ; état dans HANDOFF.md seulement (renvoi depuis le HANDOFF de la racine) ; paragraphes d’état dupliqués retirés du README et d’ARCHITECTURE.
- [DONE] 6 — README final : comportements par saison et dossier source, MODIF par catégorie, BehaviorManager écrit d’après la consigne du cours, mesures, emplacements des liens GitHub Pages et vidéo, MON EXPERIENCE vide.

## Printemps illustré — première scène

- [DONE] Fond validé intégré ; chien/troupeau, obstacles circulaires, enclos arrondi, caméra et mini-carte.
- [DONE] Tests ciblés de placement, passage du chien au pont et entrée d’un mouton dans l’enclos.
- [TODO] Validation de victoire et équilibrage B.9 ; traversée du troupeau ; couches d’occlusion et déclinaisons saisonnières.

## 3D autorisée le 30 novembre 2026

La demande du propriétaire remplace l’interdiction précédente de 3D ; aucun commit ni push restent applicables.
- [DONE] Première scène séparée `version-3d/`, caméra à hauteur du chien et modèles articulés, simulation 2D existante.
- [CURRENT] Validation visuelle et jouabilité par le propriétaire.
- [TODO] Modèles distincts bélier/agneau, loup, vallée complète et saisons 3D, debug projeté, équilibrage et performances.

- [DONE] Troisième caméra 3D : vue aérienne orthographique de la zone jouable, cycle par V, commandes selon les axes de l’écran.

- [DONE] Boutons explicites de sélection des trois caméras et lien direct ?vue=aerienne.
