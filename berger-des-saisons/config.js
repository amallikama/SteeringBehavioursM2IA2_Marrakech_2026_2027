// Paramètres du chien, du troupeau et de l’enclos : les réglages du panneau modifient cet objet en direct.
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
  // Bélier : il erre (wander) un peu moins vite que le troupeau pour que les suiveurs le rattrapent.
  ram: { radius: 12, maxSpeed: 1.3, maxForce: 0.15 },
  // Agneaux : un peu plus rapides que leur mère pour la rattraper ; d = distance gardée derrière elle
  // (valeur 20 de prof-buffa/3-Arrival_correction/snake.js). Rayon de freinage court : derrière une
  // mère qui marche à 1,8, arrive se stabilise où map(dist, d, R, 0, 2,2) = 1,8, soit d + 0,82 (R − d).
  lamb: { count: 4, minCount: 0, maxCount: 10, radius: 6, maxSpeed: 2.2, maxForce: 0.25,
    distance: 20, slowRadius: 30 },
  // Poids partagés par tout le troupeau ; un animal n’utilise que les comportements qu’il possède.
  flockWeights: { separation: 1.6, align: 1, cohesion: 0.7, flee: 3.5, boundaries: 3,
    followLeader: 1.2, evadeFront: 2, wander: 1, followMother: 2, place: 1 },
  // Enclos à droite du pré, porte sur le côté gauche ; places espacées en grille. Son fond
  // touche la bordure du pré (1050 + 202 = 1252) : aucun couloir où coincer un animal derrière.
  enclosure: { x: 1050, y: 190, w: 202, h: 340, gateWidth: 100, spacing: 22 },
  bestTimeKey: 'berger-des-saisons.meilleur-temps.etape-2',
  boundariesDistance: 25,
  debug: { scale: 80, colors: { // scale : longueur des vecteurs de force en vision IA (curseur).
    separation: '#448bdd', align: '#448bdd', cohesion: '#448bdd',
    boundaries: '#e88732', flock: '#448bdd', arrive: '#397e48', flee: '#d84940',
    followLeader: '#397e48', followMother: '#397e48', place: '#397e48', evadeFront: '#c2410c',
    wander: '#9362bc',
    avoid: '#e88732', follow: '#9362bc'
  } },
  palette: { field: '#dce8bd', ink: '#253b31', vehicle: '#f4bc55' },
  storagePrefix: 'berger-des-saisons.behaviors.'
};
