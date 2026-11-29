# Journal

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
