// Loup de l’automne : une seule classe, le rôle (dominant, opportuniste, prudent) ne change que des
// paramètres lus dans CONFIG.wolves.roles. Sélection d’action à chaque image :
//   absent (hors du pré, avant d’entrer ou après avoir emporté une proie)
//   → fuite (après un aboiement, ou chien trop proche selon le rôle) : flee du chien
//   → chasse du mouton isolé (conditions du rôle) : pursuePerfect (dossier 2)
//   → errance : wander (dossier 4)
//   → départ avec une proie : seek vers le bord le plus proche.
class Wolf extends Vehicle {
  constructor(roleName, entryTime) {
    super(-200, -200);
    const c = CONFIG.wolves;
    this.role = roleName;
    this.traits = c.roles[roleName];
    this.isPredator = true; // Les moutons l’évitent avec evade (point prédit) plutôt que flee.
    this.fearRadius = c.fearRadius; // Rayon de peur des moutons pour un loup (× personnalité).
    this.r_pourDessin = c.radius;
    this.r = c.avoidRadius;
    this.largeurZoneEvitementDevantVaisseau = this.r / 2;
    this.maxSpeed = c.maxSpeed;
    this.maxForce = c.maxForce;
    this.state = 'absent';
    this.timer = entryTime; // Secondes avant d’entrer (ou de revenir).
    this.fleeTime = 0; // Secondes de fuite restantes après un aboiement.
    this.prey = null; // Mouton chassé.
    this.carried = null; // Mouton emporté.
    this.exit = createVector(0, 0); // Point hors du pré visé en partant.
    const w = c.weights;
    this.behaviors.add('wander', () => this.wander(), w.wander);
    this.behaviors.add('hunt', () => this.pursuePerfect(this.prey, CONFIG.debugLayers.wolves), w.hunt);
    this.behaviors.add('flee', () => this.flee(dog.pos), w.flee);
    this.behaviors.add('avoid', () => this.avoidCorrige(obstacles), w.avoid);
    this.behaviors.add('boundaries', () => this.boundaries(0, 0, width, height, CONFIG.boundariesDistance), w.boundaries);
    this.behaviors.add('leave', () => this.seek(this.exit), w.leave);
    this.setActive('wander');
  }

  // Sur le pré (visible, menaçant) ou non.
  onField() { return this.state !== 'absent'; }

  // Repères de wander seulement avec le calque « Loups ».
  drawWanderDebug(...args) {
    if (CONFIG.debugLayers.wolves) super.drawWanderDebug(...args);
  }

  // Commutation : un seul comportement de déplacement actif ; évitement et bords restent (sauf au départ).
  setActive(name) {
    for (const b of ['wander', 'hunt', 'flee', 'leave']) {
      if (b === name) this.behaviors.activate(b); else this.behaviors.deactivate(b);
    }
    this.behaviors[name === 'leave' ? 'deactivate' : 'activate']('boundaries');
  }

  // Entrée par un bord du pré (gauche, haut ou bas), vers l’intérieur.
  enter() {
    const side = random(['left', 'top', 'bottom']);
    if (side === 'left') this.pos.set(-20, random(120, height - 120));
    else if (side === 'top') this.pos.set(random(150, width * 0.7), -20);
    else this.pos.set(random(150, width * 0.7), height + 20);
    this.vel = p5.Vector.sub(createVector(width / 2, height / 2), this.pos).setMag(this.maxSpeed * 0.6);
    this.state = 'roam';
    this.setActive('wander');
  }

  // Aboiement : fuite pendant la durée du rôle.
  startFleeing() {
    if (!this.onField() || this.state === 'leaving') return;
    this.fleeTime = this.traits.barkFleeSeconds;
    this.prey = null;
  }

  // Emporte sa proie vers le bord le plus proche, puis revient après respawnSeconds.
  leaveWith(prey) {
    this.carried = prey;
    this.prey = null;
    this.state = 'leaving';
    const candidates = [createVector(-80, this.pos.y), createVector(this.pos.x, -80), createVector(this.pos.x, height + 80)];
    this.exit = candidates.reduce((best, p) => (p.dist(this.pos) < best.dist(this.pos) ? p : best));
    this.setActive('leave');
  }

