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
// Tâche 11 : banc de poissons.
let poissons = [];
let requin;
let miettes = [];
let bulles = [];
let poissonsManges = 0;
let prochaineRenaissance = 0;
let ocean = null; // p5.Graphics : fond pré-rendu (dégradé et rayons de lumière).
let poissonSelectionne = null; // Tâche 12 : poisson suivi en debug (clic).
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

  // Tâche 11 : banc de poissons et requin. Les poissons font arrive sur la
  // nourriture (miette la plus proche, sinon la souris), fuient le requin et
  // se séparent ; le requin rôde (wander) puis chasse (arrive).
  7: {
    titre: "7 · Banc de poissons",
    vehicules: () => poissons,
    aide: "Banc de Reynolds : séparation, alignement, cohésion. Les poissons font arrive sur la nourriture (la souris, ou les miettes posées au clic, qui coulent) ; sans nourriture, le banc nage en wander. Ils fuient le requin dans leur rayon de peur. Le requin rôde (wander) puis chasse (arrive). En debug, un clic sur un poisson le sélectionne.",
    demarrer() {
      creerOcean();
      poissons = [];
      this.surReglage("nbPoissons");
      requin = new Shark(width * 0.15, height * 0.75);
      miettes = [];
      bulles = [];
      poissonsManges = 0;
      poissonSelectionne = null;
    },
    surReglage(cle) {
      if (cle === "nbPoissons") {
        ajusterNombre(poissons, CONFIG.nbPoissons, () => new Fish(random(width), random(height * 0.3, height)));
      }
    },
    redimensionner() {
      creerOcean();
    },
    clic(x, y) {
      // En debug, un clic sur un poisson (le plus proche à moins de 30 px) le sélectionne.
      if (Vehicle.debug) {
        let proche = null;
        let dMin = 30;
        for (const p of poissons) {
          const d = dist(x, y, p.pos.x, p.pos.y);
          if (d < dMin) {
            dMin = d;
            proche = p;
          }
        }
        if (proche) {
          poissonSelectionne = proche;
          return;
        }
      }
      if (miettes.length < CONFIG.maxMiettes) miettes.push(new Crumb(x, y));
    },
    fond() {
      // L'effet psychédélique reste possible : l'océan est alors posé en transparence.
      push();
      if (CONFIG.psychedelique) tint(255, CONFIG.alphaPsychedelique);
      image(ocean, 0, 0);
      pop();
    },
    etape() {
      const dt = min(deltaTime / 1000, 0.1);
      // 1. Décisions : toutes les forces à partir des positions de cette image.
      requin.applyBehaviors(poissons);
      for (const poisson of poissons) {
        poisson.applyBehaviors(nourriturePour(poisson), requin, poissons);
      }
      for (const miette of miettes) miette.applyBehaviors();
      for (const bulle of bulles) bulle.applyBehaviors();
      // 2. Déplacements (edges du cours : on réapparaît de l'autre côté).
      requin.update();
      requin.edges();
      for (const poisson of poissons) {
        poisson.update();
        poisson.edges();
      }
      for (const miette of miettes) miette.update();
      for (const bulle of bulles) bulle.update();
      // 3. Contacts : le requin mange, les poissons mangent les miettes.
      for (let i = poissons.length - 1; i >= 0; i--) {
        if (!requin.peutManger(poissons[i])) continue;
        const mange = poissons[i];
        poissons.splice(i, 1);
        poissonsManges++;
        prochaineRenaissance = millis() + CONFIG.delaiRenaissance;
        for (let k = 0; k < 8; k++) {
          const v = p5.Vector.random2D().mult(random(0.5, 2));
          ajouterBulle(new Bubble(mange.pos.x, mange.pos.y, random(2, 5), v));
        }
      }
      miettes = miettes.filter(miette => !miette.sortie
        && !poissons.some(p => p.pos.dist(miette.pos) < p.r + miette.r));
      // 4. Bulles d'ambiance qui montent du fond ; bulles arrivées en surface retirées.
      if (random() < CONFIG.bullesParSeconde * dt) {
        ajouterBulle(new Bubble(random(width), height + 10, random(2, 6)));
      }
      bulles = bulles.filter(bulle => !bulle.sortie);
      // 5. Un nouveau poisson entre par un bord après chaque repas du requin.
      if (poissons.length < CONFIG.nbPoissons && millis() >= prochaineRenaissance) {
        const gauche = random() < 0.5;
        const poisson = new Fish(gauche ? -10 : width + 10, random(height * 0.3, height - 20));
        poisson.vel.set(gauche ? 2 : -2, 0);
        poissons.push(poisson);
        prochaineRenaissance = millis() + CONFIG.delaiRenaissance;
      }
    },
    dessiner() {
      for (const miette of miettes) miette.show();
      for (const poisson of poissons) dessinerVehicule(poisson);
      dessinerVehicule(requin);
      for (const bulle of bulles) bulle.show();
      if (Vehicle.debug) dessinerVoisinage();
      if (sourisSurCanvas && miettes.length === 0) {
        // La souris est la nourriture tant qu'il n'y a pas de miette.
        push();
        noFill();
        stroke(255, 230, 160, 160);
        circle(target.x, target.y, 14);
        pop();
      }
      push();
      noStroke();
      fill(255);
      textSize(18);
      textAlign(LEFT, TOP);
      text(`Poissons mangés : ${poissonsManges}`, 16, basPanneau() + 12);
      pop();
    },
    statut() {
      const banc = miettes.length > 0 ? "miettes" : sourisSurCanvas ? "souris" : "wander";
      return `${poissons.length} poissons (nourriture : ${banc}) · ${poissonsManges} mangés · requin ${requin.etat} · ${miettes.length} miettes`;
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

// ---------------------------------------------------------------------------
// Banc de poissons (tâche 11)
// ---------------------------------------------------------------------------

// Nourriture d'un poisson : la miette la plus proche s'il y en a, sinon la
// souris si elle survole le canvas, sinon rien (null : le banc nage en wander).
function nourriturePour(poisson) {
  if (miettes.length === 0) return sourisSurCanvas ? target : null;
  let meilleure = miettes[0];
  let d2Min = Infinity;
  for (const miette of miettes) {
    const dx = miette.pos.x - poisson.pos.x;
    const dy = miette.pos.y - poisson.pos.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < d2Min) {
      d2Min = d2;
      meilleure = miette;
    }
  }
  return meilleure.pos;
}

// Debug (tâche 12) : rayon de voisinage du poisson sélectionné (le premier par
// défaut) et lignes vers les voisins qui comptent pour l'alignement et la cohésion.
function dessinerVoisinage() {
  if (!poissons.includes(poissonSelectionne)) poissonSelectionne = poissons[0] ?? null;
  const p = poissonSelectionne;
  if (!p) return;
  const R = CONFIG.rayonVoisinage;
  push();
  stroke(255, 255, 120, 170);
  strokeWeight(1);
  for (const voisin of poissons) {
    if (voisin !== p && p.pos.dist(voisin.pos) < R) line(p.pos.x, p.pos.y, voisin.pos.x, voisin.pos.y);
  }
  noFill();
  stroke(255, 255, 120, 220);
  strokeWeight(2);
  circle(p.pos.x, p.pos.y, R * 2);
  circle(p.pos.x, p.pos.y, p.r * 4); // Repère du poisson sélectionné.
  pop();
}

function ajouterBulle(bulle) {
  if (bulles.length < CONFIG.maxBulles) bulles.push(bulle);
}

// Fond océan pré-rendu une fois (et à chaque redimensionnement) : dégradé du bleu
// clair (surface) au bleu nuit (fond), rayons de lumière et sable. Rien n'y bouge :
// ce n'est donc pas un Vehicle, comme le décor pré-rendu du projet.
function creerOcean() {
  if (ocean) ocean.remove();
  ocean = createGraphics(width, height);
  const haut = color(30, 120, 180);
  const bas = color(5, 25, 60);
  for (let y = 0; y < height; y++) {
    ocean.stroke(lerpColor(haut, bas, y / height));
    ocean.line(0, y, width, y);
  }
  // Rayons de lumière : trapèzes blancs très transparents, depuis la surface.
  ocean.noStroke();
  for (let i = 0; i < 6; i++) {
    const x = width * (0.1 + 0.16 * i) + random(-40, 40);
    const largeur = random(40, 110);
    const derive = random(80, 220);
    ocean.fill(255, 255, 255, random(10, 22));
    ocean.quad(x, 0, x + largeur, 0, x + largeur * 2.2 + derive, height, x + derive, height);
  }
  // Sable au fond.
  ocean.fill(60, 70, 70, 140);
  ocean.beginShape();
  ocean.vertex(0, height);
  for (let x = 0; x <= width; x += 40) ocean.vertex(x, height - 18 - 8 * sin(x * 0.01));
  ocean.vertex(width, height);
  ocean.endShape(CLOSE);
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

// Appelée avant de démarrer l'animation
function preload() {
  // en général on charge des images, des fontes de caractères etc.
  font = loadFont("./assets/inconsolata.otf");
}

function setup() {
  canvas = createCanvas(windowWidth, windowHeight);
  canvas.elt.addEventListener("pointerenter", () => { sourisSurCanvas = true; });
  canvas.elt.addEventListener("pointerleave", () => { sourisSurCanvas = false; });
  // Clic sur le canvas seulement (pas sur le panneau). Ce rappel est appelé
  // avant que p5 mette à jour mouseX/mouseY : on lit donc la position dans
  // l'événement (offsetX/offsetY, relatifs au canvas).
  canvas.mousePressed(event => SCENARIOS[CONFIG.scenario].clic?.(event.offsetX, event.offsetY));

  // La cible, ce sera la position de la souris (au centre tant qu'elle n'a pas bougé).
  target = createVector(width / 2, height / 2);

  creerPanneau();
  demarrerScenario(CONFIG.scenario);
}

function creerVehicules(n) {
  for (let i = 0; i < n; i++) {
    let v = new Vehicle(random(width), random(height));
    vehicles.push(v);
  }
}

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
  creerCurseur("Poids flee (requin)", "poidsFuitePoissons", 0, 10, 0.1, groupePoissons);
  creerCurseur("Poids séparation", "poidsSeparation", 0, 5, 0.1, groupePoissons);
  creerCurseur("Poids alignement", "poidsAlignement", 0, 3, 0.1, groupePoissons);
  creerCurseur("Poids cohésion", "poidsCohesion", 0, 3, 0.1, groupePoissons);
  creerCurseur("Rayon de voisinage", "rayonVoisinage", 20, 200, 1, groupePoissons);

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

  scenario.etape();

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
  push();
  fill(255, 0, 0);
  noStroke();
  ellipse(target.x, target.y, 32);
  pop();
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
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  const scenario = SCENARIOS[CONFIG.scenario];
  scenario.redimensionner?.();
}
