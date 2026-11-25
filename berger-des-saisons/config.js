// Paramètres du chien, du troupeau, de l’enclos et des obstacles : les réglages du panneau modifient cet objet en direct.
const CONFIG = {
  width: 1280,
  height: 720,
  vehicle: { maxSpeed: 4, maxForce: 0.2, slowRadius: 100 },
  // Poids du chien d’après prof-buffa/6-ObstacleAvoidance/vehicle.js (applyBehaviors) :
  // avoid 3, separate 0.2, boundaries 3. arrive passe de 0.2 à 0.5 : le professeur règle 0.2 pour
  // un véhicule de maxForce 0.2 ; notre chien a maxForce 0.4, et 0.5 × 0.4 = 0.2 redonne la même
  // force d’arrivée (mesuré : demi-tour 0,82 s → 0,32 s, retard derrière la souris 186 → 80 px).
  weights: { arrive: 0.5, avoid: 3, separate: 0.2, boundaries: 3 },
  // avoidRadius : rayon r de chaque espèce pour avoidCorrige (zone = r / 2, convention du cours).
  // Ce sont des paramètres : avoidCorrige reste identique (voir ARCHITECTURE.md).
  dog: { radius: 13, avoidRadius: 18, maxSpeed: 4, maxForce: 0.4, sprintMultiplier: 1.8,
    sprintSeconds: 4, recoverySeconds: 6, recoveryThreshold: 0.25 },
  sheep: { count: 30, minCount: 10, maxCount: 60, radius: 9, avoidRadius: 12,
    maxSpeed: 1.8, maxForce: 0.2, initialSpeed: 1,
    perceptionRadius: 60, fearRadius: 140,
    // Vrai : les suiveurs visent encore la place du bélier quand il est rentré (suivi fidèle).
    // Faux : solution de secours, followLeader est désactivé tant que le bélier est dans l’enclos.
    followPennedLeader: true },
  // Bélier : il erre (wander) un peu moins vite que le troupeau pour que les suiveurs le rattrapent.
  ram: { radius: 12, avoidRadius: 16, maxSpeed: 1.3, maxForce: 0.15 },
  // Agneaux : un peu plus rapides que leur mère pour la rattraper ; d = distance gardée derrière elle
  // (valeur 20 de prof-buffa/3-Arrival_correction/snake.js). Rayon de freinage court : derrière une
  // mère qui marche à 1,8, arrive se stabilise où map(dist, d, R, 0, 2,2) = 1,8, soit d + 0,82 (R − d).
  lamb: { count: 4, minCount: 0, maxCount: 10, radius: 6, avoidRadius: 8, maxSpeed: 2.2, maxForce: 0.25,
    distance: 20, slowRadius: 30 },
  // Fleurs : un mouton sans peur fait arrive vers la fleur libre la plus proche dans `radius`,
  // la broute `grazeSeconds` une fois à moins de `eatDistance`, puis elle repousse ailleurs.
  // Il abandonne s’il ne l’a pas atteinte après `giveUpSeconds`.
  // grazeSeparationWeight : poids de la séparation d’un mouton qui va vers sa fleur ou la broute
  // (sinon ses voisins l’empêchent d’approcher) ; remis à flockWeights.separation quand il repart.
  flower: { count: 8, radius: 80, grazeSeconds: 2, eatDistance: 14, giveUpSeconds: 6, grazeSeparationWeight: 0.3 },
  // Aboiement (clic gauche ou Espace) : onde de rayon `radius` qui grandit en `waveSeconds` ;
  // chaque animal libre touché panique `panicSeconds` (× sa personnalité) : peur au maximum et
  // vitesse max × `panicSpeedMultiplier` pendant la panique seulement. Recharge `cooldownSeconds`.
  bark: { radius: 220, panicSeconds: 1, cooldownSeconds: 3, waveSeconds: 0.4, panicSpeedMultiplier: 1.3 },
  // Personnalités des moutons adultes (le bélier et les agneaux restent « normal »).
  // proportions : part de chaque personnalité dans le troupeau. Les autres valeurs sont des
  // multiplicateurs de paramètres : rayon de peur, force de fuite, durée de panique, vitesse max,
  // suivi du bélier, rayon de broutage, peur transmise aux voisins. Aucune méthode du cours ne change.
  personalities: {
    proportions: { normal: 0.4, courageux: 0.2, peureux: 0.2, paresseux: 0.2 },
    normal: { fearRadius: 1, flee: 1, panic: 1, maxSpeed: 1, followLeader: 1, grazeRadius: 1, fearTransmit: 1, mark: null },
    courageux: { fearRadius: 0.6, flee: 0.7, panic: 0.5, maxSpeed: 1, followLeader: 1, grazeRadius: 1, fearTransmit: 0.5, mark: '#d84940' },
    peureux: { fearRadius: 1.4, flee: 1.3, panic: 1.5, maxSpeed: 1.1, followLeader: 1, grazeRadius: 1, fearTransmit: 1.3, mark: '#3b7dd8' },
    paresseux: { fearRadius: 1, flee: 1, panic: 1, maxSpeed: 0.7, followLeader: 0.6, grazeRadius: 1.5, fearTransmit: 1, mark: '#e0b11f' }
  },
  // Propagation de la peur : un mouton reçoit la peur d’un voisin (dans son rayon de perception)
  // multipliée par ce facteur (< 1 : elle s’atténue de voisin en voisin et s’éteint).
  fearPropagation: 0.6,
  // Poids partagés par tout le troupeau ; un animal n’utilise que les comportements qu’il possède.
  flockWeights: { separation: 1.6, align: 1, cohesion: 0.7, flee: 3.5, boundaries: 3,
    followLeader: 1.2, evadeFront: 2, wander: 1, followMother: 2, place: 1, avoid: 3, graze: 1.5,
    bridge: 2, current: 1 },
  // Enclos à droite du pré, porte de 120 px sur le côté gauche ; places espacées en grille. Son fond
  // touche la bordure du pré (1050 + 202 = 1252) : aucun couloir où coincer un animal derrière.
  // La clôture est faite de piquets Obstacle (rayon postRadius, tous les postSpacing px).
  enclosure: { x: 1050, y: 190, w: 202, h: 340, gateWidth: 120, spacing: 22,
    postRadius: 8, postSpacing: 12, postColor: '#7a5a33' },
  // Buissons Obstacle centrés sur les 4 coins : boundaries du cours ne corrige qu’un axe dans un coin.
  corners: { radius: 45, color: '#4f7a3a' },
  // Obstacles posés au clic droit : rayon random(20, 100) comme le mousePressed du professeur ;
  // interdits à moins de `enclosureMargin` px de l’enclos (porte comprise).
  playerObstacles: { minRadius: 20, maxRadius: 100, color: 'green', enclosureMargin: 40 },
  // Saisons (niveaux). Chaque saison a son objectif, ses fleurs, son record (clé localStorage)
  // et ses seuils d’étoiles en secondes : 3 étoiles sous stars[0], 2 sous stars[1], 1 au-delà.
  seasons: {
    spring: { name: 'Printemps', objective: 'Rentrez tout le troupeau dans l’enclos', flowerCount: 12, next: 'summer',
      stars: [90, 150], bestTimeKey: 'berger-des-saisons.meilleur-temps.printemps',
      palette: { field: '#e1eec4', stripes: 'rgba(150, 180, 110, 0.22)', border: '#8aa16c', text: '#61764f',
        tufts: ['#f4b6c8', '#ffffff', '#f6d860', '#c9b3ec'] } }
,
    summer: { name: 'Été', objective: 'Franchissez le pont et rentrez tout le troupeau', flowerCount: 6,
      stars: [120, 200], bestTimeKey: 'berger-des-saisons.meilleur-temps.ete', next: 'autumn',
      palette: { field: '#e8e1ae', stripes: 'rgba(170, 150, 90, 0.18)', border: '#a89a62', text: '#7a6a3a',
        trail: 'rgba(196, 168, 112, 0.55)', water: '#7fb3d5', waterLines: 'rgba(255, 255, 255, 0.45)', deck: '#b08a55' } },
    // Automne : étoiles selon les pertes (3 sans perte, 2 jusqu’à lossStars[1], 1 au-delà) ; le temps
    // sert de record.
    autumn: { name: 'Automne', objective: 'Protégez le troupeau 2 minutes, puis rentrez-le', flowerCount: 4,
      lossStars: [0, 2], stars: [Infinity, Infinity], bestTimeKey: 'berger-des-saisons.meilleur-temps.automne',
      nextHint: 'L’hiver arrive à l’étape 8.',
      palette: { field: '#e6d3a8', stripes: 'rgba(160, 110, 60, 0.16)', border: '#a5824f', text: '#7a5530',
        fallen: ['#c4551d', '#d9822b', '#e3b23c', '#9c4a1a'] } }
  },
  // Automne : protéger le troupeau protectSeconds (porte de l’enclos fermée par une barrière de Post),
  // puis le rentrer. Feuilles qui tombent : la même classe Petal, avec ce style (Leaf extends Petal).
  autumn: { protectSeconds: 120, gate: { postRadius: 8, spacing: 12 },
    leaves: { ambientPetals: 24, maxPetals: 32, burstPetals: 0, burstSeconds: 1, petalFall: 0.015,
      petalMaxSpeed: 1.4, petalMaxForce: 0.05, petalColors: ['#d9822b', '#c4551d', '#e3b23c', '#9c4a1a'] } },
  // Loups : une seule classe Wolf, les rôles uniquement ici. Hors chasse, wander (dossier 4) ; chasse du
  // mouton isolé avec pursuePerfect (dossier 2). fearRadius : rayon de peur des moutons pour un loup
  // (× personnalité). Rôles : dogFearRadius (fuit le chien plus près), minIsolation (distance minimale
  // de la proie à son plus proche voisin), dogFarFromTarget (le chien doit être au moins à cette distance
  // de la proie), barkFleeSeconds (fuite après un aboiement). defeatShare : défaite si les pertes
  // atteignent cette part du troupeau de départ.
  // Réglage B (équilibrage mesuré, validé par le propriétaire) : avec un chien scripté 0 à 3 pertes,
  // sans chien beaucoup de pertes ou une défaite.
  wolves: { maxSpeed: 2.2, maxForce: 0.18, radius: 12, avoidRadius: 16, fearRadius: 220,
    detectRadius: 300, captureDistance: 18, respawnSeconds: 30, entryTimes: [5, 20, 35],
    weights: { wander: 1, hunt: 2, flee: 3, avoid: 3, boundaries: 3, leave: 2 }, defeatShare: 0.35,
    roles: {
      dominant: { dogFearRadius: 80, minIsolation: 70, dogFarFromTarget: 0, barkFleeSeconds: 2, color: '#5b5f66' },
      opportuniste: { dogFearRadius: 140, minIsolation: 80, dogFarFromTarget: 250, barkFleeSeconds: 3, color: '#7d7468' },
      prudent: { dogFearRadius: 200, minIsolation: 140, dogFarFromTarget: 300, barkFleeSeconds: 4, color: '#9aa0a6' }
    } },
  // Été (transhumance). Le bélier suit le sentier (follow de 5-3) ; pathRadius étroit pour que follow
  // vise presque toujours le point 25 px plus loin (dans le couloir, follow ne pousse pas). Les points
  // après le dernier sur le pré font passer le segment de retour du chemin fermé hors de la zone de jeu.
  summer: {
    // Le sentier s’arrête au 7e point (930, 360), 120 px avant la porte (x = 1050) : le bélier y attend
    // (arrive), et c’est au chien de le faire entrer.
    path: [[150, 360], [330, 300], [500, 360], [560, 360], [720, 360], [880, 420], [930, 360], [1500, 360], [1500, 950], [-250, 950], [-250, 360]],
    pathRadius: 6, followWeight: 2, pathEnd: 6, waitRadius: 30, waitWeight: 1,
    river: { x: 600, w: 80 }, // Bande d’eau verticale.
    waterSpeed: 0.5, current: 0.06, // Dans l’eau : vitesse max × 0,5 et courant vers l’aval (MODIF).
    // Roseaux (Reed, solides) le long des deux rives, sauf au pont et au gué, en aval (bas du pré).
    reeds: { radius: 7, spacing: 10, color: '#5f8a3a' }, ford: { y1: 590, y2: 720 },
    // Pont et garde-corps. halfWidth 22 : le centre d’un mouton (rayon 9, garde-corps de rayon 6) ne
    // s’écarte de l’axe que de ±7 px ; deux moutons tenus à d = 22 px par arrive sont donc décalés d’au
    // moins 17 px le long du pont (file serrée). Le bélier (rayon 12) garde ±4 px pour passer.
    bridge: { x1: 580, x2: 700, y: 360, halfWidth: 22, railRadius: 6, railSpacing: 10 },
    bridgeSpacing: 22, // Écart d dans la file indienne : cible = d px derrière le précédent, dans l’axe du pont.
    hives: [[300, 140], [880, 600]], bees: 6, beeRange: 90, beeMaxSpeed: 2.4, beeMaxForce: 0.15,
    beeFearRadius: 60, // Rayon de peur des moutons pour une abeille (× personnalité).
    spawn: { x: [120, 360], y: [220, 540], ram: [150, 360] }, dogStart: [60, 620]
  },
  // Pétales du printemps : pluie continue (ambientPetals) et gerbes, au plus maxPetals en tout.
  // petalFall : descente constante par image (MODIF, absente du cours).
  spring: { ambientPetals: 30, maxPetals: 40, burstPetals: 8, burstSeconds: 1.5,
    petalFall: 0.012, petalMaxSpeed: 1.2, petalMaxForce: 0.05,
    petalColors: ['#f7b8cb', '#fbd3df', '#ffffff', '#f3a5bd'] },
  // Clés des combinaisons enregistrées : changées à l’étape 3, car une combinaison sans « avoid »
  // désactiverait l’évitement au chargement (load désactive les comportements absents).
  saveKeys: { dog: 'chien-etape-3', flock: 'troupeau-etape-3' },
  boundariesDistance: 25,
  // Calques de la vision IA (cases du panneau) : tous visibles sauf l’évitement (repères d’avoidCorrige).
  debugLayers: { avoid: false, forces: true, fear: true, personalities: true, leader: true, enclosure: true, wolves: true },
  debug: { scale: 80, colors: { // scale : longueur des vecteurs de force en vision IA (curseur).
    separation: '#448bdd', align: '#448bdd', cohesion: '#448bdd',
    boundaries: '#e88732', flock: '#448bdd', arrive: '#397e48', flee: '#d84940',
    followLeader: '#397e48', followMother: '#397e48', place: '#397e48', evadeFront: '#c2410c',
    wander: '#9362bc', graze: '#d4a017', separate: '#448bdd', bridge: '#397e48', current: '#2f6fb0', follow: '#9362bc',
    avoid: '#e88732'
  } },
  palette: { field: '#dce8bd', ink: '#253b31', vehicle: '#f4bc55' },
  storagePrefix: 'berger-des-saisons.behaviors.'
};

// Mode test (« ?test » dans l’adresse) : records et réglages enregistrés sous des clés à part,
// pour qu’un test automatique n’écrive jamais dans les vrais records du joueur.
if (typeof location !== 'undefined' && new URLSearchParams(location.search).has('test')) {
  CONFIG.storagePrefix = 'berger-des-saisons.test.behaviors.';
  for (const season of Object.values(CONFIG.seasons)) season.bestTimeKey += '.test';
}
