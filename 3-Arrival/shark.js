// Requin (tâches 11 et 13). Automate à trois états :
//   RODE      : wander() du cours, à vitesse de croisière ;
//   CHASSE    : poursuite du poisson le plus proche dans le rayon de détection,
//               avec pursue (prédiction) ou, pour la comparaison, arrive ;
//   DIGESTION : après un repas, wander lent pendant dureeDigestion, sans chasser.
// RODE → CHASSE quand un poisson entre dans le rayon ; CHASSE → RODE quand il
// n'y en a plus ; CHASSE → DIGESTION au repas ; DIGESTION → RODE après 3 s.
//
// Faim (0 à 1) : elle monte avec le temps et baisse à chaque repas. Plus le
// requin a faim, plus il chasse vite :
//   facteur = lerp(facteurChasseMin, facteurChasseMax, faim)
//   vitesse de chasse = vitesseRequin × facteur
class Shark extends Vehicle {
  // modeChasse : "pursue" (par défaut) ou "arrive" (requin de comparaison).
  constructor(x, y, modeChasse = "pursue") {
    super(x, y);
    this.r = CONFIG.rayonRequin;
    this.modeChasse = modeChasse;
    this.couleur = color(modeChasse === "arrive" ? CONFIG.couleurRequinArrive : CONFIG.couleurRequin);
    this.etat = "RODE";
    this.proie = null;
    this.faim = CONFIG.faimInitiale;
    this.debutDigestion = 0;
    this.captures = 0;
    // Comparaison : durée de chaque chasse réussie (de l'entrée en CHASSE au repas).
    this.debutChasse = 0;
    this.dureesChasse = [];
    this.vel = p5.Vector.random2D();
    this.dernierCap = this.vel.heading();
    this.phaseQueue = 0;
  }

