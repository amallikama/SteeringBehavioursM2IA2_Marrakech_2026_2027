// Paramètres du chantier Arrival. Les curseurs du panneau écrivent directement
// dans cet objet et les véhicules le relisent à chaque image (appliquerConfig).
const CONFIG = {
  // Scénario affiché (menu déroulant) : 0 = départ du cours, 1 à 6 = tâches.
  scenario: 1,

  // Réglages communs (tâche 0).
  nbVehicules: 20, // 1 à 200 : véhicules du scénario 0, anneaux du serpent, véhicules de la démo 6.
  maxSpeed: 4, // 0 à 20, en pixels par image.
  maxForce: 0.2, // 0 à 10, en pixels par image².
  rayonZoneDeFreinage: 100, // 20 à 300 px : en dessous, arrive ralentit.
  distanceSerpent: 30, // 0 à 150 px : paramètre d de arrive(target, d).
  // Garde de arrive (écart signalé) : la zone de freinage s'étend au moins
  // margeFreinage pixels au-delà de d, sinon map(distance, d, rayon, …)
  // divise par zéro (d = rayon) ou inverse le freinage (d > rayon).
  margeFreinage: 20,

  // Couleurs du debug.
  couleurVitesse: [255, 70, 70],
  echelleVecteurVitesse: 10, // Le vecteur vitesse est dessiné ×10 pour être lisible.
};
