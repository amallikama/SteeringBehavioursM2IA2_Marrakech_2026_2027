# Journal

## 30 novembre 2026 (soir) — finitions et 4 points
- Équilibrage, 8 graines : printemps 8/8 (61 s), été 8/8 (95 s), automne 8/8 (2,1 pertes, phase 2 : 35 s), hiver 6/8 (68 s). Trois réglages : 3 plantes toxiques au printemps ; `CONFIG.sheep.boundariesDistance` 60 ; hiver avec un départ loin des bords et une vue du bélier de 340 px. Banc déterministe (compteurs remis à zéro, fusion récursive de `PATCH`).
- Vrai aboiement : enregistrement CC0 (OpenGameArt, Brandon Morris), avec l’aboiement synthétisé en secours.
- Chien du joueur : Snowe.
- Moutons : nom et caractère (peureux, curieux, têtu, calme, gourmand) au survol.
- Mode photo (H) : interface cachée, pause, caméra libre, capture PNG (Entrée). Il remplace le mode cinéma.

## 30 novembre 2026 — jeu 3D complet, chiens qui apprennent (non commité)
- Plusieurs chiens (1 à 8) : chien contrôlé au choix, modes Au repos / Suivre mon chien / IA ; moutons et loups réagissent au chien le plus proche (`// MODIF`).
- Chiens IA : `NeuralNetwork` et `tournamentSelection` du dossier 9b (`ai/genetic.js`), `ai/dogTrainer.js` (entrées, cible, points, générations, leader, cerveau partagé, sauvegarde JSON) ; `tools/train-dogs.cjs` et `ai/brains/chien-entraine.json`.
- Moutons : errance (`wander`), ADN, santé et plantes toxiques (`eat` du dossier 8 copié dans `vehicle.js`, `entities/toxicPlant.js`) ; 1 à 3 enclos ; nombre de loups réglable.
- Jeu 3D (`version-3d/`) : vallée complète aux positions de la simulation, quatre saisons, météo, loups (Quaternius, CC0), arbres de saison, souris par raycasting, trois caméras, vision IA au sol, menu, panneaux de réglages et du réseau, son généré, mode cinéma. L’adresse principale ouvre la 3D ; la 2D devient `simulation.html`.
- Fidélité au cours : `seek`, `pursue`, `pursuePerfect`, `follow`, `avoidCorrige` et `path.js` restaurés à l’identique ; dessins de debug gérés par `debugView.js` ; 31 extraits identiques, 10 adaptés.
- Tests : `tools/test-3d.cjs` (dont preuve de déterminisme 2D seule / 3D) ; suite 2D adaptée.

## 30 novembre 2026 — Première scène 3D

Version séparée dans `version-3d/` : vue à hauteur du chien, 13 animaux, modèles articulés locaux, décor en volume et commandes clavier/souris. La simulation 2D est réutilisée sans réécrire les comportements. Loup, vallée complète et quatre saisons 3D restent à faire. Voir `version-3d/README.md` pour les commandes, licences et tests. Aucun commit ni push.


## 30 novembre 2026 — Intégration du printemps illustré

- Fond approuvé chargé localement, terrain 2560×1440, caméra et mini-carte existantes.
- IllustratedValley et IllustratedEnclosure : berges, maisons et arbres en cercles solides, porte courbe, 72 places ; positions propres au printemps. Les illustrations des autres saisons ne sont pas intégrées.
- Chaque saison possède son enclos ; barrière d’automne construite sur le bon enclos après une transition.
- Contrôles ciblés : 30 placements complets, capture par la porte, pont traversé dans les deux sens par le chien ; ouverture des quatre saisons sans erreur JavaScript. Aucun changement des formules de steering.
- Suite générale en échec sur le scénario de victoire du printemps avec son pilote ; équilibrage non validé, aucune assertion relâchée. Aucun commit ni push.


## 30 novembre 2026 — objectif B, étapes B.1 à B.3 (session Claude, non commité)
- Phase 2 de l’automne mesurée à part dans le banc (ouverture effective de la porte → fin) et distribution des pertes.
- B.1-B.2 : canvas plein écran, menu « ? », `CONFIG.world` (2560 × 1440), `Camera` (suivi du chien avec zone morte, zoom à la molette, conversion souris → monde en `// MODIF`), `Minimap`.
- B.3 : `Valley` (géographie commune aux quatre saisons, `CONFIG.valley`) : bras de la rivière horizontal avec berges solides, pont de 80 px, gué, maisons (`Building`), rochers des coins (`Rock`), murets en biais de l’enclos ; enclos contre le bord gauche, porte à l’est (`Enclosure.gateSide`) ; loups par les trouées de la forêt ; chien soumis aux obstacles solides ; agneau dont la mère est rentrée → cercle d’entrée.
- Banc : pilote adapté (porte à l’est, pont, rivière horizontale), option `TRACE`. Tests adaptés à la vallée (62, 0 erreur console) ; rapports régénérés (24 identiques, 14 adaptations, 98 lignes MODIF).

