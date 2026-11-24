// Paramètres du socle : les réglages du panneau modifient cet objet en direct.
const CONFIG = {
  width: 1280,
  height: 720,
  vehicle: { maxSpeed: 4, maxForce: 0.2, slowRadius: 100 },
  weights: { arrive: 0.2, avoid: 3, separate: 0.2, boundaries: 3 },
  boundariesDistance: 25,
  debug: { scale: 240, colors: {
    flock: '#448bdd', arrive: '#397e48', flee: '#d84940',
    avoid: '#e88732', follow: '#9362bc'
  } },
  palette: { field: '#dce8bd', ink: '#253b31', vehicle: '#f4bc55' },
  storagePrefix: 'berger-des-saisons.behaviors.'
};
