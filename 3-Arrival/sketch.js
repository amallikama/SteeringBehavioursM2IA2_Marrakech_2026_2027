<<<<<<< HEAD
// Chantier Arrival : une démo par tâche, choisie dans le menu « Scénario ».
// Chaque scénario fournit demarrer() (création des entités), etape() (calcul
// des forces de TOUS les véhicules, puis déplacements) et dessiner().
// Les réglages sont dans CONFIG (config.js).

let font;
let target; // La cible, ce sera la position de la souris.
let vehicles = [];
let fantome; // Tâche 7 : véhicule qui fait seek, sans freinage.
let graphiqueVitesse; // Tâche 7.
let snake; // Tâche 2.
let pommes = []; // Tâche 8 : Apple du jeu Snake.
let score = 0;
let prochainePomme = 0;
let formation; // Tâche 3.
let ciblesTexte = []; // Tâche 4 : une cible (p5.Vector) par point du texte.
let indexMot = -1; // Tâche 9 : mot courant de CONFIG.mots (−1 : texte du champ).
let prochainMot = 0;
let ondes = []; // Tâche 9 : Shockwave des explosions.
let aquarium; // Tâches 11 à 16 : banc de poissons (voir aquarium.js).
let ciblesGrille = []; // Tâche 5 : 20 Target.
let etatGrille = "ARRIVEE"; // ARRIVEE → ATTENTE (setTimeout en cours) → LANCEES.
let minuteurLancement = null;
let formeActive = "grille"; // Tâche 10 : forme dessinée par les cibles.
let debutEnvol = 0;
let pointsDemo = []; // Tâche 6 : points aléatoires visés par les véhicules.
let prochainTirage = 0;

// La souris n'est prise en compte que lorsqu'elle survole le canvas :
// sur le panneau, la cible garde sa dernière position.
let sourisSurCanvas = false;
let canvas;
let dernierStatut = "";

// Réglages communs : [libellé, clé de CONFIG, min, max, pas, scénarios concernés].
// null = utile dans tous les scénarios. Hors de ses scénarios, un curseur est grisé.
const REGLAGES_COMMUNS = [
  ["Nombre de véhicules", "nbVehicules", 1, 200, 1, [0, 2, 6]],
  ["Vitesse max", "maxSpeed", 0, 20, 0.01, null],
  ["Force max", "maxForce", 0, 10, 0.01, null],
  ["Rayon de freinage", "rayonZoneDeFreinage", 20, 300, 1, null],
  ["Distance d du serpent", "distanceSerpent", 0, 150, 1, [1, 2]],
];
const controles = []; // { element, scenarios } pour le grisage.

