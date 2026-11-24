// Paramètres du chien et du troupeau : les réglages du panneau modifient cet objet en direct.
const CONFIG = {
  width: 1280,
  height: 720,
  vehicle: { maxSpeed: 4, maxForce: 0.2, slowRadius: 100 },
  // Les poids d’obstacles du cours sont réservés à l’étape 3.
  weights: { arrive: 1, avoid: 3, separate: 0.2, boundaries: 3 },
  dog: { radius: 13, maxSpeed: 4, maxForce: 0.4, sprintMultiplier: 1.8,
    sprintSeconds: 4, recoverySeconds: 6, recoveryThreshold: 0.25 },
  sheep: { count: 30, minCount: 10, maxCount: 60, radius: 9,
    maxSpeed: 1.8, maxForce: 0.2, initialSpeed: 1,
    perceptionRadius: 60, fearRadius: 140 },
  flockWeights: { separation: 1.6, align: 1, cohesion: 0.7, flee: 3.5, boundaries: 3 },
  boundariesDistance: 25,
  debug: { scale: 240, colors: {
    separation: '#448bdd', align: '#448bdd', cohesion: '#448bdd',
    boundaries: '#e88732', flock: '#448bdd', arrive: '#397e48', flee: '#d84940',
    avoid: '#e88732', follow: '#9362bc'
  } },
  palette: { field: '#dce8bd', ink: '#253b31', vehicle: '#f4bc55' },
  storagePrefix: 'berger-des-saisons.behaviors.'
};
