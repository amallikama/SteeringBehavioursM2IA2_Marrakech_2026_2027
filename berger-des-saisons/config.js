// Paramètres du chien, du troupeau, de l’enclos et des obstacles : les réglages du panneau modifient cet objet en direct.
const CONFIG = {
  // Coordonnées des obstacles mesurées sur le fond illustré (1672 × 941), sans nouveaux steering behaviors.
  illustrated: {
    field: {x0:0,y0:320,x1:2560,y1:1440},
    banks: [
      [[0,678],[90,645],[170,650],[300,690],[410,710],[530,721],[660,710],[790,672],[820,709],[800,770]],
      [[0,810],[120,760],[270,778],[410,814],[580,825],[735,812],[800,770]],
      [[1035,688],[1120,700],[1240,688],[1350,620],[1450,555],[1495,450],[1540,350],[1590,245],[1672,180]],
      [[1035,688],[970,713],[910,750],[875,805],[1080,817],[1270,775],[1430,685],[1535,570],[1590,430],[1640,315],[1672,280]],
      // Lisière : trois trouées pour la future entrée des loups, pas de ligne invisible dans le pré.
      [[0,240],[100,240]], [[220,210],[340,224],[450,210],[560,235],[690,230],[785,205]],
      [[920,185],[1020,230],[1150,225],[1280,210]], [[1460,200],[1580,205]]
    ],
    circles: [
      [675,545,69],[850,582,66],[820,430,53],[960,424,53],[1030,327,52],
      [1129,353,57],[1268,387,44],[1405,328,49],[1380,465,50],[1203,558,76],
      [61,494,52],[140,584,44],[315,607,42],[448,551,34],[533,619,36],
      [570,447,38],[742,359,37],[1184,254,42],[1495,407,40],
      [243,824,45],[762,907,48],[1380,853,50],[166,172,29],[310,213,36],[494,269,34]
    ]
  },
  // Monde simulé (objectif B) : taille du pré en px, indépendante de l’écran (le canvas occupe toute
  // la fenêtre et la caméra en montre une partie).
  world: { width: 2560, height: 1440 },
  // Caméra : zoom de départ (1 px du monde = 1 px d’écran), zoom maximal, pas de la molette (facteur
  // par cran), zone morte (part de l’écran, centrée, où le chien peut aller sans que la caméra bouge)
  // et douceur du suivi (part de l’écart rattrapée à chaque image de 1/60 s).
  camera: { zoom: 1, maxZoom: 2.5, wheelStep: 1.1, deadZone: 0.35, follow: 0.12, letterbox: '#2b2a22' },
  // Vallée (objectif B, d’après assets/reference/vallee/, schéma validé le 30 novembre) : la même
  // géographie pour les quatre saisons. Coordonnées en px du monde.
  //   field : partie praticable (troupeau et chien) ; au-dessus de y0, montagnes et forêt (décor, d’où
  //     sortent les loups par les trouées forestGaps) ; à droite de x1, la rivière de l’est et sa rive
  //     (décor, hors d’atteinte).
  //   river : bras ouest de la rivière, bande horizontale de y à y + h, de x = 0 à field.x1, coulant vers
  //     l’ouest (flow) ; eastRiver : la rivière de l’est (décor). Ses deux berges sont des cercles solides
  //     (rochers des berges, bankRadius espacés de bankSpacing), sauf au pont et au gué.
  //   bridge : pont de pierre au-dessus du bras ouest, centre x, tablier de 2 × halfWidth px (au moins
  //     64 px, décision du propriétaire), garde-corps Post ; on le traverse vers le nord (dir).
  //   ford : gué (berges ouvertes) entre x1 et x2.
  //   houses : maisons du village [x, y, r] (cercles solides), church : église [x, y, r].
  //   rocks : rochers solides [x, y, r] dans les coins rentrants du pré (90°), où un animal poussé
  //     restait coincé (même raison que les buissons des coins de l’ancienne carte).
  //   trees : arbres des pâturages [x, y, r] (Tree, solides).
  //   path : chemin de terre (décor) du bas à gauche au pré de l’enclos, par le pont et le village.
  valley: {
    field: { x0: 0, y0: 300, x1: 2180, y1: 1440 },
    mountains: 210, forestTop: 150, forestGaps: [640, 1380, 1960], gapWidth: 150,
    river: { y: 1080, h: 80, flow: [-1, 0] }, eastRiver: { x: 2180, w: 90 },
    bankRadius: 22, bankSpacing: 14,
    bridge: { x: 1300, halfWidth: 40, railRadius: 6, railSpacing: 10, dir: [0, -1] },
    ford: { x1: 520, x2: 640 },
    houses: [[1000, 690, 46], [1130, 740, 50], [1560, 700, 50], [1700, 790, 46], [1800, 680, 42],
      [1040, 960, 48], [1580, 950, 50], [1730, 1000, 44], [1460, 830, 40], [880, 880, 40]],
    church: [1300, 640, 58],
    // Centre du rocher décalé hors du pré (de 20 à 30 px sur chaque axe) : il coupe chaque côté du coin
    // sous un angle obtus (de 110° à 135°) ; centré sur le coin, il laissait deux angles droits, et
    // décalé vers le pré, deux angles aigus où un animal se coince (mesuré : poche sous la bergerie).
    rocks: [[2200, 280, 55], [-20, 1100, 60], [2200, 1100, 60], [-20, 1140, 60], [2200, 1140, 60],
      [-20, 1460, 60], [2200, 1460, 60]],
    // Murets en biais (pierre sèche) [x1, y1, x2, y2] : cercles solides de wallRadius tous les
    // wallSpacing px. Ils ferment à 45° les deux coins rentrants de l’enclos (au-dessus de la porte, contre
    // le haut du pré ; sous l’enclos, contre le bord gauche) : deux angles de 135° au lieu d’un angle
    // droit, et la zone derrière le muret est fermée. Mesuré (8 graines) : bélier et moutons coincés dans
    // ces deux coins au printemps, en automne et en hiver, même avec un rocher.
    walls: [[268, 396, 366, 300], [150, 650, 0, 800]], wallRadius: 12, wallSpacing: 9,
    trees: [[720, 400, 30], [1050, 430, 28], [1780, 420, 30], [2030, 760, 28], [560, 900, 30], [1960, 940, 26],
      [300, 980, 28], [980, 1360, 26], [1760, 1380, 28], [2060, 520, 26]],
    path: [[60, 1420], [420, 1330], [820, 1270], [1300, 1240], [1300, 1120], [1300, 1000], [1250, 880],
      [1000, 830], [760, 760], [560, 650], [380, 470]],
    pathWidth: 46,
    // Bergerie dans le coin rentrant sous l’enclos, centre dans l’enclos et hors du pré (même règle que
    // les rochers) : à (40, 700), elle laissait sous la clôture une poche à angle aigu (mesuré, 6 graines).
    fold: [-20, 610, 70],
    // Pâturages [x, y, w, h] (herbe plus claire, rayures de fauche) et, en hiver, le grand pâturage resté
    // vert, clôturé en arc [cx, cy, rx, ry] (décor).
    pastures: [[260, 300, 700, 470], [960, 300, 1220, 270], [0, 700, 830, 360], [1860, 560, 320, 500], [0, 1180, 2180, 260]],
    arcPasture: [620, 520, 400, 260],
    // Couleurs d’après les quatre images de la vallée : celles du printemps sont complètes, les autres
    // saisons n’en changent qu’une partie (herbe dorée et jardins rouges en été ; arbres roux et feuilles
    // sur le chemin en automne ; neige, glace, toits enneigés et pâturage vert en hiver).
    palettes: {
      spring: { grass: '#9fcb74', grassLight: '#b7da8a', grassDark: '#86b862', pasture: '#acd37f',
        stripes: 'rgba(255, 255, 255, 0.10)', mountain: '#9aa4b0', mountainDark: '#78838f', snow: '#f4f7fb',
        forest: '#2f5a37', forestLight: '#3f7346', forestFloor: '#4c6b3f', firSnow: null,
        water: '#4cb3c4', waterLines: 'rgba(255, 255, 255, 0.7)', ford: '#7fcbd3',
        bankWall: '#a8a092', bankWallDark: '#857d70', reeds: '#5f8a3a',
        path: '#cdb184', pathLight: '#dcc59c', pathEdge: '#b39466',
        deck: '#b8b1a5', deckLines: 'rgba(110, 100, 90, 0.45)', bridgeShadow: 'rgba(40, 60, 60, 0.35)',
        stone: '#b9b2a6', roof: '#c9a25a', roofEdge: '#8a6a32', roofLines: 'rgba(120, 90, 40, 0.45)', spire: '#6e6a70',
        rock: '#a8a49b', rockDark: '#7d7970', rockSnow: null, fence: '#8a6a3d',
        gardenGround: '#8c6f4c', garden: ['#f2a7c3', '#f6d860', '#c9b3ec', '#ffffff'],
        tufts: ['#f4b6c8', '#ffffff', '#f6d860', '#c9b3ec'], arcPasture: null },
      summer: { grass: '#b4c565', grassLight: '#c9d47b', grassDark: '#9fb257', pasture: '#c2cd70',
        forest: '#2c5534', forestLight: '#3b6b40', garden: ['#d9483b', '#f0a030', '#f6d860', '#ffffff'],
        tufts: ['#f6d860', '#ffffff', '#e8a33c', '#d9483b'] },
      autumn: { grass: '#a9ad62', grassLight: '#bdb874', grassDark: '#8f9550', pasture: '#bcb36a',
        forest: '#34503a', forestLight: '#c4661f', path: '#c4a274', pathLight: '#d3b386',
        garden: ['#d9822b', '#c4551d', '#e3b23c'], tufts: ['#d9822b', '#c4551d', '#e3b23c', '#9c4a1a'] },
      winter: { grass: '#eaf0f6', grassLight: '#f7f9fc', grassDark: '#d6e0ea', pasture: '#e3ebf3',
        stripes: 'rgba(150, 170, 200, 0.12)', mountain: '#c9d2de', mountainDark: '#8f9bb0',
        forest: '#2e4d40', forestLight: '#3a5e4f', forestFloor: '#dfe7ef', firSnow: '#f4f8ff',
        water: '#cfe6f2', waterLines: 'rgba(255, 255, 255, 0.95)', ford: '#e2f0f7', bankWall: '#c7cdd6',
        bankWallDark: '#a6afbc', reeds: '#c3c9b4', path: '#d9d4cc', pathLight: '#e7e3dc', pathEdge: '#c4beb4',
        deck: '#d8d6d2', roof: '#f2f5fa', roofEdge: '#b9c6d6', roofLines: 'rgba(160, 175, 200, 0.5)',
        rock: '#b8bcc4', rockDark: '#8f949e', rockSnow: '#f4f8ff', gardenGround: '#dfe6ee',
        garden: ['#c2453b', '#f4f8ff'], tufts: ['#ffffff', '#f4f8ff'], arcPasture: '#a8c98a' }
    }
  },
  // Enclos supplémentaires (réglage « enclos », 1 à 3) : contre le bord est de la vallée, porte à
  // l’ouest ; chacun ferme ses coins rentrants avec deux rochers. L’enclos principal reste CONFIG.enclosure.
  enclosures: { count: 1, max: 3, extra: [
    { x: 1920, y: 620, w: 260, h: 340, gateSide: 'west', rocks: [[2200, 600, 40], [2200, 980, 40]] },
    { x: 1920, y: 1190, w: 260, h: 250, gateSide: 'west', rocks: [] }] },
  // ADN des moutons (dossier 8, « Steering Evolution ») : 4 gènes comme chez le prof — poids d’attirance
  // vers les fleurs, poids vis-à-vis des plantes toxiques, rayon de perception des fleurs, rayon de
  // perception des plantes toxiques. Rayon des fleurs tiré entre 60 et 100 px (et non 0 à 100) : un
  // mouton doit pouvoir brouter. Santé : − healthDecay par seconde, + flowerNutrition par fleur broutée,
  // + toxicNutrition (négatif) par plante toxique ; sous 0,5 de santé, vitesse max × (0,6 + 0,8 × santé) ;
  // jamais de mort (le jeu compte les animaux sauvés).
  // mutationRate : chance de mutation de chaque gène chez l’agneau (0,01 dans le cours ; 0,1 ici,
  // un troupeau n’a que quelques agneaux). toxicPlants : nombre de plantes par saison.
  dna: { healthDecay: 0.01, flowerNutrition: 0.2, toxicNutrition: -0.3, mutationRate: 0.1,
    // Printemps : 3 plantes (et non 8). Avec 8, les moutons attirés par le poison (gène dna[1] > 0, la
    // moitié du troupeau comme dans le dossier 8) quittaient le troupeau : médiane de 190 s au lieu de
    // 30 à 90 s (mesuré, 8 graines, chien scripté) ; avec 3 : 55 s, 8 victoires sur 8.
    toxicPlants: { spring: 3, summer: 8, autumn: 0, winter: 0 } },
  // Chiens (plusieurs chiens) : nombre (1 à max), noms, mode par défaut des chiens non contrôlés
  // ('rest' au repos, 'follow' suivre mon chien, 'ai' cerveau qui apprend), distance gardée derrière le
  // chien suivi (leader following, dossier 3) et rayon de séparation entre chiens.
  dogs: { count: 1, max: 8, names: ['Snowe', 'Fidèle', 'Sultan', 'Bella', 'Pirate', 'Filou', 'Mirza', 'Tango'],
    defaultMode: 'follow', followDistance: 60, spacing: 70, separateWeight: 1 },
  // Apprentissage des chiens IA (réseau du dossier 9b) : 9 entrées, 12 neurones cachés, 3 sorties ;
  // mutation (MUTATION_RATE du dossier 9b : 0,15 par poids), durée d’une génération, taille du tournoi (Genetic.js : 5),
  // décision toutes les thinkEvery images ; cible à targetMin..targetMax px du centre du troupeau ;
  // aboiement si la sortie dépasse barkThreshold ; le leader va leaderSpeed fois plus vite ; chaque chien
  // s’écarte de fanAngle radians par rang autour de la cible de l’équipe (éventail).
  learning: { inputs: 9, hidden: 12, outputs: 3, mutationRate: 0.15, generationSeconds: 60, tournamentSize: 5,
    thinkEvery: 6, targetMin: 40, targetMax: 300, barkThreshold: 0.75, leaderSpeed: 1.1, fanAngle: 0.35,
    pointsPenned: 10, pointsProgress: 1, pointsLoss: -5, lossRadius: 300, storageKey: 'berger-des-saisons.cerveau-chien' },
  // Mini-carte en bas à droite : largeur en px d’écran (hauteur selon les proportions du monde), marge.
  minimap: { width: 240, margin: 16 },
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
    followPennedLeader: true,
    // Distance d de boundaries (dossier 6) pour le troupeau : 60 px (25 pour le chien et les loups). Les
    // moutons restent plus loin des bords, et le chien peut passer derrière eux ; à 25, un mouton plaqué
    // contre un bord était hors d’atteinte (mesuré en hiver sur la vallée).
    boundariesDistance: 60 },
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
    bridge: 2, current: 1, wind: 1, enter: 2, roam: 0.6, toxic: 1 },
  // Enclos à droite du pré, porte de 120 px sur le côté gauche ; places espacées en grille.
  // La clôture est faite de piquets Obstacle (rayon postRadius, tous les postSpacing px).
  // closeBehind (décision du propriétaire, 29 novembre) : le côté gauche de la clôture est prolongé
  // jusqu’aux bords haut et bas du pré. Tout ce qui est à droite de x = 1050 hors de l’enclos devient
  // inaccessible : plus de zone derrière l’enclos où des animaux restaient plaqués contre la clôture,
  // hors d’atteinte du chien (mesuré en hiver : 1 à 3 animaux dans 11 parties sur 30).
  // Objectif B (vallée) : enclos contre le bord gauche et sous la forêt, porte à l’est (gateSide) ; il
  // touche les deux bords, il n’y a donc plus de zone derrière lui (closeBehind inutile).
  enclosure: { x: 0, y: 300, w: 260, h: 340, gateWidth: 120, spacing: 22, gateSide: 'east',
    postRadius: 8, postSpacing: 12, postColor: '#7a5a33', closeBehind: false,
    // Cercle d’entrée devant la porte (finition) : centre entryOffset px à gauche de la porte, rayon
    // entryRadius. Un animal qui y entre, porte ouverte, rentre seul (arrive vers backOffset px du fond).
    entryRadius: 70, entryOffset: 50, backOffset: 30 },
  // Buissons Obstacle centrés sur les 4 coins du pré : boundaries du cours ne corrige qu’un axe dans un
  // coin. Avec closeBehind, les deux coins de droite sont ceux où la clôture prolongée touche les bords.
  corners: { radius: 45, color: '#4f7a3a' },
  // Obstacles posés au clic droit : rayon random(20, 100) comme le mousePressed du professeur ;
  // interdits à moins de `enclosureMargin` px de l’enclos (porte comprise).
  playerObstacles: { minRadius: 20, maxRadius: 100, color: 'green', enclosureMargin: 40 },
  // Saisons (niveaux). Chaque saison a son objectif, ses fleurs, son record (clé localStorage)
  // Vallée (objectif B) : fleurs × 2,7 (12 → 32, 6 → 16, 4 → 10), comme la surface praticable (2180 × 1140
  // px au lieu de 1280 × 720) ; sinon le troupeau n’en croisait presque plus (5 broutées en 60 s au lieu de 10).
  // et ses seuils d’étoiles en secondes : 3 étoiles sous stars[0], 2 sous stars[1], 1 au-delà.
  seasons: {
    spring: { name: 'Printemps', objective: 'Rentrez tout le troupeau dans l’enclos', flowerCount: 32, next: 'summer',
      stars: [90, 150], bestTimeKey: 'berger-des-saisons.meilleur-temps.printemps',
      palette: { field: '#e1eec4', stripes: 'rgba(150, 180, 110, 0.22)', border: '#8aa16c', text: '#61764f',
        tufts: ['#f4b6c8', '#ffffff', '#f6d860', '#c9b3ec'] },
      // Ombres : décalage (lumière venant du haut à gauche), opacité et couleur.
      shadow: { dx: 2, dy: 4, alpha: 34, color: [45, 55, 32] },
      // Vallée (objectif B) : le troupeau part du pâturage du nord-est, le chien à l’est de lui. Arbres :
      // ceux de la vallée (CONFIG.valley.trees) ; pas de météo.
      spawn: { x: [1500, 2050], y: [360, 620] }, dogStart: [2120, 480],
      scenery: { look: 'spring' } },
    summer: { name: 'Été', objective: 'Franchissez le pont et rentrez tout le troupeau', flowerCount: 16,
      stars: [120, 200], bestTimeKey: 'berger-des-saisons.meilleur-temps.ete', next: 'autumn',
      palette: { field: '#e8e1ae', stripes: 'rgba(170, 150, 90, 0.18)', border: '#a89a62', text: '#7a6a3a',
        trail: 'rgba(196, 168, 112, 0.55)', water: '#7fb3d5', waterLines: 'rgba(255, 255, 255, 0.45)', deck: '#b08a55' },
      shadow: { dx: 4, dy: 6, alpha: 50, color: [60, 55, 25] }, // Soleil d’été : ombres plus longues et marquées.
      scenery: { look: 'summer' } },
    // Automne : étoiles selon les pertes (3 sans perte, 2 jusqu’à lossStars[1], 1 au-delà) ; le temps
    // sert de record.
    autumn: { name: 'Automne', objective: 'Protégez le troupeau 2 minutes, puis rentrez-le', flowerCount: 10,
      lossStars: [0, 2], stars: [Infinity, Infinity], bestTimeKey: 'berger-des-saisons.meilleur-temps.automne', next: 'winter',
      palette: { field: '#e6d3a8', stripes: 'rgba(160, 110, 60, 0.16)', border: '#a5824f', text: '#7a5530',
        fallen: ['#c4551d', '#d9822b', '#e3b23c', '#9c4a1a'] },
      shadow: { dx: 2, dy: 3, alpha: 28, color: [70, 50, 25] }, // Ciel couvert : ombres courtes et pâles.
      // Vallée : le troupeau part du grand pâturage, près de la forêt (d’où sortent les loups).
      spawn: { x: [420, 900], y: [360, 660] }, dogStart: [700, 760],
      // Pluie fine (Raindrop) et brouillard léger (FogBank).
      scenery: { look: 'autumn', weather: 'rain', fog: true } },
    // Hiver : étoiles selon le temps (stars), limitées par les pertes (lossStars, comme en automne).
    winter: { name: 'Hiver', objective: 'Ramenez le troupeau à la bergerie malgré la nuit et le vent', flowerCount: 0,
      stars: [120, 240], lossStars: [0, 2], bestTimeKey: 'berger-des-saisons.meilleur-temps.hiver', enclosureLabel: 'BERGERIE',
      nextHint: 'Dernière saison de l’année.',
      palette: { field: '#e9eef5', stripes: 'rgba(150, 170, 200, 0.16)', border: '#9fb0c6', text: '#5d6e86',
        ice: '#cfe3f2', iceEdge: '#a9c8de', cracks: 'rgba(255, 255, 255, 0.85)', drift: '#fbfdff', driftShadow: 'rgba(120, 145, 185, 0.35)' },
      shadow: { dx: 1, dy: 2, alpha: 22, color: [60, 75, 110] }, // Nuit : ombres très douces, bleutées.
      scenery: { look: 'winter', weather: 'snow' } }
  },
  // L’année du berger (étape 9) : ordre des saisons (touches 1 à 4) et clé du meilleur bilan.
  // Les meilleures étoiles de chaque saison sont sous la clé de son record, « meilleures-etoiles ».
  campaign: { order: ['spring', 'summer', 'autumn', 'winter'], bestKey: 'berger-des-saisons.meilleur-bilan' },
  // Décor animé commun : bergerie au-dessus de l’enclos (Sheepfold, obstacle solide) et sa fumée
  // (SmokePuff : un Petal à descente négative, il monte), balancement des arbres (Tree) en px, styles
  // d’arbres par saison. La bergerie laisse 49 px jusqu’aux piquets de l’enclos : un passage ouvert des
  // deux côtés où le chien (26 px) passe. Tangente à la clôture (première version), elle formait deux
  // coins où des animaux restaient coincés (mesuré avec le chien scripté).
  scenery: {
    fold: { x: 1150, y: 88, r: 45, chimney: [24, -20] },
    treeSway: 3,
    smoke: { maxPuffs: 20, everySeconds: 0.3, burstSeconds: 4, burstPetals: 0, petalFall: -0.012, petalMaxSpeed: 0.7,
      petalMaxForce: 0.02, windCarry: 1, petalColors: ['#d9d6cf', '#cfcac0', '#e6e3dc'] },
    trees: {
      spring: { trunk: '#6b4f33', leaves: '#5e9a45', light: '#86bd5f', blossoms: ['#f7b8cb', '#ffffff'] },
      summer: { trunk: '#6b4f33', leaves: '#3f7a35', light: '#5f9a48' },
      autumn: { trunk: '#6b4f33', leaves: '#c4551d', light: '#e3a03c', blossoms: ['#9c4a1a'] },
      winter: { trunk: '#5a4632', bare: true, snow: '#f4f8ff' }
    }
  },
  // Automne : protéger le troupeau protectSeconds (porte de l’enclos fermée par une barrière de Post),
  // puis le rentrer. Feuilles qui tombent : la même classe Petal, avec ce style (Leaf extends Petal).
  autumn: { protectSeconds: 120, gate: { postRadius: 8, spacing: 12 },
    leaves: { ambientPetals: 24, maxPetals: 32, burstPetals: 0, burstSeconds: 1, petalFall: 0.015,
      petalMaxSpeed: 1.4, petalMaxForce: 0.05, petalColors: ['#d9822b', '#c4551d', '#e3b23c', '#9c4a1a'] },
    // Pluie fine : 120 gouttes (Raindrop extends Petal), chute rapide.
    rain: { count: 120, burstSeconds: 1, petalFall: 0.6, petalMaxSpeed: 9, petalMaxForce: 0.6, petalColors: ['#8fa5bb', '#a9bccd'] },
    // Brouillard léger : nappes (FogBank) très lentes et transparentes.
    fog: { banks: 6, maxSpeed: 0.3, maxForce: 0.01, alpha: 26, size: [260, 420] } },
  // Hiver. Rivière gelée (le bras ouest de la vallée) : force max × iceForce dessus. Congères [cx, cy, rx, ry] :
  // vitesse max × driftSpeed dedans. Vent : force constante (MODIF) d’intensité strength × rafale
  // (0,5 à 1 sur gustSeconds), direction visée changée toutes les minSeconds à maxSeconds, rotation
  // d’au plus turnRate rad/s. Nuit : halo de visionRadius autour du chien, lanternRadius à la porte.
  // Un loup solitaire (rôle wolfRole) entre après wolfEntry secondes. Neige : Snowflake extends Petal.
  // Correction après validation (saison la plus dure) : troupeau dispersé dans tout le pré au départ,
  // en groups petits groupes (centres tirés dans spawn, au moins groupSpacing px entre eux, animaux à
  // groupRadius px au moins de leur centre) ; un mouton ne suit le bélier que s’il le voit (leaderSight
  // px, la nuit) ; tempête à stormSeconds : défaite si le troupeau n’est pas rentré à temps.
  // Équilibrage mesuré (tools/measure-winter.cjs, 30 graines) : 6 groupes, 220 px, vue 160, loup à 10 s
  // donnaient 1 victoire sur 10 au chien scripté ; 4 groupes, 140 px, vue 260, loup à 40 s : 21 sur 30
  // en 10 min, 80 % du troupeau rentré en 105 s (médiane), 1,8 perte en moyenne, aucune sans chien.
  // Avec le cercle d’entrée : 19 victoires sur 30 avant la tempête (360 s), dont 10 en moins de 120 s ;
  // étoiles de l’hiver (CONFIG.seasons.winter.stars) : 3 sous 120 s, 2 sous 240 s.
  winter: {
    // Vallée (objectif B) : la rivière gelée est le bras ouest de CONFIG.valley.river ; congères et départ
    // dans toute la partie praticable.
    iceForce: 0.4, driftSpeed: 0.6,
    drifts: [[700, 560, 85, 48], [1600, 470, 95, 52], [900, 1320, 80, 45], [1950, 860, 70, 40]],
    wind: { strength: 0.05, gustSeconds: 3, minSeconds: 8, maxSeconds: 12, turnRate: 0.6 },
    visionRadius: 220, lanternRadius: 110, darkness: 0.86,
    wolfRole: 'prudent', wolfEntry: 40, sparkles: 18, leaderSight: 340, stormSeconds: 360,
    // Vallée (rééquilibrage du 30 novembre, 8 graines, chien scripté) : groupes au nord de la rivière et loin
    // des bords (y 450 à 950, x 400 à 1600), vue du bélier 340 px : 6/8 victoires, médiane 68 s, 0,25 perte.
    // Avant (toute la vallée, vue 260 px) : 3/8, médiane 114 s, 5 tempêtes.
    spawn: { x: [400, 1600], y: [450, 950] }, groups: 4, groupSpacing: 140, groupRadius: 45, dogStart: [700, 760],
    snow: { count: 150, burstSeconds: 1, petalFall: 0.012, petalMaxSpeed: 1.6, petalMaxForce: 0.06, windCarry: 1.2,
      petalColors: ['#ffffff', '#eef4ff'] }
  },
  // Loups : une seule classe Wolf, les rôles uniquement ici. Hors chasse, wander (dossier 4) ; chasse du
  // mouton isolé avec pursuePerfect (dossier 2). fearRadius : rayon de peur des moutons pour un loup
  // (× personnalité). Rôles : dogFearRadius (fuit le chien plus près), minIsolation (distance minimale
  // de la proie à son plus proche voisin), dogFarFromTarget (le chien doit être au moins à cette distance
  // de la proie), barkFleeSeconds (fuite après un aboiement). defeatShare : défaite si les pertes
  // atteignent cette part du troupeau de départ.
  // Réglage B (équilibrage mesuré, validé par le propriétaire) : avec un chien scripté 0 à 3 pertes,
  // sans chien beaucoup de pertes ou une défaite.
  // Automne trop dur avec le chien scripté de la finition (5,1 pertes en moyenne sur 30 graines) :
  // détection 300 → 180 px et retour 30 → 60 s (décision du propriétaire, 29 novembre ; mesuré :
  // 28 victoires sur 30, 3,3 pertes). Mêmes réglages pour le loup solitaire de l’hiver.
  wolves: { maxSpeed: 2.2, maxForce: 0.18, radius: 12, avoidRadius: 16, fearRadius: 220,
    detectRadius: 180, captureDistance: 18, respawnSeconds: 60, entryTimes: [5, 20, 35], count: 3, // count : loups de l’automne (0 à 6)
    weights: { wander: 1, hunt: 2, flee: 3, avoid: 3, boundaries: 3, leave: 2 }, defeatShare: 0.35,
    roles: {
      dominant: { dogFearRadius: 80, minIsolation: 70, dogFarFromTarget: 0, barkFleeSeconds: 2, color: '#5b5f66' },
      opportuniste: { dogFearRadius: 140, minIsolation: 80, dogFarFromTarget: 250, barkFleeSeconds: 3, color: '#7d7468' },
      prudent: { dogFearRadius: 200, minIsolation: 140, dogFarFromTarget: 300, barkFleeSeconds: 4, color: '#9aa0a6' }
    } },
  // Été (transhumance). Le bélier suit le sentier (follow de 5-3) ; pathRadius étroit pour que follow
  // vise presque toujours le point 25 px plus loin (dans le couloir, follow ne pousse pas). Les points
  // après le dernier sur le pré font passer le segment de retour du chemin fermé hors de la zone de jeu
  // (dans la forêt, puis à gauche du monde).
  // Vallée (objectif B) : le sentier est le chemin de terre de la vallée (CONFIG.valley.path), du
  // pâturage du sud au pré de l’enclos par le pont et le village ; il s’arrête au point pathEnd
  // (380, 470), 120 px devant la porte (x = 260) : le bélier y attend (arrive), et c’est au chien de le
  // faire entrer. Rivière, berges, gué et pont : ceux de la vallée.
  summer: {
    path: [[60, 1420], [420, 1330], [820, 1270], [1300, 1240], [1300, 1120], [1300, 1000], [1250, 880],
      [1000, 830], [760, 760], [560, 650], [380, 470], [380, 150], [-300, 150], [-300, 1420]],
    pathRadius: 6, followWeight: 2, pathEnd: 10, waitRadius: 30, waitWeight: 1,
    waterSpeed: 0.5, current: 0.06, // Dans l’eau : vitesse max × 0,5 et courant vers l’aval (MODIF).
    bridgeSpacing: 22, // Écart d dans la file indienne : cible = d px derrière le précédent, dans l’axe du pont.
    hives: [[1000, 1390], [1800, 1250]], bees: 6, beeRange: 90, beeMaxSpeed: 2.4, beeMaxForce: 0.15,
    beeFearRadius: 60, // Rayon de peur des moutons pour une abeille (× personnalité).
    spawn: { x: [150, 700], y: [1210, 1400], ram: [100, 1400] }, dogStart: [40, 1300]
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
  // « Décor animé » (scenery) : fumée, pluie, neige, brouillard, pétales, feuilles et balancement des arbres.
  debugLayers: { avoid: false, forces: true, fear: true, personalities: true, leader: true, enclosure: true, wolves: true, scenery: true },
  debug: { scale: 80, colors: { // scale : longueur des vecteurs de force en vision IA (curseur).
    separation: '#448bdd', align: '#448bdd', cohesion: '#448bdd',
    boundaries: '#e88732', flock: '#448bdd', arrive: '#397e48', flee: '#d84940',
    followLeader: '#397e48', followMother: '#397e48', place: '#397e48', evadeFront: '#c2410c',
    wander: '#9362bc', graze: '#d4a017', separate: '#448bdd', bridge: '#397e48', current: '#2f6fb0', follow: '#9362bc', enter: '#397e48',
    avoid: '#e88732', wind: '#7aa6c8'
  } },
  palette: { field: '#dce8bd', ink: '#253b31', vehicle: '#f4bc55' },
  // Fond de l’accueil, du bilan et des transitions (Backdrop) : la vallée dessinée en p5.js, sans image
  // (assets/reference/ n’est pas publié). Coordonnées dans un dessin de width × height, mis à l’échelle.
  // Palettes : celle du printemps est complète, les autres saisons n’en changent qu’une partie.
  backdrop: {
    width: 1280, height: 720, seed: 7, fadeSeconds: 0.9,
    river: [[700, 300], [660, 420], [600, 560], [560, 720]],
    pathCurve: [[250, 640], [450, 540], [750, 600], [960, 480]],
    bridge: [594, 560, 110],
    houses: [[880, 452, 46], [945, 470, 52], [1100, 445, 44], [1170, 470, 50], [1225, 440, 40], [960, 530, 44], [1095, 525, 50], [1200, 540, 46]],
    chimneys: [[892, 424], [960, 437], [1112, 421], [1180, 436], [1105, 492]],
    church: [1015, 395],
    trees: [[120, 520, 26], [205, 470, 22], [430, 470, 24], [780, 470, 24], [820, 650, 28], [1250, 640, 26], [60, 660, 30]],
    wall: [80, 520, 560], fence: [100, 500, 690], flock: [310, 625, 16],
    palettes: {
      spring: { sky: ['#bcd7ef', '#eaf2f3'], farRock: '#9aa7b8', nearRock: '#7d8b78', snow: '#f6f8fb',
        hills: ['#a8c98a', '#93bd72'], grass: '#b6d68d', stripes: 'rgba(255, 255, 255, 0.18)', fir: '#3f6b45', firSnow: null,
        trunk: '#6b4f33', water: '#7fb3d5', waterLines: 'rgba(255, 255, 255, 0.7)', frozen: false, bank: '#8aa16c',
        path: '#c8ad7f', stone: '#b9b2a6', stoneDark: '#7f776c', window: '#4d4237', roof: '#c9a25a',
        roofLines: 'rgba(120, 90, 40, 0.5)', churchRoof: '#7f776c', spire: '#6e6a70', bareTrees: false,
        foliage: ['#f2b6c8', '#f8d3de'], blossoms: ['#ffffff', '#f7a8c0'] }, // Cerisiers en fleurs.
      summer: { sky: ['#9cc9ef', '#f3eccd'], hills: ['#c9c27a', '#d6c77a'], grass: '#e3cf86', fir: '#355f3d', // Herbe dorée.
        foliage: ['#4f8a3f', '#6ea552'], blossoms: null },
      autumn: { sky: ['#c9c3b5', '#efe1c8'], hills: ['#b9a66a', '#c49a5a'], grass: '#d6be86', // Arbres orange.
        foliage: ['#d9822b', '#e3b23c'], blossoms: ['#c4551d', '#9c4a1a'], path: '#b89a6a' },
      winter: { sky: ['#8796b4', '#d9e2ef'], farRock: '#8f9bb0', nearRock: '#7b8699', hills: ['#e9eef5', '#f2f5fa'],
        grass: '#f4f7fb', stripes: 'rgba(150, 170, 200, 0.2)', fir: '#3b5a4c', firSnow: '#f4f8ff', water: '#cfe3f2',
        waterLines: 'rgba(255, 255, 255, 0.95)', frozen: true, bank: '#c5d3e2', path: '#d9d4cc', roof: '#f2f5fa', // Neige sur les toits, rivière gelée.
        roofLines: 'rgba(160, 175, 200, 0.6)', churchRoof: '#f2f5fa', bareTrees: true }
    }
  },
  storagePrefix: 'berger-des-saisons.behaviors.'
};

// Mode test (« ?test » dans l’adresse) : records et réglages enregistrés sous des clés à part,
// pour qu’un test automatique n’écrive jamais dans les vrais records du joueur.
if (typeof location !== 'undefined' && new URLSearchParams(location.search).has('test')) {
  CONFIG.storagePrefix = 'berger-des-saisons.test.behaviors.';
  for (const season of Object.values(CONFIG.seasons)) season.bestTimeKey += '.test';
  CONFIG.campaign.bestKey += '.test';
}