const SCENARIOS = {
  0: {
    titre: "0 · Départ du cours",
    vehicules: () => vehicles,
    aide: "n véhicules font arrive sur la souris (code de départ du professeur).",
    demarrer() {
      vehicles = [];
      creerVehicules(CONFIG.nbVehicules);
    },
    surReglage(cle) {
      if (cle !== "nbVehicules") return;
      ajusterNombre(vehicles, CONFIG.nbVehicules, () => new Vehicle(random(width), random(height)));
    },
    etape() {
      // 1. Toutes les forces, à partir des positions de la même image.
      for (const vehicle of vehicles) {
        vehicle.appliquerConfig();
        vehicle.applyForce(vehicle.arrive(target, 0));
      }
      // 2. Puis tous les déplacements.
      for (const vehicle of vehicles) vehicle.update();
    },
    dessiner() {
      dessinerCibleSouris();
      vehicles.forEach(dessinerVehicule);
    },
  },

  // Tâche 1 : le premier véhicule arrive sur la souris, le second arrive sur
  // le premier, à la distance d (sinon il se superposerait au premier à l'arrêt).
  // Tâche 7 : un fantôme gris fait seek sur la même cible, sans freinage, et
  // un graphique compare en direct sa vitesse à celle du véhicule arrive.
  1: {
    titre: "1 · Deux véhicules et seek",
    vehicules: () => [...vehicles, fantome],
    aide: "Le blanc fait arrive sur la souris ; le bleu fait arrive sur le blanc, à la distance d. Le fantôme gris fait seek sur la souris : sans freinage, il dépasse la cible et oscille (graphique en haut à droite).",
    demarrer() {
      const premier = new Vehicle(width * 0.3, height * 0.6);
      const second = new Vehicle(width * 0.2, height * 0.7);
      second.couleur = color(140, 215, 244);
      vehicles = [premier, second];
      // Le fantôme part du même point que le blanc pour une comparaison équitable.
      fantome = new Vehicle(premier.pos.x, premier.pos.y);
      fantome.couleur = color(CONFIG.couleurFantome);
      graphiqueVitesse = new SpeedGraph([
        { nom: "arrive", couleur: [255, 255, 255] },
        { nom: "seek", couleur: [170, 170, 170] },
      ], CONFIG.dureeGraphique);
    },
    etape() {
      const [premier, second] = vehicles;
      premier.appliquerConfig();
      second.appliquerConfig();
      fantome.appliquerConfig(); // Mêmes vitesse et force max que le blanc.
      // Toutes les forces sont calculées avant tout déplacement.
      premier.applyForce(premier.arrive(target, 0));
      second.applyForce(second.arrive(premier.pos, CONFIG.distanceSerpent));
      fantome.applyForce(fantome.seek(target)); // seek : vitesse désirée toujours maxSpeed.
      premier.update();
      second.update();
      fantome.update();
      graphiqueVitesse.ajouter(millis(), [premier.vel.mag(), fantome.vel.mag()]);
    },
    dessiner() {
      dessinerCibleSouris();
      dessinerVehicule(fantome);
      vehicles.forEach(dessinerVehicule);
      etiquette(fantome, "seek", [190, 190, 190]);
      etiquette(vehicles[0], "arrive", [255, 255, 255]);
      // Graphique en haut à droite, juste sous le panneau (qui couvre le haut de l'écran).
      const l = CONFIG.largeurGraphique;
      graphiqueVitesse.show(width - l - 10, basPanneau() + 10, l, CONFIG.hauteurGraphique,
        CONFIG.maxSpeed, millis());
    },
    statut() {
      const [premier, second] = vehicles;
      return `Distance entre les véhicules : ${premier.pos.dist(second.pos).toFixed(0)} px (d = ${CONFIG.distanceSerpent}) · arrive ${premier.vel.mag().toFixed(2)} · seek ${fantome.vel.mag().toFixed(2)} px/image`;
    },
  },

  // Tâche 2 : un tableau de n véhicules (les anneaux), coordonnés par Snake.
  // Tâche 8 : jeu Snake, des pommes à manger pour grandir.
  2: {
    titre: "2 · Le serpent (Snake)",
    vehicules: () => snake.anneaux,
    aide: "La tête suit la souris ; chaque anneau fait arrive sur le précédent à la distance d. Mangez les pommes : +1 point et 2 anneaux (80 au plus, puis retour à 12). Clic : poser une pomme.",
    demarrer() {
      snake = new Snake(width / 2, height / 2, CONFIG.nbVehicules);
      pommes = [];
      score = 0;
      ajouterPomme();
      ajouterPomme();
      prochainePomme = millis() + CONFIG.intervallePommes;
    },
    surReglage(cle) {
      if (cle === "nbVehicules") snake.setLongueur(CONFIG.nbVehicules);
    },
    clic(x, y) {
      if (pommes.length < CONFIG.maxPommesTotal) ajouterPomme(x, y);
    },
    etape() {
      snake.applyBehaviors(target);
      snake.update();
      // Apparition au hasard, sans dépasser maxPommes.
      if (millis() >= prochainePomme) {
        if (pommes.length < CONFIG.maxPommes) ajouterPomme();
        prochainePomme = millis() + CONFIG.intervallePommes;
      }
      mangerPommes();
    },
    dessiner() {
      dessinerCibleSouris();
      for (const pomme of pommes) pomme.show();
      snake.show();
      // Score et longueur sous le panneau, en haut à gauche.
      push();
      noStroke();
      fill(255);
      textSize(20);
      textAlign(LEFT, TOP);
      text(`Score ${score}   ·   Longueur ${snake.anneaux.length}`, 16, basPanneau() + 12);
      pop();
    },
    statut() {
      return `Score ${score} · ${snake.anneaux.length} anneaux · écart moyen ${snake.ecartMoyen().toFixed(0)} px (d = ${CONFIG.distanceSerpent})`;
    },
  },

  // Tâche 3 : un leader et 5 suiveurs qui font arrive sur des places
  // calculées dans le repère du leader.
  3: {
    titre: "3 · La formation",
    vehicules: () => formation.vehicules,
    aide: "Le leader orange suit la souris ; les 5 suiveurs font arrive sur leur place, qui tourne avec lui. Le menu Formation change la figure en douceur.",
    demarrer() {
      formation = new Formation(width / 2, height / 2);
    },
    etape() {
      formation.applyBehaviors(target, min(deltaTime / 1000, 0.1));
      formation.update();
    },
    dessiner() {
      dessinerCibleSouris();
      formation.show();
    },
    statut() {
      return `Formation ${Formation.TYPES[formation.type]} · écart moyen des suiveurs à leur place : ${formation.ecartMoyen().toFixed(1)} px`;
    },
  },

  // Tâche 4 : un véhicule rond par point du texte. Somme pondérée
  //   poidsArrive × arrive(point) + poidsFuite × flee(souris, rayonFuite)
  // flee est nulle loin de la souris : le véhicule revient alors à son point.
  // Tâche 9 : mots qui défilent, arc-en-ciel, explosion au clic.
  4: {
    titre: "4 · Le texte",
    vehicules: () => vehicles,
    aide: "Chaque véhicule rond fait arrive sur un point du texte ; la souris les fait fuir. Les mots défilent toutes les 5 s (case Défilement) ; écrire dans le champ Texte arrête le défilement. Clic : explosion.",
    demarrer() {
      vehicles = [];
      ondes = [];
      placerTexte();
      prochainMot = millis() + CONFIG.periodeMots;
    },
    redimensionner() {
      placerTexte();
    },
    clic(x, y) {
      exploser(x, y);
    },
    etape() {
      if (CONFIG.defilement && millis() >= prochainMot) motSuivant();
      const maintenant = millis();
      for (let i = 0; i < vehicles.length; i++) {
        const vehicle = vehicles[i];
        vehicle.appliquerConfig();
        // Explosion récente : vitesse max temporairement multipliée.
        if (vehicle.boostJusqua > maintenant) vehicle.maxSpeed *= CONFIG.facteurExplosion;
        vehicle.couleur = CONFIG.arcEnCiel && vehicle.couleurArcEnCiel
          ? vehicle.couleurArcEnCiel : vehicle.couleurBase;
        const arrivee = vehicle.arrive(ciblesTexte[i], 0);
        arrivee.mult(CONFIG.poidsArrive);
        vehicle.applyForce(arrivee);
        if (sourisSurCanvas) {
          const fuite = vehicle.flee(target, CONFIG.rayonFuite);
          fuite.mult(CONFIG.poidsFuite);
          vehicle.applyForce(fuite);
        }
      }
      for (const vehicle of vehicles) vehicle.update();
      ondes = ondes.filter(onde => !onde.finie);
    },
    dessiner() {
      // Les points du texte, discrets, sous les véhicules.
      push();
      noStroke();
      fill(255, 255, 255, 40);
      for (const cible of ciblesTexte) circle(cible.x, cible.y, 4);
      pop();
      vehicles.forEach(dessinerVehicule);
      if (sourisSurCanvas) {
        // Zone de fuite autour de la souris.
        push();
        noFill();
        stroke(255, 80, 80, Vehicle.debug ? 200 : 70);
        circle(target.x, target.y, CONFIG.rayonFuite * 2);
        if (Vehicle.debug) {
          // Rayon d'action d'un clic (explosion), en pointillés.
          stroke(255, 210, 120, 160);
          drawingContext.setLineDash([6, 6]);
          circle(target.x, target.y, CONFIG.rayonExplosion * 2);
        }
        pop();
      }
      for (const onde of ondes) onde.show();
    },
    statut() {
      const suite = CONFIG.defilement
        ? ` · mot suivant dans ${max(0, (prochainMot - millis()) / 1000).toFixed(1)} s`
        : "";
      return `« ${CONFIG.texte} » · ${ciblesTexte.length} points, ${vehicles.length} véhicules${suite}`;
    },
  },

  // Tâche 5 (travail à faire du cours) : 20 cibles en 4 lignes de 5 et 20
  // véhicules ; le véhicule n°i fait arrive sur la cible n°i.
  // Tâche 10 : menu Forme (grille, cercle, cœur, spirale) ou enchaînement des
  // formes, la suivante apparaissant après chaque envol.
  5: {
    titre: "5 · Les 20 cibles et les formes",
    vehicules: () => vehicles,
    aide: "Le véhicule n°i fait arrive sur la cible n°i (numéros en debug). Variante : 2 s après l'arrivée de tous (setTimeout), les cibles s'envolent et les véhicules les suivent. Menu Forme : grille, cercle, cœur, spirale, ou enchaînement (forme suivante après chaque envol).",
    demarrer() {
      annulerLancement();
      formeActive = CONFIG.forme === "enchainer" ? "grille" : CONFIG.forme;
      vehicles = [];
      for (let i = 0; i < nbCibles(); i++) vehicles.push(new Vehicle(random(width), random(height)));
      placerCibles();
    },
    arreter() {
      annulerLancement();
    },
    redimensionner() {
      if (etatGrille !== "LANCEES") ciblesGrille.forEach((cible, i) => positionForme(formeActive, i, cible.pos));
    },
    etape() {
      vehicles.forEach((vehicle, i) => {
        vehicle.appliquerConfig();
        vehicle.applyForce(vehicle.arrive(ciblesGrille[i].pos, 0));
      });
      for (const vehicle of vehicles) vehicle.update();
      for (const cible of ciblesGrille) {
        cible.r = CONFIG.tailleCibles;
        if (etatGrille === "LANCEES") cible.update();
      }
      // Variante (ou enchaînement) : une fois tous arrivés, lancement différé de 2 s.
      const enchainer = CONFIG.forme === "enchainer";
      if ((CONFIG.varianteLancement || enchainer) && etatGrille === "ARRIVEE" && tousArrives()) {
        etatGrille = "ATTENTE";
        minuteurLancement = setTimeout(lancerCibles, CONFIG.delaiLancement);
      }
      // Enchaînement : quand les cibles ont quitté l'écran (ou au bout de
      // dureeMaxEnvol), de nouvelles cibles dessinent la forme suivante.
      if (enchainer && etatGrille === "LANCEES"
        && (ciblesALecran() === 0 || millis() - debutEnvol > CONFIG.dureeMaxEnvol)) {
        const ordre = Object.keys(FORMES);
        formeActive = ordre[(ordre.indexOf(formeActive) + 1) % ordre.length];
        placerCibles();
      }
    },
    dessiner() {
      for (const cible of ciblesGrille) cible.show();
      vehicles.forEach(dessinerVehicule);
      if (Vehicle.debug) {
        // Contour de la forme : cibles reliées dans l'ordre de leurs numéros.
        push();
        noFill();
        stroke(240, 99, 164, 90);
        beginShape();
        for (const cible of ciblesGrille) vertex(cible.pos.x, cible.pos.y);
        endShape();
        pop();
      }
      if (Vehicle.debug) {
        // Numéros des cibles et lien véhicule n°i → cible n°i.
        push();
        textAlign(CENTER, BOTTOM);
        textSize(12);
        vehicles.forEach((vehicle, i) => {
          const c = ciblesGrille[i].pos;
          stroke(255, 255, 255, 50);
          line(vehicle.pos.x, vehicle.pos.y, c.x, c.y);
          noStroke();
          fill(255, 220, 120);
          text(i + 1, c.x, c.y - CONFIG.tailleCibles - 4);
          text(i + 1, vehicle.pos.x, vehicle.pos.y - vehicle.r - 2);
        });
        pop();
      }
    },
    statut() {
      const forme = `Forme : ${FORMES[formeActive]}${CONFIG.forme === "enchainer" ? " (enchaînement)" : ""} · `;
      if (etatGrille === "ATTENTE") return forme + "tous arrivés : envol des cibles dans 2 s…";
      if (etatGrille === "LANCEES") {
        const suite = CONFIG.forme === "enchainer" ? "forme suivante dès qu'elles sont sorties" : "R pour relancer";
        return forme + `cibles envolées : ${ciblesALecran()} sur ${nbCibles()} encore à l'écran · ${suite}`;
      }
      const arrives = vehicles.filter((v, i) => v.pos.dist(ciblesGrille[i].pos) < CONFIG.seuilArriveeDistance).length;
      return forme + `${arrives} véhicules sur ${nbCibles()} à leur cible`;
    },
  },

  // Tâche 6 : démo des animations. Des véhicules ronds font arrive sur des
  // points tirés au hasard, renouvelés toutes les 3 s ou à chaque clic.
  6: {
    titre: "6 · Animations",
    aide: "Les véhicules rejoignent des points tirés au hasard (toutes les 3 s ou au clic). Traînée bleue quand ils sont lents, orange quand ils sont rapides ; pulsation à l'arrivée. Les cases d'animation agissent dans tous les scénarios.",
    vehicules: () => vehicles,
    demarrer() {
      vehicles = [];
      pointsDemo = [];
      this.surReglage("nbVehicules");
      tirerPointsDemo();
      // La démo montre les traînées : on coche la case (décochable ensuite).
      CONFIG.trainees = true;
      select("#trainees").elt.checked = true;
    },
    surReglage(cle) {
      if (cle !== "nbVehicules") return;
      ajusterNombre(vehicles, CONFIG.nbVehicules, () => new RoundVehicle(random(width), random(height)));
      ajusterNombre(pointsDemo, CONFIG.nbVehicules, () => pointAleatoire(createVector()));
    },
    clic() {
      tirerPointsDemo();
    },
    etape() {
      if (millis() >= prochainTirage) tirerPointsDemo();
      vehicles.forEach((vehicle, i) => {
        vehicle.appliquerConfig();
        vehicle.applyForce(vehicle.arrive(pointsDemo[i], 0));
      });
      for (const vehicle of vehicles) vehicle.update();
    },
    dessiner() {
      push();
      noStroke();
      fill(255, 255, 255, 35);
      for (const point of pointsDemo) circle(point.x, point.y, 6);
      pop();
      vehicles.forEach(dessinerVehicule);
    },
    statut() {
      const arrives = vehicles.filter(v => v.estArrive).length;
      return `${arrives} sur ${vehicles.length} arrivés · nouveaux points dans ${max(0, (prochainTirage - millis()) / 1000).toFixed(1)} s (ou clic)`;
    },
  },

  // Tâches 11 à 16 : banc de poissons, requins et décor, coordonnés par Aquarium.
  7: {
    titre: "7 · Banc de poissons",
    vehicules: () => aquarium.poissons,
    aide: "Banc de Reynolds (séparation, alignement, cohésion) qui fait arrive sur la nourriture (la souris, ou les miettes posées au clic) et nage en wander sans nourriture. Les poissons fuient le requin avec evade. Le requin rôde (wander), chasse avec pursue, puis digère 3 s ; sa barre de faim accélère la chasse. « Comparer » ajoute un requin qui chasse avec arrive. Rochers évités, algues pour se cacher. « Jouer » : guidez le poisson magenta à la souris, mangez les miettes et survivez (3 vies, R pour rejouer). En debug, un clic sur un poisson le sélectionne.",
    demarrer() {
      aquarium = new Aquarium();
    },
    surReglage(cle) {
      if (cle === "nbPoissons") aquarium.ajusterPoissons();
    },
    redimensionner() {
      aquarium.creerOcean();
      aquarium.creerDecor();
    },
    clic(x, y) {
      aquarium.clic(x, y);
    },
    fond() {
      aquarium.fond();
    },
    etape() {
      aquarium.etape(min(deltaTime / 1000, 0.1));
    },
    dessiner() {
      aquarium.dessiner();
    },
    statut() {
      return aquarium.statut();
    },
  },
};