## 30 novembre 2026 — Première passe visuelle de la vallée

- Décor p5.js : sapins à étages, neige irrégulière des crêtes, contours doux des pâturages, façades détaillées et fenêtres chaudes en hiver.
- Dessin du chien et des moutons : pattes articulées par la position réelle, relief de laine et yeux ; aucune modification de force, de vitesse ou de collision dans ces rendus.
- Réglages repliés compacts et HUD parchemin. Aucun commit ni push.
- Captures et vérifications locales : verification/archives/visuel-vallee/. Suite générale interrompue sur le libellé de fuite (test-browser.cjs, assertion vers la ligne 383) ; rapports pédagogiques et inventaire désynchronisés avec le chantier de vallée déjà présent.


## 30 novembre 2026 — objectif A (non commité)
- Automne : `CONFIG.wolves.detectRadius` 300 → 180 et `respawnSeconds` 30 → 60 (décision du propriétaire), aussi pour le loup de l’hiver.
- Été : pont aligné sur les berges (580–700 → 600–680), rocher en haut de la rive, rangée de roseaux au haut du gué (espacement 4) ; pilote de l’été dans le banc (gué et chemin du prof).
- Clôture prolongée derrière l’enclos (`closeBehind`), buissons des coins sur le champ.
- Fond peint `world/backdrop.js` (accueil, transitions, bilan) à la place du fondu de `ui.js`.
- `CREDITS.md` ; photos de `assets/reference/` publiables avec autorisation (plus ignorées par git).
- Mesures sur 30 graines : printemps 26, été 16, automne 29 (3,7 pertes), hiver 24 victoires ; sans chien aucune.

## 29 novembre 2026 — finition 2D
- Étape 1 : hiver gagnable par `CONFIG.winter` seul (4 groupes espacés de 140 px, leaderSight 260, loup à 40 s, tempête 360 s, étoiles 180/270). Rayon des groupes adapté à l’effectif ; recherche élargie pour un agneau dans un groupe serré (placement initial seulement). Banc `tools/measure-winter.cjs` : `Math.random` à graine (les vitesses initiales de `p5.Vector.random2D` n’étaient pas reproductibles), chien scripté de la suite amélioré (bélier prioritaire devant la porte, contournement par l’extérieur, poussée le long de la clôture), réglages essayés par `WINTER`/`PATCH`.
- Étape 2 : non-régression de flee/evade du professeur contre l’ancienne correction (option `FLEE=modif` du banc) : aucune saison ne casse ; documentation d’ARCHITECTURE.md mise à jour.
- Étape 3 : cercle d’entrée devant la porte (`Enclosure.entryCenter/inEntry/backPoint`, `Season.gateOpen`, `Sheep.updateEntry`, `Ram.canEnter`, comportement `enter`) ; test ajouté à la suite ; étoiles de l’hiver 120/240 ; inventaire MODIF généré par `tools/modif_inventory.py`.
- Étape 4 : placement impossible signalé au joueur (`#intro-warning`, « Commencer » désactivé) au lieu d’une erreur console ; `placeAnimals` séparé de `buildHerd`.
- Étape 5 : ménage ; fichiers de travail dans `verification/archives/` (ignoré), `assets/reference/` ignoré (images téléchargées, non publiées) ; état unique dans `HANDOFF.md`.
- Étape 6 : README final (MODIF par catégorie, BehaviorManager, mesures, liens à compléter, MON EXPERIENCE laissée au propriétaire).
- Correctif des tests : les tests qui coupent la mise en enclos (suivi du bélier, agneaux, cohérence de fuite, broutage) coupent aussi le cercle d’entrée ; échecs aléatoires trouvés après l’étape 3 (2 sur 12 passages), 0 sur 10 ensuite.

## 25 novembre 2026 — reprise
- flee et evade recopiés à l’identique du professeur (restauration autorisée) ; audit `tools/pedagogical_audit.py`.
- `freeSpot` ne renvoie plus de position invalide ; tempête et vue du bélier en hiver.

Correction de présentation : mentions redondantes au-dessus des titres retirées ; contexte de saison/campagne et crédit du cours conservés sous les titres, identifiants utilisés par UI préservés. Aucun commit ni push.

Vue aérienne 3D ajoutée : V fait défiler vue du chien → derrière le chien → vue aérienne. Caméra orthographique fixe, cadrage de toute la zone jouable adapté à la fenêtre, commandes orientées selon l’écran. Aucun changement de simulation ni commit/push.

Accès aux caméras corrigé : trois boutons visibles (Yeux du chien, Derrière le chien, Vue aérienne), état actif indiqué ; Échap libère la souris pour cliquer. Le lien version-3d/?vue=aerienne ouvre directement la caméra aérienne. Références CSS/JS versionnées pour éviter de réutiliser les anciens fichiers en cache. Aucun changement des forces, aucun commit ni push.
