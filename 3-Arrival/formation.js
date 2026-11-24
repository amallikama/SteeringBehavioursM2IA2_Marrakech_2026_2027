// Formation de la tâche 3. Comme Snake, c'est un coordinateur : il possède un
// leader et des suiveurs, tous des Vehicle. Le leader fait arrive sur la souris.
// Chaque suiveur fait arrive sur sa place, calculée dans le REPÈRE DU LEADER
// (x vers l'avant, y vers la droite) puis tournée de son cap :
//   place = posLeader + rotation(décalage, cap)
// La formation tourne donc avec le leader.
class Formation {
  static TYPES = { V: "V", ligne: "Ligne", cercle: "Cercle", carre: "Carré" };

  constructor(x, y) {
    this.leader = new Vehicle(x, y);
    this.leader.couleur = color(CONFIG.couleurLeader);
    this.suiveurs = [];
    this.places = []; // Places en coordonnées écran, recalculées à chaque image.
    for (let i = 0; i < CONFIG.nbSuiveurs; i++) {
      this.suiveurs.push(new Vehicle(random(width), random(height)));
      this.places.push(createVector(x, y));
    }
    this.cap = 0; // Dernier cap valide du leader (conservé à l'arrêt).
    this.type = CONFIG.formation;
    this.espacement = CONFIG.espacementFormation;
    // Décalages actuels et décalages visés : le changement de formation les
    // interpole en douceur au lieu de téléporter les places.
    this.decalagesCibles = Formation.decalagesPour(this.type, this.suiveurs.length, this.espacement);
    this.decalages = this.decalagesCibles.map(v => v.copy());
  }

  // Décalages dans le repère du leader : x > 0 devant, y > 0 à droite.
  static decalagesPour(type, n, e) {
    const decalages = [];
    for (let i = 0; i < n; i++) {
      switch (type) {
        case "ligne": // Ligne de front, une rangée derrière le leader.
          decalages.push(createVector(-e, (i - (n - 1) / 2) * e));
          break;
        case "cercle": { // Polygone régulier autour du leader, premier sommet derrière lui.
          const angle = PI + (TWO_PI * i) / n;
          decalages.push(createVector(cos(angle) * e * 1.3, sin(angle) * e * 1.3));
          break;
        }
        case "carre": { // Quinconce : 4 coins d'un carré derrière le leader, puis le centre.
          const centre = -1.6 * e;
          const demiCote = 0.8 * e;
          const coins = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
          const [cx, cy] = coins[i] || [0, 0];
          decalages.push(createVector(centre + cx * demiCote, cy * demiCote));
          break;
        }
        default: { // V : rangs successifs, alternativement à gauche et à droite.
          const rang = floor(i / 2) + 1;
          const cote = i % 2 === 0 ? -1 : 1;
          decalages.push(createVector(-rang * e, cote * rang * e));
        }
      }
    }
    return decalages;
  }

  applyBehaviors(cible, dt) {
    // Nouveau type choisi dans le menu, ou espacement modifié : nouvelles places visées.
    if (CONFIG.formation !== this.type || CONFIG.espacementFormation !== this.espacement) {
      this.type = CONFIG.formation;
      this.espacement = CONFIG.espacementFormation;
      this.decalagesCibles = Formation.decalagesPour(this.type, this.suiveurs.length, this.espacement);
    }
    // Transition douce : lerp indépendant du nombre d'images par seconde.
    const k = 1 - exp(-CONFIG.vitesseTransition * dt);
    this.decalages.forEach((decalage, i) => decalage.lerp(this.decalagesCibles[i], k));

    this.leader.appliquerConfig();
    if (this.leader.vel.mag() > 0.2) this.cap = this.leader.vel.heading();
    this.leader.applyForce(this.leader.arrive(cible, 0));

    const c = cos(this.cap);
    const s = sin(this.cap);
    this.suiveurs.forEach((suiveur, i) => {
      // Un peu plus rapides que le leader pour rattraper leur place dans les virages.
      suiveur.appliquerConfig(CONFIG.facteurSuiveurs);
      const d = this.decalages[i];
      const place = this.places[i];
      place.set(this.leader.pos.x + d.x * c - d.y * s, this.leader.pos.y + d.x * s + d.y * c);
      // Arrive anticipé : on vise place + vLeader × T avec T = rayon / vitesse max.
      // En ligne droite, arrive maintient le suiveur à rayon × v / vmax en
      // arrière du point visé ; l'avance v × T compense exactement ce retard.
      const T = suiveur.maxSpeed > 0 ? suiveur.rayonZoneDeFreinage / suiveur.maxSpeed : 0;
      const visee = p5.Vector.add(place, p5.Vector.mult(this.leader.vel, T));
      suiveur.applyForce(suiveur.arrive(visee, 0));
    });
  }

  // Tous les véhicules de la formation (traînées et pulsations de la tâche 6).
  get vehicules() {
    if (!this.tous) this.tous = [this.leader, ...this.suiveurs];
    return this.tous;
  }

  update() {
    this.leader.update();
    for (const suiveur of this.suiveurs) {
      suiveur.update();
      // Dessin seulement : un suiveur arrêté à sa place pivote peu à peu vers le
      // cap du leader, au lieu de garder la direction de sa dernière approche.
      if (suiveur.vel.mag() <= 0.2) {
        const ecart = atan2(sin(this.cap - suiveur.dernierCap), cos(this.cap - suiveur.dernierCap));
        suiveur.dernierCap += ecart * 0.1;
      }
    }
  }

  // Écart moyen entre chaque suiveur et sa place (affiché dans le statut).
  ecartMoyen() {
    let somme = 0;
    this.suiveurs.forEach((suiveur, i) => { somme += suiveur.pos.dist(this.places[i]); });
    return somme / this.suiveurs.length;
  }

  show() {
    // Les places (les « cibles » des suiveurs), discrètes, et en debug le lien
    // suiveur → place.
    push();
    noFill();
    stroke(255, 255, 255, 70);
    strokeWeight(1);
    this.places.forEach((place, i) => {
      circle(place.x, place.y, 10);
      if (Vehicle.debug) {
        const p = this.suiveurs[i].pos;
        line(p.x, p.y, place.x, place.y);
      }
    });
    pop();
    for (const suiveur of this.suiveurs) {
      suiveur.show();
      suiveur.showDebug();
    }
    this.leader.show();
    this.leader.showDebug();
  }
}