// ---------------------------------------------------------------------------
// Jeu Snake (tâche 8)
// ---------------------------------------------------------------------------

// Nouvelle pomme en (x, y), ou au hasard sous le panneau.
function ajouterPomme(x, y) {
  if (x === undefined) {
    const p = pointAleatoire(createVector());
    x = p.x;
    y = p.y;
  }
  pommes.push(new Apple(x, y));
}

// La tête mange les pommes qu'elle touche : +1 au score, 2 anneaux de plus.
// Au-delà de longueurMaxSnake, le serpent repart à longueurDepartSnake anneaux.
function mangerPommes() {
  const tete = snake.tete;
  const rayonTete = snake.diametres[0] / 2;
  for (let i = pommes.length - 1; i >= 0; i--) {
    if (!pommes[i].touche(tete, rayonTete)) continue;
    pommes.splice(i, 1);
    score++;
    let longueur = snake.anneaux.length + CONFIG.anneauxParPomme;
    if (longueur > CONFIG.longueurMaxSnake) longueur = CONFIG.longueurDepartSnake;
    snake.setLongueur(longueur);
    // Le curseur « Nombre de véhicules » suit la longueur réelle du serpent.
    CONFIG.nbVehicules = longueur;
    majCurseur("nbVehicules");
    tete.debutPulsation = millis(); // Onde autour de la tête (pulsation de la tâche 6).
  }
}

// Point aléatoire du canvas, en évitant les bords et le haut couvert par le panneau.
function pointAleatoire(sortie) {
  return sortie.set(random(40, width - 40), random(height * 0.3, height - 40));
}

// Nouveaux points pour la démo 6 (vecteurs réutilisés) et prochaine échéance.
function tirerPointsDemo() {
  for (const point of pointsDemo) pointAleatoire(point);
  prochainTirage = millis() + CONFIG.periodeDemo;
}
=======
let target;
let snake;
let snakeShaderTexture;
let gridShaderLayer;
let texteAnime;
let foods = [];
let cockroachLeader = null;
let cockroachSoldiers = [];
let pendingCockroachRespawns = [];
let cockroachMissiles = [];
let ringHitEffects = [];
let controls;
let fonts = {};
const repulsors = [];

const LEVEL_GRID_COLORS = [
  "#3b82f6", // Niveau 1 : Bleu indigo
  "#ec4899", // Niveau 2 : Magenta
  "#a855f7", // Niveau 3 : Violet
  "#f97316", // Niveau 4 : Orange
  "#14b8a6"  // Niveau 5 : Turquoise
];

const levelState = {
  level: 1,
  goalLength: 36,
  timeRemainingSec: 25,
  elapsedMs: 0,
  introBannerDurationMs: 2000,
  showingScoreText: false,
  customTextOverride: false,
  gameOver: false,
  gameOverReason: ""
};

const snakeSettings = {
  ringCount: 30,
  headMaxSpeed: 8,
  headMaxForce: 0.4,
  ringMaxSpeed: 10,
  ringMaxForce: 2,
  cockroachDetectionRadius: 60
};

const textSettings = {
  text: "Niveau 1",
  fontKey: "inconsolata",
  fleeRadius: 40,
  pointRadius: 3.2,
  color: "#fbbf24"
};

const gridSettings = {
  bgColor: "#070b18",
  gridColor: LEVEL_GRID_COLORS[0],
  gridSpacing: 40,
  lineWidth: 1.5,
  deformRadius: 120,
  deformStrength: 34,
  opacity: 1.0
};
>>>>>>> upstream/main

function preload() {
<<<<<<< HEAD
  // en général on charge des images, des fontes de caractères etc.
  font = loadFont("./assets/inconsolata.otf");
=======
  fonts.inconsolata = loadFont("./assets/inconsolata.otf");
  fonts.arialBold = loadFont("./assets/ArialBold.ttf");
  fonts.courierBold = loadFont("./assets/CourierNewBold.ttf");
  fonts.chalkduster = loadFont("./assets/Chalkduster.ttf");
>>>>>>> upstream/main
}

function setup() {
  canvas = createCanvas(windowWidth, windowHeight);
  canvas.elt.addEventListener("pointerenter", () => { sourisSurCanvas = true; });
  canvas.elt.addEventListener("pointerleave", () => { sourisSurCanvas = false; });
  // Clic sur le canvas seulement (pas sur le panneau). Ce rappel est appelé
  // avant que p5 mette à jour mouseX/mouseY : on lit donc la position dans
  // l'événement (offsetX/offsetY, relatifs au canvas).
  canvas.mousePressed(event => SCENARIOS[CONFIG.scenario].clic?.(event.offsetX, event.offsetY));

<<<<<<< HEAD
  // La cible, ce sera la position de la souris (au centre tant qu'elle n'a pas bougé).
  target = createVector(width / 2, height / 2);

  creerPanneau();
  demarrerScenario(CONFIG.scenario);
=======
  target = createVector(width * 0.5, height * 0.5);
  snakeShaderTexture = new SnakeShaderTexture(192);
  gridShaderLayer = new GridShaderLayer(width, height);
  snake = new Snake(width * 0.5, height * 0.5, snakeSettings.ringCount, snakeShaderTexture);
  texteAnime = new TexteAnime(
    width * 0.5,
    height * 0.5,
    textSettings.text,
    fonts[textSettings.fontKey]
  );

  controls = createControls();
  texteAnime.setFleeRadius(textSettings.fleeRadius);
  texteAnime.setPointRadius(textSettings.pointRadius);
  texteAnime.setColor(textSettings.color);
  applySnakeSettings();
  startLevel(1, true);
>>>>>>> upstream/main
}

function getLevelConfig(level) {
  const baseLen = snake ? snake.rings.length : 30;
  const lengthGain = 4 + level * 2; // +6, +8, +10...
  const goalLength = (level === 1 ? 30 : baseLen) + lengthGain;
  const durationSec = Math.max(18, 28 - (level - 1));
  const foodOnScreen = Math.min(10, 4 + level);
  const gridColor = LEVEL_GRID_COLORS[(level - 1) % LEVEL_GRID_COLORS.length];
  return { goalLength, durationSec, foodOnScreen, gridColor };
}

function startLevel(level, resetSnakeLength = false) {
  if (resetSnakeLength) {
    snakeSettings.ringCount = 30;
    snake.setRingCount(30);
    syncRingCountUI();
  }

  const config = getLevelConfig(level);
  levelState.level = level;
  levelState.goalLength = config.goalLength;
  levelState.timeRemainingSec = config.durationSec;
  levelState.elapsedMs = 0;
  levelState.showingScoreText = false;
  levelState.customTextOverride = false;
  levelState.gameOver = false;
  levelState.gameOverReason = "";

  // Texte central : "Niveau N" pendant 2 s, puis mutation vers score / objectif
  updateCenterText(`Niveau ${level}`);

  // Couleur de grille propre au niveau
  gridSettings.gridColor = config.gridColor;
  applyGridSettings();
  if (controls && controls.gridColor) {
    controls.gridColor.picker.value(config.gridColor);
    controls.gridColor.valueDisplay.html(config.gridColor.toUpperCase());
  }

  // Nourriture flottante
  foods = [];
  for (let i = 0; i < config.foodOnScreen; i++) {
    spawnFood();
  }

  // Escadron de cafards (1 leader + formation 4x4 = 16 soldats)
  cockroachMissiles = [];
  ringHitEffects = [];
  pendingCockroachRespawns = [];
  spawnCockroachSquadron();
}

function spawnCockroachSquadron() {
  const margin = 90;
  const lx = random(margin, Math.max(margin + 20, width - margin));
  const ly = random(margin, Math.max(margin + 20, height - margin));
  cockroachLeader = new CockroachLeader(lx, ly);
  cockroachLeader.snakeDetectionRadius = snakeSettings.cockroachDetectionRadius;
  cockroachSoldiers = [];

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const slot = cockroachLeader.getFormationSlot(row, col);
      const soldier = new CockroachSoldier(slot.x, slot.y, row, col);
      soldier.snakeDetectionRadius = snakeSettings.cockroachDetectionRadius;
      cockroachSoldiers.push(soldier);
    }
  }
}

<<<<<<< HEAD
// Ajoute (avec fabrique()) ou retire des éléments en fin de tableau pour atteindre n,
// sans recréer ceux qui existent déjà.
function ajusterNombre(tableau, n, fabrique) {
  if (tableau.length > n) tableau.length = n;
  while (tableau.length < n) tableau.push(fabrique(tableau.length));
}

