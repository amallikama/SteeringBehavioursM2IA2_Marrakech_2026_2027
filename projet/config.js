// Paramètres regroupés de la simulation.
// Chaque curseur portant data-config="groupe.cle" lit sa valeur initiale ici,
// puis y écrit à chaque changement. Les agents relisent CONFIG à chaque image,
// donc un réglage s'applique aux agents présents comme aux agents créés ensuite.
// Unités : px, px/image, px/image², images pour les prédictions, secondes pour les durées.
const CONFIG = {
  canvas: { width: 1600, height: 900, background: "#182634" },
  keys: { debug: "d", restart: "r", mute: "m" },

  // Scénario actif, choisi dans le menu déroulant :
  // 1 = les vaisseaux suivent la souris ; 2 = marche aléatoire puis charge sur la
  // cible vue, cibles sans fuite ; 3 = comme 2, et les cibles fuient.
  scenario: 1,

  ships: {
    count: 1,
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
    weights: { arrive: 1, randomWalk: 1, pursue: 1, separation: 1.5 },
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