  // Le mouton isolé : parmi les animaux libres et attrapables (pas le bélier), dans le rayon de
  // détection, celui dont le plus proche voisin est le plus loin, si le rôle accepte de l’attaquer.
  choosePrey(animals) {
    let best = null, bestIsolation = -1;
    for (const a of animals) {
      if (a.penned || a instanceof Ram || this.pos.dist(a.pos) > CONFIG.wolves.detectRadius) continue;
      let isolation = Infinity;
      for (const b of animals) if (b !== a && !b.penned) isolation = Math.min(isolation, a.pos.dist(b.pos));
      if (isolation < this.traits.minIsolation) continue;
      if (dog.pos.dist(a.pos) < this.traits.dogFarFromTarget) continue;
      if (isolation > bestIsolation) { bestIsolation = isolation; best = a; }
    }
    return best;
  }

  // Sélection d’action, avant le calcul des forces de l’image.
  prepare(dt, animals) {
    if (this.state === 'absent') {
      this.timer -= dt;
      if (this.timer <= 0) this.enter();
      return;
    }
    if (this.state === 'leaving') {
      const out = this.pos.x < -40 || this.pos.x > width + 40 || this.pos.y < -40 || this.pos.y > height + 40;
      if (out) { this.state = 'absent'; this.timer = CONFIG.wolves.respawnSeconds; this.carried = null; this.pos.set(-200, -200); }
      return;
    }
    this.fleeTime = Math.max(0, this.fleeTime - dt);
    const dogNear = this.pos.dist(dog.pos) < this.traits.dogFearRadius;
    if (this.fleeTime > 0 || dogNear) {
      this.state = 'fleeing';
      this.prey = null;
      this.setActive('flee');
      return;
    }
    // Garde sa proie tant qu’elle reste attrapable ; sinon en cherche une autre.
    if (this.prey && (this.prey.penned || !animals.includes(this.prey))) this.prey = null;
    if (!this.prey) this.prey = this.choosePrey(animals);
    this.state = this.prey ? 'hunting' : 'roam';
    this.setActive(this.prey ? 'hunt' : 'wander');
  }

  // Une image : paramètres du terrain (glace, congère), forces, intégration, cap.
  step(dt, animals) {
    this.prepare(dt, animals);
    if (!this.onField()) return;
    const f = season.terrainFactors(season.terrainAt(this.pos));
    this.maxSpeed = CONFIG.wolves.maxSpeed * f.speed;
    this.maxForce = CONFIG.wolves.maxForce * f.force;
    this.applyBehaviors();
    this.update();
    if (this.vel.magSq() > 0.001) this.heading = this.vel.heading();
  }

  // Loup gris vu du dessus (corps, tête, oreilles, queue) ; il porte sa proie en partant. En vision IA
  // (calque « Loups ») : rayon de peur du chien du rôle, point prédit de pursuePerfect relié au mouton visé.
  // Dans la nuit de l’hiver, hors du halo du chien, il n’est pas dessiné (seuls ses yeux brillent).
  show() {
    if (!this.onField() || season.inDarkness(this.pos)) return;
    if (Vehicle.debug && CONFIG.debugLayers.wolves) {
      push();
      noFill();
      stroke(this.traits.color);
      strokeWeight(1);
      drawingContext.setLineDash([3, 4]);
      circle(this.pos.x, this.pos.y, this.traits.dogFearRadius * 2);
      drawingContext.setLineDash([]);
      if (this.prey) {
        const p = this.computePerfectInterceptionPoint(this.prey);
        stroke(200, 60, 40, 180);
        line(p.x, p.y, this.prey.pos.x, this.prey.pos.y);
        noStroke();
        fill(200, 60, 40);
        circle(p.x, p.y, 6);
      }
      noStroke();
      fill(40);
      textAlign(CENTER);
      textSize(10);
      text(this.role, this.pos.x, this.pos.y - 22);
      pop();
    }
    const r = this.r_pourDessin;
    Light.shadow(this.pos.x, this.pos.y, this.heading, r * 3.2, r * 1.8);
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.heading || 0);
    noStroke();
    fill(this.traits.color);
    ellipse(-r * 1.5, 0, r * 1.4, r * 0.5); // Queue.
    ellipse(0, 0, r * 2.6, r * 1.5);
    ellipse(r * 1.2, 0, r * 1.2, r * 1.1); // Tête.
    triangle(r * 1.1, -r * 0.5, r * 1.4, -r * 0.95, r * 1.6, -r * 0.4);
    triangle(r * 1.1, r * 0.5, r * 1.4, r * 0.95, r * 1.6, r * 0.4);
    fill(30);
    circle(r * 1.85, 0, 4);
    if (this.carried) { fill('#fbf8e9'); ellipse(r * 2.2, 0, r * 1.2, r * 0.9); }
    pop();
  }
}