// ---------------------------------------------------------------------------
// Panneau de réglages
// ---------------------------------------------------------------------------

function creerPanneau() {
  const menu = select("#scenario");
  for (const [numero, scenario] of Object.entries(SCENARIOS)) {
    menu.option(scenario.titre, numero);
  }
  menu.selected(String(CONFIG.scenario));
  menu.changed(() => {
    demarrerScenario(Number(menu.value()));
    menu.elt.blur(); // Rend les touches D et R au sketch.
  });

  for (const [libelle, cle, min, max, pas, scenarios] of REGLAGES_COMMUNS) {
    creerCurseur(libelle, cle, min, max, pas, "sliders", scenarios);
  }

  // Réglages propres à un scénario : un groupe affiché seulement dans ce scénario.
  const groupeFormation = creerGroupe("3");
  const menuFormation = createSelect();
  for (const [valeur, libelle] of Object.entries(Formation.TYPES)) menuFormation.option(libelle, valeur);
  menuFormation.selected(CONFIG.formation);
  menuFormation.id("formation");
  menuFormation.changed(() => {
    CONFIG.formation = menuFormation.value();
    menuFormation.elt.blur();
  });
  ajouterChamp(groupeFormation, "Formation", menuFormation);

  const groupeTexte = creerGroupe("4");
  const champTexte = createInput(CONFIG.texte);
  champTexte.id("texte");
  champTexte.attribute("maxlength", "24");
  champTexte.input(() => {
    CONFIG.texte = champTexte.value();
    // Écrire un mot arrête le défilement, sinon il serait remplacé dans 5 s.
    CONFIG.defilement = false;
    select("#defilement").elt.checked = false;
    if (CONFIG.scenario === 4) placerTexte();
  });
  ajouterChamp(groupeTexte, "Texte", champTexte);
  creerCurseur("Rayon de fuite", "rayonFuite", 20, 300, 1, groupeTexte);
  creerCase(groupeTexte, "Défilement des mots", "defilement", () => {
    prochainMot = millis() + CONFIG.periodeMots;
  });
  creerCase(groupeTexte, "Arc-en-ciel", "arcEnCiel");

  const groupeGrille = creerGroupe("5");
  creerCurseur("Taille des cibles (0 = invisibles)", "tailleCibles", 0, 30, 1, groupeGrille);
  const caseVariante = createElement("input");
  caseVariante.attribute("type", "checkbox");
  caseVariante.id("variante");
  caseVariante.elt.checked = CONFIG.varianteLancement;
  caseVariante.changed(() => {
    CONFIG.varianteLancement = caseVariante.elt.checked;
    // Case décochée pendant l'attente : on annule le lancement prévu
    // (sauf en mode enchaîné, où l'envol fait partie du cycle).
    if (!CONFIG.varianteLancement && etatGrille === "ATTENTE" && CONFIG.forme !== "enchainer") {
      annulerLancement();
    }
  });
  ajouterChamp(groupeGrille, "Variante : lancer les cibles 2 s après l'arrivée", caseVariante);
  const menuForme = createSelect();
  for (const [valeur, libelle] of Object.entries(FORMES)) menuForme.option(libelle, valeur);
  menuForme.option("Enchaîner les formes", "enchainer");
  menuForme.selected(CONFIG.forme);
  menuForme.id("forme");
  menuForme.changed(() => {
    CONFIG.forme = menuForme.value();
    menuForme.elt.blur();
    // Nouvelle forme : nouvelles cibles, les véhicules les rejoignent depuis là où ils sont.
    annulerLancement();
    formeActive = CONFIG.forme === "enchainer" ? "grille" : CONFIG.forme;
    placerCibles();
  });
  ajouterChamp(groupeGrille, "Forme", menuForme);

  const groupePoissons = creerGroupe("7");
  creerCurseur("Nombre de poissons", "nbPoissons", 5, 150, 1, groupePoissons);
  creerCurseur("Rayon de peur", "rayonPeur", 20, 250, 1, groupePoissons);
  creerCurseur("Rayon de détection du requin", "rayonDetectionRequin", 50, 400, 1, groupePoissons);
  creerCurseur("Vitesse du requin", "vitesseRequin", 0.5, 8, 0.1, groupePoissons);
  creerCurseur("Poids arrive (nourriture)", "poidsArrivePoissons", 0, 3, 0.1, groupePoissons);
  creerCurseur("Poids evade (requin)", "poidsFuitePoissons", 0, 10, 0.1, groupePoissons);
  creerCurseur("Poids séparation", "poidsSeparation", 0, 5, 0.1, groupePoissons);
  creerCurseur("Poids alignement", "poidsAlignement", 0, 3, 0.1, groupePoissons);
  creerCurseur("Poids cohésion", "poidsCohesion", 0, 3, 0.1, groupePoissons);
  creerCurseur("Rayon de voisinage", "rayonVoisinage", 20, 200, 1, groupePoissons);
  creerCurseur("Population maximale", "populationMax", 10, 200, 1, groupePoissons);
  creerCurseur("Miettes par seconde", "frequenceMiettes", 0, 5, 0.1, groupePoissons);
  creerCase(groupePoissons, "Jouer (poisson magenta à la souris, R pour rejouer)", "jouer", () => {
    if (CONFIG.scenario === 7) demarrerScenario(7);
  });
  creerCase(groupePoissons, "2 requins", "deuxRequins", () => {
    if (CONFIG.scenario === 7) aquarium.majRequins();
  });
  creerCase(groupePoissons, "Comparer pursue / arrive", "comparer", () => {
    if (CONFIG.scenario !== 7) return;
    aquarium.majRequins();
    aquarium.reinitialiserComparaison();
  });

  // Animations (tâche 6) : visibles et actives dans tous les scénarios.
  const groupeAnimations = creerGroupe(Object.keys(SCENARIOS).join(","));
  creerCase(groupeAnimations, "Traînées", "trainees");
  creerCase(groupeAnimations, "Pulsation à l'arrivée", "pulsation");
  creerCase(groupeAnimations, "Effet psychédélique", "psychedelique");
  creerCurseur("Longueur des traînées", "longueurTrainee", 2, CONFIG.longueurMaxTrainee, 1, groupeAnimations);
  creerCurseur("Opacité du fond psychédélique", "alphaPsychedelique", 2, 80, 1, groupeAnimations);

  const caseDebug = select("#debug");
  caseDebug.elt.checked = Vehicle.debug;
  caseDebug.changed(() => { Vehicle.debug = caseDebug.elt.checked; });

  select("#restart").mousePressed(() => demarrerScenario(CONFIG.scenario));
}

// Case à cocher liée à un booléen de CONFIG.
// (p5 ne garde qu'un écouteur "change" par élément : le rappel optionnel
// `apres` est appelé après la mise à jour de CONFIG.)
function creerCase(groupe, libelle, cle, apres = null) {
  const boite = createElement("input");
  boite.attribute("type", "checkbox");
  boite.id(cle);
  boite.elt.checked = CONFIG[cle];
  boite.changed(() => {
    CONFIG[cle] = boite.elt.checked;
    if (apres) apres();
  });
  const label = createElement("label");
  label.addClass("inline");
  label.parent(groupe);
  boite.parent(label);
  createSpan(libelle).parent(label);
  return boite;
}

// Crée un groupe de réglages visible seulement dans les scénarios listés ("3" ou "4,6").
function creerGroupe(scenarios) {
  const groupe = createDiv();
  groupe.addClass("group");
  groupe.attribute("data-scenario", scenarios);
  groupe.parent("controls");
  return groupe;
}

// Libellé + élément de formulaire, sur une ligne.
function ajouterChamp(groupe, libelle, element) {
  const label = createElement("label", libelle + " ");
  label.addClass("inline");
  label.parent(groupe);
  element.parent(label);
  return label;
}

// Curseur p5 avec libellé et valeur affichée, qui écrit dans CONFIG[cle].
function creerCurseur(libelle, cle, min, max, pas, parent, scenarios = null) {
  const label = createElement("label");
  label.addClass("slider");
  label.parent(parent);
  const texte = createSpan(libelle);
  texte.parent(label);
  const decimales = pas < 1 ? String(pas).split(".")[1].length : 0;
  const sortie = createElement("output", CONFIG[cle].toFixed(decimales));
  sortie.parent(label);
  const curseur = createSlider(min, max, CONFIG[cle], pas);
  curseur.id(cle);
  curseur.parent(label);
  curseur.input(() => {
    CONFIG[cle] = Number(curseur.value());
    sortie.html(CONFIG[cle].toFixed(decimales));
    // Le scénario courant peut réagir tout de suite (nombre de véhicules…).
    SCENARIOS[CONFIG.scenario].surReglage?.(cle);
  });
  controles.push({ label, curseur, scenarios, cle, sortie, decimales });
  return curseur;
}

// Recopie CONFIG[cle] dans son curseur et dans la valeur affichée, quand le
// programme modifie lui-même un réglage (par exemple le serpent qui grandit).
function majCurseur(cle) {
  const controle = controles.find(c => c.cle === cle);
  if (!controle) return;
  controle.curseur.value(CONFIG[cle]);
  controle.sortie.html(CONFIG[cle].toFixed(controle.decimales));
}

