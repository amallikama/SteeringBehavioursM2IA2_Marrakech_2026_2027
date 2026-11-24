// Paramètres du chantier avions, modifiés directement par les contrôles.
const CONFIG = {
  lockDuration: 1000,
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
  wanderTurnRate: 2, // Variation maximale de l’angle, en radians par seconde.
  wanderNoiseSpeed: 0.6,
  planeRadius: 32,
  debug: false,
  perfectPursuit: true
};
