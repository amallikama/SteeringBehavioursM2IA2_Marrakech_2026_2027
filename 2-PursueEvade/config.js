// Paramètres du chantier avions, modifiés directement par les contrôles.
const CONFIG = {
  bomberSpeed: 1.8,
  bomberForce: 0.04,
  bomberRadius: 60,
  bomberDetection: 320,
  bomberFireInterval: 1.5, // Secondes entre deux largages.
  bomberHatchDuration: 220, // Durée d’ouverture/fermeture, en ms.
  // Missiles (tâche 10) : plus rapides que les avions, peu maniables.
  missileSpeed: 7,
  missileForce: 0.12,
  missileFuel: 3, // Secondes de propulsion guidée.
  missileRadius: 6,
  missileFallDuration: 1.2, // Secondes de chute avant l’explosion, carburant épuisé.
  missileFallSpeed: 3, // Vitesse désirée vers le bas pendant la chute.
  missileFallForce: 0.15,
  // Défense de la cible (tâche 11).
  targetHealth: 3, // Missiles encaissés avant la vrille.
  missileEvadeWeight: 1.5,
  flareTriggerDistance: 150, // Un missile plus proche déclenche les leurres.
  flareCount: 3,
  flareReload: 5, // Secondes entre deux salves.
  flareLife: 2.5, // Secondes de combustion.
  flareRadius: 5,
  flareFallSpeed: 2.5,
  flareForce: 0.06,
  missileDecoyDetection: 220, // Rayon où un missile repère un leurre.
  crashDuration: 2.5, // Secondes de vrille avant l’écrasement.
  spinRate: 7, // Radians par seconde pendant la vrille.
  smokeInterval: 35, // ms entre deux bouffées de fumée.
  smokeLife: 1100,
  smokeLimit: 600,
  cloudCount: 7,
  trailLife: 1500,
  trailInterval: 55,
  trailLimit: 500,
  comparison: false,
  comparisonTimeout: 20000,
  particleLife: 900,
  // Explosions en couches (tâche 12). La taille t multiplie le nombre de
  // particules, le rayon de l'onde de choc et la secousse.
  explosionSizes: { missile: 0.6, dud: 0.5, interception: 1, crash: 1.6 },
  fireballCount: 18,
  smokeBurstCount: 10,
  debrisCount: 10,
  flashLife: 160,
  fireballLife: 700,
  debrisLife: 1300,
  shockwaveLife: 450,
  shockwaveRadius: 90, // px pour une taille 1.
  shakePerSize: 6, // Amplitude en px pour une taille 1.
  shakeBase: 160, // Durée en ms : shakeBase + 140 × taille.
  night: false,
  // Mode survie (tâche 14) : le joueur pilote la cible.
  playerSpeed: 5.5,
  playerForce: 0.5,
  playerArriveRadius: 90,
  survivalBomberInterval: 20, // Secondes entre deux nouveaux bombardiers.
  survivalMaxBombers: 6,
  survivalPointsPerSecond: 10,
  survivalPointsPerDodge: 50,
  survivalStorageKey: "avions.meilleurScoreSurvie",
  // Escadrille (tâche 13) : un leader et ses ailiers en V.
  squadron: false,
  squadronSize: 4, // Leader compris, de 3 à 5.
  squadronCruiseSpeed: 3.5, // Vitesse du leader en formation : les ailiers le rattrapent.
  formationSpacing: 55, // Écart entre deux rangs du V, en px.
  arriveRadius: 120, // Rayon de freinage d’arrive.
  formationArriveRadius: 60, // Rayon de freinage des ailiers vers leur point du V.
  formationWeight: 1.5,
  separationRadius: 60,
  separationWeight: 1.2,
  // Escorte alliée (tâche 13, optionnelle) autour de la première cible.
  escort: false,
  escortCount: 2,
  escortSpeed: 8,
  escortForce: 0.35,
  escortDetection: 260, // Rayon de surveillance des missiles autour de la cible protégée.
  starCount: 140,
  respawnGrace: 700,
  lockDuration: 1000,
  evadeWeight: 1,
  escapeSpeedBoost: 1.8,
  escapeForceBoost: 2,
  escapeReleaseRatio: 1.6,
  targetSpeed: 3,
  attackerSpeed: 10,
  attackerForce: 0.25,
  targetForce: 1,
  targetDetection: 100,
  attackerDetection: 250,
  targetCount: 1,
  predictionFrames: 20,
  pursuitWeight: 1,
  wanderWeight: 1,
  wanderDistance: 80,
  wanderRadius: 40,
  wanderTurnRate: 0.6, // Variation maximale de l’angle, en radians par seconde.
  wanderNoiseSpeed: 0.6,
  planeRadius: 32,
  debug: false,
  perfectPursuit: true
};