// Grise les curseurs sans effet dans le scénario courant et n'affiche que
// les groupes de réglages propres à ce scénario.
function majPanneau() {
  for (const { label, curseur, scenarios } of controles) {
    const actif = scenarios === null || scenarios.includes(CONFIG.scenario);
    label.elt.classList.toggle("inactif", !actif);
    curseur.elt.disabled = !actif;
    label.elt.title = actif ? "" : "Sans effet dans ce scénario";
  }
  for (const groupe of document.querySelectorAll(".group[data-scenario]")) {
    groupe.hidden = !groupe.dataset.scenario.split(",").includes(String(CONFIG.scenario));
  }
  select("#aide").html(SCENARIOS[CONFIG.scenario].aide);
}

function demarrerScenario(numero) {
  const precedent = SCENARIOS[CONFIG.scenario];
  precedent?.arreter?.();
  CONFIG.scenario = numero;
  majPanneau();
  background(0);
  SCENARIOS[numero].demarrer();
}

// ---------------------------------------------------------------------------
// Texte (tâche 4)
// ---------------------------------------------------------------------------

// Transforme une chaîne en cibles : font.textToPoints() donne les points du
// contour des lettres. Le texte est centré et sa taille réduite s'il dépasse
// 90 % de la largeur du canvas.
function creerCiblesTexte(chaine) {
  if (chaine.trim() === "") return [];
  let taille = min(height * 0.45, 320);
  let bornes = font.textBounds(chaine, 0, 0, taille);
  if (bornes.w > width * 0.9) {
    taille *= (width * 0.9) / bornes.w;
    bornes = font.textBounds(chaine, 0, 0, taille);
  }
  // textBounds renvoie le rectangle englobant pour un texte posé en (0, 0) :
  // on décale pour que ce rectangle soit centré (un peu sous le panneau).
  const x = (width - bornes.w) / 2 - bornes.x;
  const y = height * 0.58 - bornes.h / 2 - bornes.y;
  let points = font.textToPoints(chaine, x, y, taille, { sampleFactor: CONFIG.densiteTexte });
  if (points.length > CONFIG.maxPointsTexte) {
    const pas = points.length / CONFIG.maxPointsTexte;
    points = Array.from({ length: CONFIG.maxPointsTexte }, (_, i) => points[floor(i * pas)]);
  }
  return points.map(pt => createVector(pt.x, pt.y));
}

// Recalcule les cibles et ajuste le nombre de véhicules : les véhicules existants
// rejoignent leur nouveau point, les nouveaux partent d'une position aléatoire.
function placerTexte() {
  ciblesTexte = creerCiblesTexte(CONFIG.texte);
  ajusterNombre(vehicles, ciblesTexte.length, () => new RoundVehicle(random(width), random(height)));
  calculerArcEnCiel();
}

// Tâche 9 : couleur arc-en-ciel de chaque véhicule, selon la position x de son
// point dans le texte (teinte de 0 à 300° de la gauche vers la droite).
function calculerArcEnCiel() {
  if (ciblesTexte.length === 0) return;
  let xMin = Infinity;
  let xMax = -Infinity;
  for (const cible of ciblesTexte) {
    xMin = min(xMin, cible.x);
    xMax = max(xMax, cible.x);
  }
  push();
  colorMode(HSB, 360, 100, 100);
  vehicles.forEach((vehicle, i) => {
    const teinte = xMax > xMin ? map(ciblesTexte[i].x, xMin, xMax, 0, 300) : 0;
    vehicle.couleurArcEnCiel = color(teinte, 75, 100);
  });
  pop();
}

// Tâche 9 : mot suivant de CONFIG.mots. Les véhicules existants reçoivent les
// nouveaux points (placerTexte en ajoute ou en retire si besoin).
function motSuivant() {
  indexMot = (indexMot + 1) % CONFIG.mots.length;
  CONFIG.texte = CONFIG.mots[indexMot];
  select("#texte").value(CONFIG.texte);
  placerTexte();
  prochainMot = millis() + CONFIG.periodeMots;
}

// Tâche 9 : explosion au clic. Chaque véhicule à moins de rayonExplosion reçoit
// une impulsion qui l'éloigne du clic, d'autant plus forte qu'il est proche :
//   impulsion = unitaire(pos − clic) × facteur × maxSpeed × (1 − distance / rayon)
// C'est une force appliquée une seule fois, volontairement non bornée par
// maxForce. Pendant dureeExplosion ms, maxSpeed est multipliée par 3 pour que
// l'impulsion ne soit pas aussitôt rabotée par update() ; ensuite arrive
// ramène le véhicule à son point.
function exploser(x, y) {
  const centre = createVector(x, y);
  const R = CONFIG.rayonExplosion;
  for (const vehicle of vehicles) {
    const d = vehicle.pos.dist(centre);
    if (d >= R) continue;
    const impulsion = d > 0.001 ? p5.Vector.sub(vehicle.pos, centre) : p5.Vector.random2D();
    impulsion.setMag(CONFIG.facteurExplosion * CONFIG.maxSpeed * (1 - d / R));
    vehicle.applyForce(impulsion);
    vehicle.boostJusqua = millis() + CONFIG.dureeExplosion;
  }
  ondes.push(new Shockwave(x, y, R, 500));
}

// ---------------------------------------------------------------------------
// Grille de cibles (tâche 5)
// ---------------------------------------------------------------------------

// Formes proposées par le menu (tâche 10), dans l'ordre de l'enchaînement.
const FORMES = { grille: "Grille 4 × 5", cercle: "Cercle", coeur: "Cœur", spirale: "Spirale" };

function nbCibles() {
  return CONFIG.colonnesGrille * CONFIG.lignesGrille;
}

// Crée de nouvelles cibles immobiles qui dessinent formeActive. Les véhicules
// gardent leur position et rejoignent leur nouvelle cible avec arrive.
function placerCibles() {
  etatGrille = "ARRIVEE";
  ciblesGrille = [];
  for (let i = 0; i < nbCibles(); i++) {
    const cible = new Target(0, 0);
    cible.vel.set(0, 0); // Immobile tant qu'elle n'est pas lancée.
    positionForme(formeActive, i, cible.pos);
    ciblesGrille.push(cible);
  }
}

// Position de la cible i sur n pour une forme, centrée dans la zone libre sous
// le panneau (mesurée au moment du placement). R est la demi-taille de la forme.
function positionForme(forme, i, sortie) {
  const n = nbCibles();
  const haut = min(basPanneau(), height * 0.5);
  const cx = width / 2;
  const cy = (haut + height) / 2;
  const R = min(width * 0.3, (height - haut) * 0.42);
  switch (forme) {
    case "cercle": { // Points régulièrement espacés, le premier en haut.
      const a = -HALF_PI + (TWO_PI * i) / n;
      return sortie.set(cx + R * cos(a), cy + R * sin(a));
    }
    case "coeur": { // Équation paramétrique du cœur (t de 0 à 2π) :
      // x = 16 sin³ t ; y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t
      // x varie de −16 à 16 : on met à l'échelle R / 16, et on inverse y (axe vers le bas).
      const t = (TWO_PI * i) / n;
      const x = 16 * pow(sin(t), 3);
      const y = 13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t);
      const k = R / 16;
      return sortie.set(cx + k * x, cy - k * (y + 2)); // + 2 recentre verticalement.
    }
    case "spirale": { // Spirale d'Archimède r = a + bθ, du centre vers l'extérieur.
      const u = n > 1 ? i / (n - 1) : 0;
      const theta = u * CONFIG.toursSpirale * TWO_PI;
      const r = R * (0.12 + 0.88 * u);
      return sortie.set(cx + r * cos(theta), cy + r * sin(theta));
    }
    default:
      return positionGrille(i, sortie);
  }
}

// Centre de la cible i : lignes de 5 cibles, de gauche à droite puis de haut en bas.
function positionGrille(i, sortie) {
  const colonnes = CONFIG.colonnesGrille;
  const lignes = CONFIG.lignesGrille;
  const pas = min((width * 0.7) / (colonnes - 1), (height * 0.5) / (lignes - 1));
  const x0 = width / 2 - (pas * (colonnes - 1)) / 2;
  const y0 = height * 0.6 - (pas * (lignes - 1)) / 2;
  return sortie.set(x0 + (i % colonnes) * pas, y0 + floor(i / colonnes) * pas);
}

// Un véhicule est arrivé quand il est à la fois proche de sa cible et presque arrêté.
function tousArrives() {
  return vehicles.every((vehicle, i) =>
    vehicle.pos.dist(ciblesGrille[i].pos) < CONFIG.seuilArriveeDistance
    && vehicle.vel.mag() < CONFIG.seuilArriveeVitesse);
}

function annulerLancement() {
  clearTimeout(minuteurLancement);
  minuteurLancement = null;
  if (etatGrille === "ATTENTE") etatGrille = "ARRIVEE";
}

function lancerCibles() {
  minuteurLancement = null;
  // Garde : le scénario a pu changer ou être relancé pendant l'attente.
  if (CONFIG.scenario !== 5 || etatGrille !== "ATTENTE") return;
  for (const cible of ciblesGrille) cible.launch();
  etatGrille = "LANCEES";
  debutEnvol = millis();
}

function ciblesALecran() {
  return ciblesGrille.filter(c => c.pos.x > -c.r && c.pos.x < width + c.r
    && c.pos.y > -c.r && c.pos.y < height + c.r).length;
}

// ---------------------------------------------------------------------------
// Boucle
// ---------------------------------------------------------------------------

