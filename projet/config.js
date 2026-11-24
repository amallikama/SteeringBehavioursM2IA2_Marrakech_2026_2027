// Paramètres regroupés de la simulation.
// Chaque curseur portant data-config="groupe.cle" lit sa valeur initiale ici,
// puis y écrit à chaque changement. Les agents relisent CONFIG à chaque image,
// donc un réglage s'applique aux agents présents comme aux agents créés ensuite.
// Unités : px, px/image, px/image², images pour les prédictions, secondes pour les durées.
const CONFIG = {
  canvas: { width: 1600, height: 900 },

  // Couleurs du debug, choisies pour rester lisibles sur la piste claire.
  debugColors: {
    velocity: "#d62828",
    force: "#e07a00",
    detection: "#1f7fb8",
    behavior: "#2e9e44",
    separation: "#7b4fd0",
  },
  keys: { debug: "d", restart: "r", mute: "m" },

  // Scénario actif, choisi dans le menu déroulant :
  // 1 = les vaisseaux suivent la souris ; 2 = marche aléatoire puis charge sur la
  // cible vue, cibles sans fuite ; 3 = comme 2, et les cibles fuient ;
  // 4 = les skieurs suivent le circuit fermé et évitent les sapins-obstacles ;
  // 5 = course complète : circuit, obstacles, cibles qui fuient et son.
  scenario: 1,

  // Circuit fermé du scénario 4. Les points sont donnés dans un repère de
  // 1 280 × 720 px puis mis à l'échelle du canvas (même rapport 16/9).
  path: {
    reference: { width: 1280, height: 720 },
    points: [
      [170, 285], [600, 262], [1050, 275], [1200, 350], [1195, 520], [1070, 640], [860, 680],
      [700, 550], [540, 560], [440, 680], [220, 680], [85, 590], [85, 440],
    ],
    // Demi-largeur de la piste en px du canvas. Au-delà de 44 px, la bordure
    // sortirait du canvas en bas (y = 850 sur 900) ; le chevauchement entre
    // portions non voisines n'apparaîtrait qu'au-delà de 93 px.
    radius: 36,
    borderWidth: 5,
    trackColor: "#ffffff",
    borderColor: "#8cc4ec",
    checkerSize: 9,
    // Ligne de départ sur le sommet 1, au milieu de la grande ligne droite.
    startIndex: 1,
    // follow : prédiction q = pos + vel × predictionFrames (proportionnelle à la
    // vitesse), point visé lookAhead px après le point projeté. La force complète
    // s'applique dès que q s'écarte de plus de tolerance × rayon du centre.
    predictionFrames: 20,
    lookAhead: 50,
    tolerance: 0.5,
    insideWeight: 0.1,
    // Rayon maximal du curseur : le décor (sapins, fanions) l'utilise pour ne
    // jamais empiéter sur la piste, quelle que soit sa largeur.
    maxRadius: 44,
  },

  ships: {
    count: 15,
    color: "#5dd9ee",
    maxSpeed: 4,
    maxForce: 0.15,
    r: 12,
    detectionRadius: 150,
    separationRadius: 40,
    // Scénario 1 : arrive vers la souris, freinage dans ce rayon.
    brakingRadius: 100,
    // Scénarios 2 et 3 : nouvelle direction aléatoire toutes les directionPeriod secondes.
    directionPeriod: 4,
    // Horizon n de pursue : position visée = posCible + velCible × n.
    predictionFrames: 20,
    // Somme pondérée : arrive (scénario 1), ou pursue / marche aléatoire
    // (scénarios 2 et 3), toujours additionné à separation.
    weights: { arrive: 1, randomWalk: 1, pursue: 1, follow: 2.5, avoid: 2, separation: 1.5 },
    // avoid : ahead = pos + vel × avoidFrames, ahead2 = pos + vel × avoidFrames / 2.
    avoidFrames: 15,
  },

  targets: {
    // Population demandée. Le curseur affiche la population vivante,
    // la touche R recrée cette population demandée.
    count: 5,
    radiusMin: 10,
    radiusMax: 100,
    cruiseSpeedMax: 7,
    cruiseForce: 0.15,
    healthMin: 5,
    healthMax: 10,
    detectionRadius: 100,
    escapeDistance: 300,
    fleeSpeed: 12,
    fleeForce: 0.8,
    // Horizon n d'evade : position fuie = posVaisseau + velVaisseau × n.
    predictionFrames: 10,
    wanderRadius: 50,
    wanderDistance: 100,
    wanderVariation: 0.25,
    fleeDuration: 2,
    recoveryDuration: 1,
    invulnerabilityDuration: 0.5,
    blinkPeriod: 0.1,
    weights: { evade: 1, wander: 1 },
    // Couleur de la barre d'endurance pour chaque état de l'automate.
    barColors: {
      NORMAL: "#2fe0b4",
      FUITE: "#5dd9ee",
      EPUISEE: "#ff4545",
      RECUPERATION: "#f8be65",
    },
  },

  // Joueur du scénario 5 : arrive vers la souris. Sa couleur magenta n'apparaît
  // pas dans la palette des skieurs IA.
  player: {
    color: "#ff00d4",
    maxSpeed: 4.5,
    maxForce: 0.3,
    r: 12,
    brakingRadius: 60,
    // Place sur la grille de départ (0 = première place).
    gridSlot: 4,
  },

  // Course du scénario 5.
  race: {
    laps: 3,
    // Compte à rebours en secondes (3, 2, 1), puis « GO » affiché goDuration s.
    countdown: 3,
    goDuration: 0.8,
    // Hors de la piste (neige profonde), maxSpeed est multipliée par ce facteur.
    offTrackFactor: 0.5,
    // Score : points de place (dernier = 100, chaque place gagnée + 100) et bonus
    // de temps de 10 points par seconde d'avance sur le temps de référence.
    parLapTime: 16,
    timeBonusPerSecond: 10,
    storageKey: "courseSki.meilleurTemps",
  },

  // Sapins-obstacles posés sur la piste (scénarios 4 et 5). Positions initiales au
  // milieu de segments droits, loin des virages et de la grille de départ :
  // segment, fraction t du segment, décalage latéral en part du rayon (le passage
  // reste libre de l'autre côté).
  obstacles: {
    r: 14,
    initial: [
      { segment: 1, t: 0.55, offset: 0.55 },
      { segment: 5, t: 0.5, offset: -0.55 },
      { segment: 9, t: 0.5, offset: 0.55 },
    ],
    maxCount: 30,
  },

  // Décor des circuits : ciel, montagnes, sapins et fanions.
  scenery: {
    horizon: 235,
    skyTop: "#7fb2e5",
    skyBottom: "#dcebf8",
    treeAttempts: 900,
    treeCount: 90,
    treeSizeMin: 22,
    treeSizeMax: 46,
    // Marge entre le bord extérieur de la piste (rayon maximal + bordure) et un sapin.
    treeMargin: 8,
    flagSpacing: 110,
    flagColors: ["#d62828", "#1f5fa8"],
  },

  particles: {
    count: 40,
    speedMin: 1.5,
    speedMax: 8,
    rMin: 2,
    rMax: 5,
    lifetime: 0.9,
    // Coefficient k du frottement F = −k × vel, appliqué à chaque image.
    drag: 0.05,
  },

  glow: { radius: 150, opacity: 45, colorSpeed: 30 },

  // Thème hiver. effects active la neige, les traces et les gerbes (case du panneau).
  winter: {
    effects: true,
    // Dégradé de la piste, du haut vers le bas, et lignes de damage.
    pisteTop: "#d4e6f6",
    pisteBottom: "#f7fbff",
    groomingAlpha: 0.05,
  },

  snow: {
    count: 150,
    // Poids de wander, qui joue le rôle du vent. 0 : chute verticale.
    wind: 1,
    // La profondeur d ∈ [0, 1] interpole taille, vitesse, gravité et opacité :
    // les petits flocons (lointains) sont plus lents et plus transparents.
    rMin: 1,
    rMax: 4.5,
    speedMin: 0.5,
    speedMax: 2.6,
    gravityMin: 0.01,
    gravityMax: 0.04,
    alphaMin: 0.35,
    alphaMax: 0.95,
    windForce: 0.03,
    wanderRadius: 30,
    wanderDistance: 60,
    wanderVariation: 0.3,
    // flee depuis la souris dans ce rayon, avec ce poids.
    mouseRadius: 90,
    mouseWeight: 8,
  },

  skier: {
    // Sprite vu de dessus, orienté vers la droite. Absent : forme géométrique.
    sprite: "assets/images/skier.svg",
    // Une couleur de veste par skieur, attribuée dans l'ordre de création.
    // Les teintes du sprite remplacées : veste, bras, contour de la veste.
    spriteColors: { jacket: "#d62839", arms: "#b81f30", outline: "#8c1522" },
    palette: [
      "#d62839", "#1f77d0", "#2a9d4b", "#f2a81d", "#8e44ad", "#e4572e", "#17a2b8", "#9e9d24",
      "#6d8b1e", "#ff7f50", "#3f51b5", "#00897b", "#b8860b", "#5d4037", "#455a64",
    ],
    // Taille du sprite relative au rayon r : longueur des skis et largeur.
    lengthFactor: 4,
    widthFactor: 2,
    // Inclinaison maximale (rad) atteinte quand la force latérale vaut maxForce.
    maxLean: 0.35,
    leanSmoothing: 0.2,
    // Traces : un point toutes les trackInterval s, effacé en trackLifetime s.
    trackInterval: 0.04,
    trackLifetime: 2.5,
    trackSpacing: 0.35,
    trackColor: [95, 125, 165],
    trackAlpha: 0.55,
  },

  spray: {
    // Gerbe quand max(|latérale|, −longitudinale) / maxForce dépasse ce seuil.
    threshold: 0.8,
    minSpeed: 1,
    perFrame: 3,
    maxParticles: 800,
    speedMin: 0.8,
    speedMax: 3,
    rMin: 1.2,
    rMax: 3.5,
    lifetime: 0.6,
    drag: 0.08,
  },

  sound: {
    // Volumes en pourcentage. muted est synchronisé avec la case et la touche M.
    musicVolume: 40,
    effectsVolume: 70,
    muted: false,
    // Polyphonie : copies chargées par effet et plafond de voix simultanées.
    voicesPerEffect: 3,
    maxVoices: 6,
    // Vitesse de lecture tirée au hasard à chaque effet.
    rateMin: 0.9,
    rateMax: 1.1,
    files: {
      music: "assets/sounds/music.wav",
      hit: "assets/sounds/hit.wav",
      death: "assets/sounds/death.wav",
      flee: "assets/sounds/flee.wav",
    },
  },
};