  // Proie la plus proche dans le rayon de détection (distances au carré), ou null.
  // `proies` ne contient que les poissons visibles pour le requin.
  poissonLePlusProche(proies) {
    let meilleur = null;
    let meilleureD2 = CONFIG.rayonDetectionRequin * CONFIG.rayonDetectionRequin;
    for (const poisson of proies) {
      const dx = poisson.pos.x - this.pos.x;
      const dy = poisson.pos.y - this.pos.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < meilleureD2) {
        meilleureD2 = d2;
        meilleur = poisson;
      }
    }
    return meilleur;
  }

  // Facteur de vitesse de chasse selon la faim.
  facteurChasse() {
    return lerp(CONFIG.facteurChasseMin, CONFIG.facteurChasseMax, this.faim);
  }

  // Calcule la force de l'état courant et l'applique (sans déplacer le requin),
  // plus l'évitement des rochers et le containment (tâche 15).
  // prioritaire (tâche 16) : le poisson du joueur, chassé en priorité dès qu'il
  // est dans le rayon de détection (null s'il est caché ou invulnérable).
  applyBehaviors(proies, dt, rochers = [], prioritaire = null) {
    this.applyForce(this.choisirForce(proies, dt, prioritaire));
    const evitement = this.avoid(rochers, CONFIG.vueEvitementRequin);
    evitement.mult(CONFIG.poidsEvitement);
    this.applyForce(evitement);
    const bords = this.resterDansAquarium();
    bords.mult(CONFIG.poidsBords);
    this.applyForce(bords);
  }

  choisirForce(proies, dt, prioritaire = null) {
    this.faim = min(1, this.faim + CONFIG.faimParSeconde * dt);

    if (this.etat === "DIGESTION") {
      if (millis() - this.debutDigestion >= CONFIG.dureeDigestion) {
        this.etat = "RODE";
      } else {
        // Digestion : wander lent, pas de chasse.
        this.maxSpeed = CONFIG.vitesseRequin * CONFIG.facteurDigestion;
        this.maxForce = CONFIG.forceRequin;
        this.proie = null;
        return this.wander();
      }
    }

    const prioriteVisible = prioritaire
      && this.pos.dist(prioritaire.pos) < CONFIG.rayonDetectionRequin;
    this.proie = prioriteVisible ? prioritaire : this.poissonLePlusProche(proies);
    const etatPrecedent = this.etat;
    this.etat = this.proie ? "CHASSE" : "RODE";
    if (this.etat === "CHASSE" && etatPrecedent !== "CHASSE") this.debutChasse = millis();
    if (this.etat === "RODE") {
      this.maxSpeed = CONFIG.vitesseRequin;
      this.maxForce = CONFIG.forceRequin;
      return this.wander();
    }

    const facteur = this.facteurChasse();
    this.maxSpeed = CONFIG.vitesseRequin * facteur;
    this.maxForce = CONFIG.forceRequin * facteur;
    if (this.modeChasse === "arrive") {
      // Comparaison : arrive vise la position ACTUELLE du poisson.
      this.rayonZoneDeFreinage = CONFIG.rayonFreinageRequin;
      return this.arrive(this.proie.pos, 0);
    }
    // pursue vise la position FUTURE du poisson. Horizon de Reynolds :
    // T = distance / vitesse max (temps pour l'atteindre), borné.
    const distance = this.pos.dist(this.proie.pos);
    const T = this.maxSpeed > 0 ? min(distance / this.maxSpeed, CONFIG.horizonMaxPoursuite) : 0;
    return this.pursue(this.proie, T);
  }

  // La gueule est à l'avant : contact quand le poisson touche ce point.
  // Pas de repas pendant la digestion.
  peutManger(poisson) {
    if (this.etat === "DIGESTION") return false;
    const gx = this.pos.x + cos(this.dernierCap) * this.r * 0.8;
    const gy = this.pos.y + sin(this.dernierCap) * this.r * 0.8;
    return dist(gx, gy, poisson.pos.x, poisson.pos.y) < this.r * 0.45 + poisson.r;
  }

  // Repas : la faim baisse, le requin entre en DIGESTION.
  manger() {
    this.captures++;
    this.dureesChasse.push(millis() - this.debutChasse);
    this.faim = max(0, this.faim - CONFIG.faimParRepas);
    this.etat = "DIGESTION";
    this.debutDigestion = millis();
    this.proie = null;
  }

  update() {
    super.update();
    // Cap mis à jour ici (et non dans show) : peutManger en dépend, même sans dessin.
    if (this.vel.mag() > 0.2) this.dernierCap = this.vel.heading();
    this.phaseQueue += CONFIG.ondulationQueue * 0.6 * this.vel.mag();
  }

  show() {
    const r = this.r;
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.dernierCap);
    noStroke();
    fill(this.couleur);
    // Queue en croissant, qui ondule.
    push();
    translate(-r * 1.3, 0);
    rotate(0.35 * sin(this.phaseQueue));
    triangle(0, 0, -r * 0.9, -r * 0.8, -r * 0.5, 0);
    triangle(0, 0, -r * 0.5, 0, -r * 0.8, r * 0.6);
    pop();
    // Nageoires pectorales, corps fuselé, ventre clair.
    triangle(r * 0.1, -r * 0.3, -r * 0.5, -r * 0.95, -r * 0.3, -r * 0.2);
    triangle(r * 0.1, r * 0.3, -r * 0.5, r * 0.95, -r * 0.3, r * 0.2);
    ellipse(0, 0, r * 2.9, r * 1.1);
    fill(200, 215, 225);
    ellipse(r * 0.2, r * 0.18, r * 1.9, r * 0.45);
    // Aileron dorsal (vu de dessus : un trait sombre) et œil.
    fill(60, 80, 100);
    triangle(r * 0.1, 0, -r * 0.5, -r * 0.12, -r * 0.5, r * 0.12);
    fill(10);
    circle(r * 0.95, -r * 0.25, r * 0.16);
    pop();
    this.dessinerFaim();
  }

  // Barre de faim au-dessus du requin : jaune quand il est rassasié, rouge
  // quand il est affamé. En mode comparaison, son mode de chasse est écrit dessous.
  dessinerFaim() {
    const l = this.r * 2;
    const x = this.pos.x - l / 2;
    const y = this.pos.y - this.r * 1.6;
    push();
    noStroke();
    fill(0, 0, 0, 120);
    rect(x - 1, y - 1, l + 2, 7, 3);
    fill(lerpColor(color(250, 220, 80), color(240, 60, 50), this.faim));
    rect(x, y, l * this.faim, 5, 2);
    if (CONFIG.comparer) {
      fill(255);
      textSize(11);
      textAlign(CENTER, BOTTOM);
      text(this.modeChasse, this.pos.x, y - 3);
    }
    pop();
  }

  showDebug() {
    super.showDebug();
    if (!Vehicle.debug) return;
    this.showAvoidDebug();
    push();
    noFill();
    stroke(this.etat === "CHASSE" ? color(255, 90, 90, 180) : color(255, 255, 255, 110));
    circle(this.pos.x, this.pos.y, CONFIG.rayonDetectionRequin * 2);
    if (this.proie) line(this.pos.x, this.pos.y, this.proie.pos.x, this.proie.pos.y);
    noStroke();
    fill(255);
    textAlign(CENTER, TOP);
    textSize(13);
    text(`${this.etat} · faim ${(this.faim * 100).toFixed(0)} %`, this.pos.x, this.pos.y + this.r * 0.9);
    pop();
  }
}