// appelée 60 fois par seconde
function draw() {
  const scenario = SCENARIOS[CONFIG.scenario];
  // couleur pour effacer l'écran
  if (scenario.fond) {
    scenario.fond(); // Fond propre au scénario (océan de la tâche 11).
  } else if (CONFIG.psychedelique) {
    // pour effet psychedelique : un fond semi-transparent n'efface qu'en partie
    // l'image précédente, d'où les rémanences.
    background(0, 0, 0, CONFIG.alphaPsychedelique);
  } else {
    background(0);
  }

  if (sourisSurCanvas) target.set(mouseX, mouseY);
=======
function spawnFood() {
  const margin = 40;
  foods.push(
    new Food(
      random(margin, Math.max(margin + 10, width - margin)),
      random(margin, Math.max(margin + 10, height - margin))
    )
  );
}

function updateCenterText(newText) {
  if (textSettings.text === newText) {
    return;
  }
  textSettings.text = newText;
  texteAnime.setText(newText);
  if (controls && controls.textInput) {
    controls.textInput.value(newText);
  }
}

function syncRingCountUI() {
  snakeSettings.ringCount = snake.rings.length;
  if (controls && controls.ringCount) {
    controls.ringCount.slider.value(snakeSettings.ringCount);
    controls.ringCount.valueDisplay.html(String(snakeSettings.ringCount));
  }
}

function draw() {
  background(gridSettings.bgColor);

  const dtMs = Math.min(typeof deltaTime === "number" ? deltaTime : 16.67, 100);
  const dtSec = dtMs / 1000;

  // 1. Grille déformable semi-transparente en fond d'écran (serpent + cafards + missiles)
  gridShaderLayer.applyBehaviors(
    snake,
    cockroachLeader,
    cockroachSoldiers,
    cockroachMissiles
  );
  gridShaderLayer.update();
  gridShaderLayer.show();
>>>>>>> upstream/main

  scenario.etape();

<<<<<<< HEAD
  // Tâche 6 : après les déplacements, chaque véhicule enregistre sa traînée et
  // détecte son arrivée. Les traînées sont dessinées sous tout le reste.
  const animes = scenario.vehicules();
  for (const vehicle of animes) {
    vehicle.enregistrerTrainee();
    vehicle.majPulsation();
  }
  if (CONFIG.trainees) for (const vehicle of animes) vehicle.showTrail();

  scenario.dessiner();
  if (CONFIG.pulsation) for (const vehicle of animes) vehicle.showPulse();
  majStatut(scenario.statut?.() ?? "");
}

// dessin de la cible à la position de la souris
function dessinerCibleSouris() {
=======
  // Mutation du texte central après 2 s : "Niveau N" -> "Score: X / Y"
  if (!levelState.gameOver && !levelState.customTextOverride) {
    levelState.elapsedMs += dtMs;
    if (levelState.elapsedMs >= levelState.introBannerDurationMs) {
      levelState.showingScoreText = true;
      updateCenterText(`${snake.rings.length} / ${levelState.goalLength}`);
    }
  }

  // Répulseurs pour le texte : souris + tête du serpent + tous ses anneaux
  repulsors.length = 0;
  repulsors.push(target, snake.head);
  for (let i = 0; i < snake.rings.length; i++) {
    repulsors.push(snake.rings[i]);
  }

  // 2. Texte animé au centre de l'écran ("Niveau N")
  texteAnime.applyBehaviors(repulsors);
  texteAnime.update();
  texteAnime.show();

  // 3. Nourriture flottante
  updateAndDrawFoods();

  // 4. Escadron de cafards (leader + 4x4 soldats)
  updateAndDrawCockroaches(dtMs);

  // 5. Cible visuelle sous le curseur de la souris
>>>>>>> upstream/main
  push();
  fill(239, 68, 68, 200);
  noStroke();
  circle(target.x, target.y, 14);
  pop();
<<<<<<< HEAD
}

// Petit texte au-dessus d'un véhicule.
function etiquette(vehicle, texte, couleur) {
  push();
  noStroke();
  fill(couleur);
  textSize(12);
  textAlign(CENTER, BOTTOM);
  text(texte, vehicle.pos.x, vehicle.pos.y - vehicle.r - 6);
  pop();
}

// Ordonnée du bas du panneau de réglages (replié ou ouvert), en px du canvas.
function basPanneau() {
  return document.getElementById("controls").getBoundingClientRect().bottom;
}

function dessinerVehicule(vehicle) {
  vehicle.show();
  vehicle.showDebug();
}

// Le texte du statut n'est réécrit dans le DOM que s'il change.
function majStatut(texte) {
  if (texte === dernierStatut) return;
  dernierStatut = texte;
  select("#statut").html(texte);
}

// ---------------------------------------------------------------------------
// Entrées
// ---------------------------------------------------------------------------

// Vrai quand l'utilisateur écrit dans un champ : les touches ne sont pas des raccourcis.
function saisieEnCours() {
  const element = document.activeElement;
  if (!element) return false;
  return element.tagName === "SELECT" || element.tagName === "TEXTAREA"
    || (element.tagName === "INPUT" && element.type === "text");
}

function keyPressed(event) {
  if (saisieEnCours()) return;
  if (event && (event.ctrlKey || event.metaKey || event.altKey || event.repeat)) return;
  if (key === "d" || key === "D") {
    Vehicle.debug = !Vehicle.debug;
    select("#debug").elt.checked = Vehicle.debug;
  } else if (key === "r" || key === "R") {
    demarrerScenario(CONFIG.scenario);
=======

  // 6. Texture shader & serpent
  snakeShaderTexture.update();
  snakeShaderTexture.show();

  if (!levelState.gameOver) {
    snake.applyBehaviors(target);
    snake.update();
    checkEdibleCollisions();

    levelState.timeRemainingSec = Math.max(0, levelState.timeRemainingSec - dtSec);
    if (levelState.timeRemainingSec <= 0 && snake.rings.length < levelState.goalLength) {
      levelState.gameOver = true;
      levelState.gameOverReason = `TEMPS ÉCOULÉ AU NIVEAU ${levelState.level}`;
    }
  }
  snake.show();

  // 7. Missiles des cafards & mini animations d'impact
  updateAndDrawCockroachMissiles();
  updateAndDrawRingHitEffects();

  // 8. HUD niveau, longueur et timer
  drawLevelHud();
  if (levelState.gameOver) {
    drawGameOverBanner();
  }
}

function updateAndDrawFoods() {
  for (let i = 0; i < foods.length; i++) {
    foods[i].applyBehaviors();
    foods[i].update();
    foods[i].edges();
    foods[i].show();
  }
}

function updateAndDrawCockroaches(dtMs) {
  // Réapparition des cafards mangés au bout de 5 secondes (position aléatoire -> arrive sur formation)
  for (let i = pendingCockroachRespawns.length - 1; i >= 0; i--) {
    pendingCockroachRespawns[i].remainingMs -= dtMs;
    if (pendingCockroachRespawns[i].remainingMs <= 0) {
      const item = pendingCockroachRespawns[i];
      pendingCockroachRespawns.splice(i, 1);

      const margin = 40;
      const rx = random(margin, Math.max(margin + 10, width - margin));
      const ry = random(margin, Math.max(margin + 10, height - margin));

      if (!cockroachLeader) {
        cockroachLeader = new CockroachLeader(rx, ry);
        cockroachLeader.snakeDetectionRadius = snakeSettings.cockroachDetectionRadius;
      } else {
        const soldier = new CockroachSoldier(rx, ry, item.row, item.col);
        soldier.snakeDetectionRadius = snakeSettings.cockroachDetectionRadius;
        cockroachSoldiers.push(soldier);
      }
    }
  }

  if (!levelState.gameOver) {
    if (cockroachLeader) {
      const fireOrder = cockroachLeader.updateTimingAndCheckFireOrder(dtMs);
      cockroachLeader.applyBehaviors(snake.head);
      cockroachLeader.update();
      cockroachLeader.edges();

      if (fireOrder && snake.rings.length > 0) {
        for (let i = 0; i < cockroachSoldiers.length; i++) {
          const soldier = cockroachSoldiers[i];
          const targetRing = snake.rings[Math.floor(random(snake.rings.length))];
          cockroachMissiles.push(
            new CockroachMissile(soldier.pos.x, soldier.pos.y, targetRing)
          );
        }
      }
    }

    for (let i = 0; i < cockroachSoldiers.length; i++) {
      const soldier = cockroachSoldiers[i];
      soldier.applyBehaviors(cockroachLeader, snake.head);
      soldier.update();
    }
  }

  for (let i = 0; i < cockroachSoldiers.length; i++) {
    cockroachSoldiers[i].show();
  }
  if (cockroachLeader) {
    cockroachLeader.show();
  }
}

function updateAndDrawCockroachMissiles() {
  for (let i = cockroachMissiles.length - 1; i >= 0; i--) {
    const missile = cockroachMissiles[i];
    if (missile.isExpired()) {
      cockroachMissiles.splice(i, 1);
      continue;
    }

    if (!levelState.gameOver) {
      if (!missile.targetRing || !snake.rings.includes(missile.targetRing)) {
        if (snake.rings.length > 0) {
          missile.targetRing = snake.rings[Math.floor(random(snake.rings.length))];
        }
      }
      missile.applyBehaviors();
      missile.update();

      // Collision avec la tête du serpent -> mort immédiate du serpent
      const hdx = missile.pos.x - snake.head.pos.x;
      const hdy = missile.pos.y - snake.head.pos.y;
      const headHitR = missile.r + snake.head.r * 0.85;
      if (hdx * hdx + hdy * hdy <= headHitR * headHitR) {
        spawnRingHitEffect(snake.head.pos.x, snake.head.pos.y, 26);
        cockroachMissiles.splice(i, 1);
        levelState.gameOver = true;
        levelState.gameOverReason = `SERPENT TOUCHÉ À LA TÊTE (NIVEAU ${levelState.level})`;
        continue;
      }

      // Collision avec un anneau du serpent -> perte de l'anneau + mini animation
      let hitRing = false;
      for (let rIdx = 0; rIdx < snake.rings.length; rIdx++) {
        const ring = snake.rings[rIdx];
        const rdx = missile.pos.x - ring.pos.x;
        const rdy = missile.pos.y - ring.pos.y;
        const ringHitR = missile.r + ring.r;
        if (rdx * rdx + rdy * rdy <= ringHitR * ringHitR) {
          spawnRingHitEffect(ring.pos.x, ring.pos.y, 12);
          snake.removeRingAt(rIdx);
          syncRingCountUI();
          cockroachMissiles.splice(i, 1);
          hitRing = true;
          if (snake.rings.length === 0) {
            levelState.gameOver = true;
            levelState.gameOverReason = `PLUS AUCUN ANNEAU (NIVEAU ${levelState.level})`;
          }
          break;
        }
      }

      if (hitRing) {
        continue;
      }
    }

    missile.show();
  }
}

function spawnRingHitEffect(x, y, count = 12) {
  for (let i = 0; i < count; i++) {
    ringHitEffects.push(new RingHitEffect(x, y));
  }
}

function updateAndDrawRingHitEffects() {
  for (let i = ringHitEffects.length - 1; i >= 0; i--) {
    const fx = ringHitEffects[i];
    fx.applyBehaviors();
    fx.update();
    if (fx.isFinished()) {
      ringHitEffects.splice(i, 1);
    } else {
      fx.show();
    }
  }
}

function checkEdibleCollisions() {
  const hx = snake.head.pos.x;
  const hy = snake.head.pos.y;
  const hr = snake.head.r;

  // 1. Manger la nourriture flottante (+3 anneaux : objectif principal)
  for (let i = foods.length - 1; i >= 0; i--) {
    const food = foods[i];
    const dx = food.pos.x - hx;
    const dy = food.pos.y - hy;
    const eatR = hr + food.r;
    if (dx * dx + dy * dy <= eatR * eatR) {
      spawnRingHitEffect(food.pos.x, food.pos.y, 10);
      foods.splice(i, 1);
      snake.grow(3);
      syncRingCountUI();
      spawnFood();
    }
  }

  // 2. Manger les cafards soldats (+1 anneau, réapparition au bout de 5 s)
  for (let i = cockroachSoldiers.length - 1; i >= 0; i--) {
    const soldier = cockroachSoldiers[i];
    const dx = soldier.pos.x - hx;
    const dy = soldier.pos.y - hy;
    const eatR = hr + soldier.r;
    if (dx * dx + dy * dy <= eatR * eatR) {
      spawnRingHitEffect(soldier.pos.x, soldier.pos.y, 8);
      pendingCockroachRespawns.push({
        remainingMs: 5000,
        row: soldier.row,
        col: soldier.col
      });
      cockroachSoldiers.splice(i, 1);
      snake.grow(1);
      syncRingCountUI();
    }
  }

  // 3. Manger le leader cafard (+1 anneau, un soldat est promu leader, réapparition du soldat dans 5 s)
  if (cockroachLeader) {
    const dx = cockroachLeader.pos.x - hx;
    const dy = cockroachLeader.pos.y - hy;
    const eatR = hr + cockroachLeader.r;
    if (dx * dx + dy * dy <= eatR * eatR) {
      spawnRingHitEffect(cockroachLeader.pos.x, cockroachLeader.pos.y, 14);
      snake.grow(1);
      syncRingCountUI();

      if (cockroachSoldiers.length > 0) {
        const promoted = cockroachSoldiers.shift();
        const newLeader = new CockroachLeader(promoted.pos.x, promoted.pos.y);
        newLeader.snakeDetectionRadius = snakeSettings.cockroachDetectionRadius;
        newLeader.heading = promoted.heading;
        newLeader.moveDirectionAngle = promoted.heading;
        newLeader.vel.set(
          Math.cos(newLeader.moveDirectionAngle) * newLeader.maxSpeed,
          Math.sin(newLeader.moveDirectionAngle) * newLeader.maxSpeed
        );
        cockroachLeader = newLeader;
        pendingCockroachRespawns.push({
          remainingMs: 5000,
          row: promoted.row,
          col: promoted.col
        });
      } else {
        cockroachLeader = null;
        pendingCockroachRespawns.push({
          remainingMs: 5000,
          row: 0,
          col: 0
        });
      }
    }
  }

  // Vérifier si l'objectif de longueur du niveau est atteint
  if (snake.rings.length >= levelState.goalLength) {
    startLevel(levelState.level + 1, false);
  }
}

function drawLevelHud() {
  push();
  const timeText = levelState.timeRemainingSec.toFixed(1);
  const label = `Niveau ${levelState.level} · Longueur : ${snake.rings.length} / ${levelState.goalLength} · Temps : ${timeText}s`;
  textSize(15);
  textStyle(BOLD);
  textAlign(LEFT, CENTER);

  const paddingX = 14;
  const boxHeight = 36;
  const boxWidth = textWidth(label) + paddingX * 2;
  const boxX = 12;
  const boxY = 12;

  fill(15, 15, 25, 215);
  stroke(
    levelState.timeRemainingSec <= 5 ? color(239, 68, 68, 220) : color(255, 255, 255, 110)
  );
  strokeWeight(1.5);
  rect(boxX, boxY, boxWidth, boxHeight, 8);

  noStroke();
  fill(levelState.timeRemainingSec <= 5 ? color(254, 202, 202) : color(255));
  text(label, boxX + paddingX, boxY + boxHeight / 2);
  pop();
}

function drawGameOverBanner() {
  push();
  const titleText = levelState.gameOverReason || `FIN DE PARTIE AU NIVEAU ${levelState.level}`;
  const subText = "Appuyez sur Entrée ou cliquez sur « Rejouer (Niveau 1) »";

  textSize(22);
  textStyle(BOLD);
  const titleW = textWidth(titleText);

  textSize(14);
  textStyle(NORMAL);
  const subW = textWidth(subText);

  const boxWidth = Math.max(titleW, subW) + 52;
  const boxHeight = 82;
  const boxX = (width - boxWidth) * 0.5;
  const boxY = 68;

  fill(15, 20, 35, 230);
  stroke(239, 68, 68, 220);
  strokeWeight(2);
  rect(boxX, boxY, boxWidth, boxHeight, 12);

  noStroke();
  textAlign(CENTER, CENTER);
  fill(248, 113, 113);
  textSize(22);
  textStyle(BOLD);
  text(titleText, width * 0.5, boxY + 28);

  fill(226, 232, 240);
  textSize(14);
  textStyle(NORMAL);
  text(subText, width * 0.5, boxY + 58);
  pop();
}

function createControls() {
  const panel = createDiv();
  panel.addClass("controls");

  const header = createDiv();
  header.addClass("controls__header");
  header.parent(panel);

  const title = createElement("h1", "Paramètres 3-Arrival");
  title.parent(header);

  const toggleButton = createButton("Masquer");
  toggleButton.addClass("controls__toggle");
  toggleButton.attribute("aria-expanded", "true");
  toggleButton.parent(header);

  const content = createDiv();
  content.addClass("controls__content");
  content.parent(panel);

  toggleButton.mousePressed(() => {
    const isOpen = !panel.elt.classList.toggle("controls--collapsed");
    toggleButton.html(isOpen ? "Masquer" : "Afficher");
    toggleButton.attribute("aria-expanded", String(isOpen));
  });

  const restartButton = createButton("Rejouer (Niveau 1)");
  restartButton.addClass("controls__toggle");
  restartButton.parent(content);
  restartButton.mousePressed(() => {
    startLevel(1, true);
  });

  // --- Section Texte animé ---
  const textTitle = createElement("h2", "Texte animé");
  textTitle.addClass("controls__section-title");
  textTitle.parent(content);

  const textRow = createDiv();
  textRow.addClass("controls__row controls__row--field");
  textRow.parent(content);

  const textLabel = createElement("label", "Texte");
  textLabel.parent(textRow);

  const textInput = createInput(textSettings.text);
  textInput.addClass("controls__input");
  textInput.parent(textRow);
  textInput.input(() => {
    levelState.customTextOverride = true;
    textSettings.text = textInput.value();
    texteAnime.setText(textSettings.text);
  });

  const fontRow = createDiv();
  fontRow.addClass("controls__row controls__row--field");
  fontRow.parent(content);

  const fontLabel = createElement("label", "Police");
  fontLabel.parent(fontRow);

  const fontSelect = createSelect();
  fontSelect.addClass("controls__select");
  fontSelect.option("Inconsolata", "inconsolata");
  fontSelect.option("Arial Bold", "arialBold");
  fontSelect.option("Courier New Bold", "courierBold");
  fontSelect.option("Chalkduster", "chalkduster");
  fontSelect.selected(textSettings.fontKey);
  fontSelect.parent(fontRow);
  fontSelect.changed(() => {
    textSettings.fontKey = fontSelect.value();
    texteAnime.setFont(fonts[textSettings.fontKey]);
  });

  const textFleeRadius = createSliderControl(
    content,
    "Rayon répulsion texte",
    10,
    200,
    textSettings.fleeRadius,
    1,
    (value) => {
      textSettings.fleeRadius = value;
      texteAnime.setFleeRadius(value);
    }
  );

  createSliderControl(
    content,
    "Taille des points",
    1.5,
    8,
    textSettings.pointRadius,
    0.5,
    (value) => {
      textSettings.pointRadius = value;
      texteAnime.setPointRadius(value);
    }
  );

  createColorControl(content, "Couleur du texte", textSettings.color, (value) => {
    textSettings.color = value;
    texteAnime.setColor(value);
  });

  // --- Section Shader du serpent ---
  const snakeShaderTitle = createElement("h2", "Shader du serpent");
  snakeShaderTitle.addClass("controls__section-title");
  snakeShaderTitle.parent(content);

  const shaderRow = createDiv();
  shaderRow.addClass("controls__row controls__row--field");
  shaderRow.parent(content);

  const shaderLabel = createElement("label", "Shader corps");
  shaderLabel.parent(shaderRow);

  const shaderSelect = createSelect();
  shaderSelect.addClass("controls__select");
  Object.keys(SnakeShaderTexture.PRESETS).forEach((key) => {
    shaderSelect.option(SnakeShaderTexture.PRESETS[key].label, key);
  });
  shaderSelect.selected(snakeShaderTexture.activePresetKey);
  shaderSelect.parent(shaderRow);

  const shaderParamsContainer = createDiv();
  shaderParamsContainer.addClass("controls__subgrid");
  shaderParamsContainer.parent(content);

  const rebuildShaderParamsUI = () => {
    shaderParamsContainer.html("");
    const preset = snakeShaderTexture.getActivePreset();
    preset.params.forEach((param) => {
      createSliderControl(
        shaderParamsContainer,
        param.label,
        param.min,
        param.max,
        snakeShaderTexture.params[param.key] ?? param.initial,
        param.step,
        (value) => {
          snakeShaderTexture.setParam(param.key, value);
        }
      );
    });
  };

  shaderSelect.changed(() => {
    snakeShaderTexture.setPreset(shaderSelect.value());
    rebuildShaderParamsUI();
  });
  rebuildShaderParamsUI();

  // --- Section Grille déformable (Shader) ---
  const gridTitle = createElement("h2", "Grille déformable (Shader)");
  gridTitle.addClass("controls__section-title");
  gridTitle.parent(content);

  createColorControl(content, "Couleur du fond", gridSettings.bgColor, (value) => {
    gridSettings.bgColor = value;
  });

  const gridColorControl = createColorControl(
    content,
    "Couleur des mailles",
    gridSettings.gridColor,
    (value) => {
      gridSettings.gridColor = value;
      applyGridSettings();
    }
  );

  createSliderControl(
    content,
    "Espacement grille",
    16,
    100,
    gridSettings.gridSpacing,
    1,
    (value) => {
      gridSettings.gridSpacing = value;
      applyGridSettings();
    }
  );

  createSliderControl(
    content,
    "Rayon déformation",
    30,
    300,
    gridSettings.deformRadius,
    1,
    (value) => {
      gridSettings.deformRadius = value;
      applyGridSettings();
    }
  );

  createSliderControl(
    content,
    "Force déformation",
    0,
    100,
    gridSettings.deformStrength,
    1,
    (value) => {
      gridSettings.deformStrength = value;
      applyGridSettings();
    }
  );

  createSliderControl(
    content,
    "Opacité grille",
    0,
    1,
    gridSettings.opacity,
    0.05,
    (value) => {
      gridSettings.opacity = value;
      applyGridSettings();
    }
  );

  createSliderControl(
    content,
    "Épaisseur grille",
    0.5,
    5,
    gridSettings.lineWidth,
    0.25,
    (value) => {
      gridSettings.lineWidth = value;
      applyGridSettings();
    }
  );

  // --- Section Serpent (Arrival) ---
  const snakeTitle = createElement("h2", "Serpent (Arrival)");
  snakeTitle.addClass("controls__section-title");
  snakeTitle.parent(content);

  const ringCount = createSliderControl(
    content,
    "Nombre d'anneaux",
    1,
    150,
    snakeSettings.ringCount,
    1,
    (value) => {
      snakeSettings.ringCount = value;
      snake.setRingCount(value);
    }
  );

  const headMaxSpeed = createSliderControl(
    content,
    "Vitesse max tête",
    1,
    20,
    snakeSettings.headMaxSpeed,
    0.5,
    (value) => {
      snakeSettings.headMaxSpeed = value;
      applySnakeSettings();
    }
  );

  const headMaxForce = createSliderControl(
    content,
    "Accélération max tête",
    0.05,
    2,
    snakeSettings.headMaxForce,
    0.05,
    (value) => {
      snakeSettings.headMaxForce = value;
      applySnakeSettings();
    }
  );

  const ringMaxSpeed = createSliderControl(
    content,
    "Vitesse max anneaux",
    1,
    25,
    snakeSettings.ringMaxSpeed,
    0.5,
    (value) => {
      snakeSettings.ringMaxSpeed = value;
      applySnakeSettings();
    }
  );

  const ringMaxForce = createSliderControl(
    content,
    "Accélération max anneaux",
    0.05,
    3,
    snakeSettings.ringMaxForce,
    0.05,
    (value) => {
      snakeSettings.ringMaxForce = value;
      applySnakeSettings();
    }
  );

  // --- Section Cafards ---
  const cockroachTitle = createElement("h2", "Cafards (Leader Following)");
  cockroachTitle.addClass("controls__section-title");
  cockroachTitle.parent(content);

  createSliderControl(
    content,
    "Rayon détection cafards",
    20,
    200,
    snakeSettings.cockroachDetectionRadius,
    1,
    (value) => {
      snakeSettings.cockroachDetectionRadius = value;
      applyCockroachSettings();
    }
  );

  const debugCheckbox = createCheckbox("Debug (touche D)", false);
  debugCheckbox.addClass("controls__checkbox");
  debugCheckbox.parent(content);
  debugCheckbox.changed(() => {
    Vehicle.debug = debugCheckbox.checked();
  });

  return {
    textInput,
    fontSelect,
    shaderSelect,
    gridColor: gridColorControl,
    textFleeRadius: { slider: textFleeRadius.slider },
    ringCount,
    headMaxSpeed: { slider: headMaxSpeed.slider },
    headMaxForce: { slider: headMaxForce.slider },
    ringMaxSpeed: { slider: ringMaxSpeed.slider },
    ringMaxForce: { slider: ringMaxForce.slider },
    debugCheckbox
  };
}

function createColorControl(parent, labelText, initialHex, onInput) {
  const row = createDiv();
  row.addClass("controls__row controls__row--color");
  row.parent(parent);

  const label = createElement("label", labelText);
  label.parent(row);

  const picker = createColorPicker(initialHex);
  picker.addClass("controls__color");
  picker.parent(row);

  const valueDisplay = createSpan(initialHex.toUpperCase());
  valueDisplay.addClass("controls__value");
  valueDisplay.parent(row);

  picker.input(() => {
    const val = picker.value();
    valueDisplay.html(val.toUpperCase());
    onInput(val);
  });

  return { picker, valueDisplay };
}

function createSliderControl(parent, labelText, min, max, initial, step, onInput) {
  const row = createDiv();
  row.addClass("controls__row");
  row.parent(parent);

  const label = createElement("label", labelText);
  label.parent(row);

  const slider = createSlider(min, max, initial, step);
  slider.parent(row);

  const valueDisplay = createSpan(formatControlValue(initial, step));
  valueDisplay.addClass("controls__value");
  valueDisplay.parent(row);

  slider.input(() => {
    const value = Number(slider.value());
    valueDisplay.html(formatControlValue(value, step));
    onInput(value);
  });

  return { slider, valueDisplay };
}

function formatControlValue(value, step) {
  if (step < 0.05) {
    return Number(value).toFixed(2);
  }
  if (step < 0.1) {
    return Number(value).toFixed(2);
  }
  return step < 1 ? Number(value).toFixed(1) : String(value);
}

function applySnakeSettings() {
  snake.setHeadParams(snakeSettings.headMaxSpeed, snakeSettings.headMaxForce);
  snake.setRingParams(snakeSettings.ringMaxSpeed, snakeSettings.ringMaxForce);
}

function applyCockroachSettings() {
  if (cockroachLeader) {
    cockroachLeader.snakeDetectionRadius = snakeSettings.cockroachDetectionRadius;
  }
  for (let i = 0; i < cockroachSoldiers.length; i++) {
    cockroachSoldiers[i].snakeDetectionRadius = snakeSettings.cockroachDetectionRadius;
  }
}

function applyGridSettings() {
  gridShaderLayer.setGridColor(gridSettings.gridColor);
  gridShaderLayer.gridSpacing = gridSettings.gridSpacing;
  gridShaderLayer.lineWidth = gridSettings.lineWidth;
  gridShaderLayer.deformRadius = gridSettings.deformRadius;
  gridShaderLayer.deformStrength = gridSettings.deformStrength;
  gridShaderLayer.opacity = gridSettings.opacity;
}

function keyPressed() {
  const activeTag = document.activeElement ? document.activeElement.tagName : "";
  if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") {
    return;
  }

  if (levelState.gameOver && keyCode === ENTER) {
    startLevel(1, true);
    return;
  }

  if (key === "d" || key === "D") {
    Vehicle.debug = !Vehicle.debug;
    controls.debugCheckbox.checked(Vehicle.debug);
>>>>>>> upstream/main
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
<<<<<<< HEAD
  const scenario = SCENARIOS[CONFIG.scenario];
  scenario.redimensionner?.();
=======
  if (gridShaderLayer) {
    gridShaderLayer.resize(width, height);
  }
  if (texteAnime) {
    texteAnime.setPosition(width * 0.5, height * 0.5);
  }
>>>>>>> upstream/main
}
