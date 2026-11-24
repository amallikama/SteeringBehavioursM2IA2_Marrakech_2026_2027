// Paramètres du chantier Arrival. Les curseurs du panneau écrivent directement
// dans cet objet et les véhicules le relisent à chaque image (appliquerConfig).
const CONFIG = {
  // Scénario affiché (menu déroulant) : 0 = départ du cours, 1 à 6 = tâches.
  scenario: 7,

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

  // Serpent (tâche 2).
  facteurAnneaux: 2.5, // Vitesse et force des anneaux = facteur × celles de la tête.
  tailleTete: 34, // Diamètre de la tête, en px.
  tailleQueue: 8, // Diamètre du dernier anneau.
  couleurTete: [150, 230, 90],
  couleurQueue: [20, 95, 45],
  alphaLiens: 130, // Transparence des liens entre anneaux (0 à 255).

  // Formation (tâche 3).
  formation: "V", // "V", "ligne", "cercle" ou "carre" (menu du panneau).
  nbSuiveurs: 5,
  espacementFormation: 55, // px entre deux places voisines.
  vitesseTransition: 4, // Par seconde : ~98 % du chemin entre deux formations en 1 s.
  facteurSuiveurs: 1.5, // Vitesse et force des suiveurs = facteur × celles du leader.
  couleurLeader: [255, 170, 60],

  // Texte (tâche 4).
  texte: "Arrival",
  densiteTexte: 0.06, // sampleFactor de textToPoints : plus grand = plus de points.
  maxPointsTexte: 1500, // Au-delà, on garde un point sur k (performances).
  rayonFuite: 100, // px : en dessous, les véhicules fuient la souris.
  poidsArrive: 1,
  poidsFuite: 5, // Comme dans l'exemple de Shiffman : la fuite l'emporte sur l'arrivée.
  rayonVehiculeRond: 5,
  couleurVehiculeRond: [70, 130, 255],

  // Grille de 20 cibles (tâche 5).
  colonnesGrille: 5,
  lignesGrille: 4,
  tailleCibles: 8, // Rayon des cibles en px ; 0 = invisibles.
  varianteLancement: false, // Case « Variante » : lancer les cibles une fois tous arrivés.
  delaiLancement: 2000, // ms (setTimeout) entre l'arrivée de tous et le lancement.
  seuilArriveeDistance: 2, // px : un véhicule est « arrivé » sous cette distance…
  seuilArriveeVitesse: 0.1, // … et sous cette vitesse.
  vitesseLancementMin: 1.5,
  vitesseLancementMax: 4,

  // Animations (tâche 6), actives dans tous les scénarios.
  trainees: false, // Activées automatiquement en entrant dans le scénario 6.
  longueurTrainee: 25, // Points affichés (2 à longueurMaxTrainee).
  longueurMaxTrainee: 60, // Taille du tampon circulaire de chaque véhicule.
  epaisseurTrainee: 2,
  couleurLent: [60, 130, 255], // Bleu quand v ≈ 0…
  couleurRapide: [255, 150, 40], // … orange quand v ≈ maxSpeed.
  pulsation: true,
  dureePulsation: 450, // ms
  amplitudePulsation: 0.45, // Le dessin grossit au plus de 45 %.
  seuilPulsationDistance: 3, // px de la cible…
  seuilPulsationVitesse: 0.3, // … et vitesse sous laquelle le véhicule est « arrivé ».
  psychedelique: false,
  alphaPsychedelique: 12, // Opacité du fond (0 à 255) : petite = longues rémanences.
  periodeDemo: 3000, // ms entre deux tirages de points au scénario 6.

  // Comparaison arrive / seek (tâche 7).
  couleurFantome: [170, 170, 170, 110], // Gris semi-transparent.
  dureeGraphique: 3000, // ms affichées par le graphique de vitesse.
  largeurGraphique: 300,
  hauteurGraphique: 150,

  // Jeu Snake (tâche 8).
  rayonPomme: 11,
  maxPommes: 4, // Pommes apparues au hasard en même temps (les clics peuvent en ajouter).
  maxPommesTotal: 20,
  intervallePommes: 2500, // ms entre deux apparitions au hasard.
  anneauxParPomme: 2,
  longueurMaxSnake: 80, // Au-delà, le serpent repart à longueurDepartSnake anneaux.
  longueurDepartSnake: 12,

  // Texte qui se transforme (tâche 9).
  defilement: true, // Case « Défilement » : un nouveau mot toutes les periodeMots ms.
  mots: ["IA2", "MIAGE", "EMSI", "ARRIVE", "P5.JS"],
  periodeMots: 5000,
  arcEnCiel: false, // Case « Arc-en-ciel » : teinte selon la position x du point.
  rayonExplosion: 160, // px autour du clic.
  dureeExplosion: 900, // ms pendant lesquelles maxSpeed est multipliée.
  facteurExplosion: 3, // maxSpeed × 3 pendant l'explosion.

  // Formes enchaînées (tâche 10).
  forme: "grille", // "grille", "cercle", "coeur", "spirale" ou "enchainer" (menu Forme).
  dureeMaxEnvol: 5000, // ms : en mode enchaîné, forme suivante au plus tard après ce délai.
  toursSpirale: 1.5,

  // Banc de poissons et requin (tâche 11).
  nbPoissons: 60, // Curseur 5 à 150.
  rayonPeur: 110, // px : en dessous, un poisson fuit le requin.
  rayonDetectionRequin: 220, // px : en dessous, le requin chasse le poisson le plus proche.
  vitesseRequin: 2.2, // Vitesse de croisière (RODE), curseur 0,5 à 8.
  // Tâche 13 : en CHASSE, vitesse et force × facteur, de Min (rassasié) à Max (affamé).
  facteurChasseMin: 1.4,
  facteurChasseMax: 2.4,
  horizonMaxPoursuite: 10, // Images : borne de T = distance / vitesse dans pursue (10 comme le cours ; 30 visait trop loin, mesuré).
  horizonEvasion: 15, // Images : prédiction du requin dans evade des poissons.
  faimInitiale: 0.5,
  faimParSeconde: 1 / 25, // La faim passe de 0 à 1 en 25 s.
  faimParRepas: 0.45,
  dureeDigestion: 3000, // ms
  facteurDigestion: 0.45, // Vitesse de wander pendant la digestion.
  comparer: false, // Case « Comparer » : un second requin chasse avec arrive.
  couleurRequinArrive: [175, 150, 200], // Violet gris pour le requin de comparaison.
  forceRequin: 0.08,
  rayonFreinageRequin: 30,
  rayonRequin: 30,
  couleurRequin: [110, 135, 160], // Gris bleuté.
  poidsArrivePoissons: 1, // Curseur 0 à 3.
  poidsFuitePoissons: 4, // Curseur 0 à 10 : poids de evade (flee avant la tâche 13).
  poidsSeparation: 1.5, // Curseur 0 à 5 (tâche 12).
  rayonSeparation: 18, // Plus petit que le rayon de voisinage : on ne repousse que les très proches.
  // Flocking (tâche 12).
  poidsAlignement: 1, // Curseur 0 à 3.
  poidsCohesion: 0.8, // Curseur 0 à 3.
  rayonVoisinage: 60, // Curseur 20 à 200 : rayon de l'alignement et de la cohésion.
  poidsWanderPoissons: 1, // Sans nourriture, le banc nage en wander.
  wanderPoisson: { distance: 50, rayon: 22, variation: 0.25 },
  ondulationQueue: 0.18, // Radians de phase de queue par px parcouru.
  delaiRenaissance: 2500, // ms entre deux arrivées de secours (population sous populationMin).
  vitesseChuteMiette: 0.6,
  forceMiette: 0.02,
  maxMiettes: 60,
  // Écosystème (tâche 14).
  populationMax: 150, // Curseur 10 à 200 : pas de naissance au-delà.
  populationMin: 5, // Sous ce seuil, un poisson de secours arrive par un bord (pas d'extinction).
  frequenceMiettes: 1.5, // Curseur 0 à 5 : miettes tombant toutes seules, par seconde.
  croissanceParMiette: 0.8, // px de rayon gagnés par miette mangée.
  tailleReproduction: 12, // Rayon à partir duquel un poisson pond 2 petits.
  tailleBebe: 4,
  croissanceNaturelle: 0.01, // px par image : un bébé rejoint sa taille adulte en ~5 s.
  periodeGraphique: 100, // ms entre deux mesures du graphique.
  dureeGraphiqueEcosysteme: 30000, // ms affichées.
  deuxRequins: false, // Case « 2 requins ».
  // Décor (tâche 15).
  nbRochers: 3,
  nbAlgues: 4,
  poidsEvitement: 3, // Poids de avoid(rochers).
  vueEvitementPoisson: 40, // px : distanceVue de avoid à pleine vitesse.
  vueEvitementRequin: 110,
  poidsBords: 3, // Poids de boundaries (containment).
  margeAquarium: 50, // px : distance d de boundaries.
  hauteurSable: 20, // Le bas de l'aquarium s'arrête au-dessus du sable.
  // Mode jeu (tâche 16).
  jouer: false, // Case « Jouer ».
  vies: 3,
  rayonJoueur: 10,
  vitesseJoueur: 5,
  forceJoueur: 0.4,
  couleurJoueur: [255, 80, 200],
  dureeInvulnerabilite: 2000, // ms après la perte d'une vie.
  pointsParMiette: 10, // Score = 10 × miettes mangées + secondes survécues.
  cleRecord: "arrival.banc.record", // Clé du meilleur score dans localStorage.
  bullesParSeconde: 5,
  maxBulles: 200,

  // Couleurs du debug.
  couleurVitesse: [255, 70, 70],
  echelleVecteurVitesse: 10, // Le vecteur vitesse est dessiné ×10 pour être lisible.
};
