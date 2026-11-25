// Le mouton choisit et combine les méthodes de Vehicle, sans réécrire le flocking.
// Étape 2 : il suit le bélier (leader following de Reynolds) et rejoint une place dans l’enclos.
// Étape 3 : il évite les obstacles (avoidCorrige du dossier 6) et broute les fleurs quand il est calme.
class Sheep extends Vehicle {
  constructor(x, y, dog, flock, leader = null) {
    super(x, y);
    this.dog = dog;
    this.flock = flock; // Référence au tableau de tout le troupeau, conservée quand l’effectif change.
    this.leader = leader; // Le bélier suivi ; null pour le bélier lui-même et les agneaux.
    this.r_pourDessin = CONFIG.sheep.radius;
    // Rayon d’évitement propre à l’espèce (paramètre) ; zone = r / 2 comme dans le dossier 6.
    this.r = CONFIG.sheep.avoidRadius;
    this.largeurZoneEvitementDevantVaisseau = this.r / 2;
    this.maxSpeed = CONFIG.sheep.maxSpeed;
    this.maxForce = CONFIG.sheep.maxForce;
    this.perceptionRadius = CONFIG.sheep.perceptionRadius;
    this.vel = p5.Vector.random2D().mult(CONFIG.sheep.initialSpeed);
    this.heading = this.vel.heading();
    this.fear = 0;
    // Case visée dans la formation du leader : getFormationSlot(0, 1.5) est la place unique
    // juste derrière le bélier (rang 0, colonne centrale des 4 colonnes du professeur).
    this.row = 0;
    this.col = 1.5;
    // Forces calculées une fois par image par la règle du soldat, lues par le gestionnaire.
    this.followLeaderForce = createVector(0, 0);
    this.evadeFrontForce = createVector(0, 0);
    this.penned = false; // Vrai une fois l’animal entré dans l’enclos.
    this.place = null; // Place attribuée dans l’enclos (p5.Vector).
    this.canGraze = true; // Le bélier et les agneaux ne broutent pas.
    this.flower = null; // Fleur choisie pour brouter.
    this.grazeTime = 0; // Secondes passées à brouter la fleur.
    this.seekTime = 0; // Secondes passées à rejoindre la fleur.
    const w = CONFIG.flockWeights;
    this.behaviors.add('separation', () => this.separation(this.flock), w.separation);
    this.behaviors.add('align', () => this.align(this.flock), w.align);
    this.behaviors.add('cohesion', () => this.cohesion(this.flock), w.cohesion);
    this.behaviors.add('flee', () => this.fleeDog(), w.flee);
    this.behaviors.add('boundaries',
      () => this.boundaries(0, 0, width, height, CONFIG.boundariesDistance), w.boundaries);
    this.behaviors.add('followLeader', () => this.followLeaderForce, w.followLeader);
    this.behaviors.add('evadeFront', () => this.evadeFrontForce, w.evadeFront);
    this.behaviors.add('place', () => this.arrive(this.place, 0), w.place);
    // obstacles : tableau global du sketch (piquets, buissons des coins, obstacles du joueur).
    this.behaviors.add('avoid', () => this.avoidCorrige(obstacles), w.avoid);
    this.behaviors.add('graze', () => this.arrive(this.flower.pos, 0), w.graze);
    this.behaviors.deactivate('flee');
    this.behaviors.deactivate('graze');
    this.behaviors.deactivate('evadeFront');
    this.behaviors.deactivate('place');
    if (!leader) this.behaviors.deactivate('followLeader');
  }

  // Paramètres de l’espèce ; le bélier et l’agneau renvoient les leurs.
  settings() { return CONFIG.sheep; }

  // Sélection d’action de Reynolds, avant tout calcul de force de l’image :
  // menace dans R => activer flee ; calme => brouter une fleur proche ; sinon suivre le bélier.
  prepare(dt = 0) {
    const s = this.settings();
    this.maxSpeed = s.maxSpeed;
    this.maxForce = s.maxForce;
    this.perceptionRadius = CONFIG.sheep.perceptionRadius;
    if (this.penned) return; // Dans l’enclos, seul le comportement « place » reste actif.
    const dx = this.pos.x - this.dog.pos.x;
    const dy = this.pos.y - this.dog.pos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    this.fear = Math.max(0, 1 - distance / CONFIG.sheep.fearRadius);
    this.behaviors[this.fear > 0 ? 'activate' : 'deactivate']('flee');
    this.updateGrazing(dt);
    if (this.flower) {
      // Commutation : il quitte le suivi du bélier pour brouter.
      this.behaviors.activate('graze');
      if (this.behaviors.getBehavior('followLeader')) this.behaviors.deactivate('followLeader').deactivate('evadeFront');
      return;
    }
    this.behaviors.deactivate('graze');
    if (!this.leader) return;
    if (this.leader.penned && !CONFIG.sheep.followPennedLeader) {
      // Solution de secours : le bélier est rentré, on ne vise plus sa place ; le chien ramène le reste.
      this.behaviors.deactivate('followLeader').deactivate('evadeFront');
      return;
    }
    this.leaderFollowing(this.leader);
  }

  // Broutage : choisir la fleur libre la plus proche dans le rayon, la rejoindre (arrive),
  // la brouter grazeSeconds une fois assez près, puis elle repousse ailleurs.
  updateGrazing(dt) {
    const f = CONFIG.flower;
    if (!this.canGraze || this.fear > 0) { this.releaseFlower(); return; }
    if (!this.flower) {
      let best = null;
      let bestDistance = f.radius;
      for (const flower of flowers) {
        if (flower.claimedBy) continue;
        const d = this.pos.dist(flower.pos);
        if (d < bestDistance) { bestDistance = d; best = flower; }
      }
      if (!best) return;
      this.flower = best;
      best.claimedBy = this;
      this.grazeTime = 0;
      this.seekTime = 0;
    }
    if (this.pos.dist(this.flower.pos) < f.eatDistance) {
      this.grazeTime += dt;
      this.flower.progress = Math.min(1, this.grazeTime / f.grazeSeconds);
      if (this.grazeTime >= f.grazeSeconds) {
        this.flower.regrow(freeFlowerSpot());
        this.flower = null;
      }
    } else {
      this.seekTime += dt;
      if (this.seekTime > f.giveUpSeconds) this.releaseFlower(); // Fleur inaccessible : abandon.
    }
  }

  // Rend la fleur choisie (peur, entrée dans l’enclos, abandon).
  releaseFlower() {
    if (!this.flower) return;
    this.flower.claimedBy = null;
    this.flower.progress = 0;
    this.flower = null;
  }

  // flee du dossier 1, inchangé, multiplié par la peur = 1 − distance / R.
  // Le poids global de fuite est appliqué ensuite par BehaviorManager.
  fleeDog() {
    return this.flee(this.dog.pos).mult(this.fear); // MODIF : force proportionnelle à la proximité du chien, demandée par le propriétaire ; absente du code du professeur.
  }

  // copié de prof-buffa/3-Arrival/cockroachSoldier.js (applyBehaviors)
  // Reynolds, leader following : fuir le cercle devant le leader si on y est, sinon arrive
  // sur la place derrière lui. Les branches serpent et arrêt du leader ne servent pas ici
  // (pas de serpent, le bélier ne s’arrête jamais) mais restent identiques au cours.
  leaderFollowing(leader, snakeHead = null) { // MODIF : nom distinct ; choisit le comportement actif au lieu d’appliquer la force.
    if (!leader) {
      return;
    }

    // Priorité 1 : fuir la tête du serpent si elle s'approche dans le rayon de détection (sans changer maxSpeed)
    if (snakeHead) {
      const sdx = snakeHead.pos.x - this.pos.x;
      const sdy = snakeHead.pos.y - this.pos.y;
      if (sdx * sdx + sdy * sdy <= this.snakeDetectionRadius * this.snakeDetectionRadius) {
        const fleeSnakeForce = this.flee(snakeHead.pos);
        this.applyForce(fleeSnakeForce);
        return;
      }
    }

    // Si le leader s'arrête, toute la formation s'arrête
    if (leader.isHalted) {
      this.vel.set(0, 0);
      this.acc.set(0, 0);
      return;
    }

    // Règle Leader Following : fuir la zone devant le leader si on s'y trouve
    const frontCenter = leader.getFrontExclusionCenter();
    const dx = this.pos.x - frontCenter.x;
    const dy = this.pos.y - frontCenter.y;
    const frontRadiusSq = leader.frontZoneRadius * leader.frontZoneRadius;

    if (dx * dx + dy * dy < frontRadiusSq) {
      const fleeForce = this.flee(frontCenter);
      fleeForce.mult(1.6);
      this.evadeFrontForce = fleeForce; // MODIF : force mémorisée puis retournée au BehaviorManager, au lieu de applyForce.
      this.behaviors.activate('evadeFront').deactivate('followLeader'); // MODIF : commutation de comportements au lieu d’appliquer la force.
      return;
    }

    // Sinon, rejoindre sa case dans la formation 4x4 derrière le leader
    const slotPos = leader.getFormationSlot(this.row, this.col);
    if (
      Math.abs(slotPos.x - this.pos.x) < 1.5 &&
      Math.abs(slotPos.y - this.pos.y) < 1.5 &&
      leader.isHalted &&
      this.vel.magSq() < 0.04
    ) {
      this.vel.set(0, 0);
      this.acc.set(0, 0);
      return;
    }

    const arriveForce = this.arrive(slotPos, 0);
    this.followLeaderForce = arriveForce; // MODIF : force mémorisée puis retournée au BehaviorManager, au lieu de applyForce.
    this.behaviors.activate('followLeader').deactivate('evadeFront'); // MODIF : commutation de comportements au lieu d’appliquer la force.
  }

  // Commutation à l’entrée de l’enclos : tous les comportements s’éteignent sauf « place »,
  // un arrive (dossier 3) vers la place attribuée. L’animal ne ressort plus.
  enterEnclosure(place) {
    this.releaseFlower();
    this.penned = true;
    this.place = place;
    this.fear = 0;
    for (const behavior of this.behaviors.entries.values()) {
      if (behavior.name === 'place') this.behaviors.activate('place');
      else if (behavior.active) this.behaviors.deactivate(behavior.name);
    }
  }

  // Vision IA : le troupeau est l’état par défaut, sans étiquette. On écrit « fuite » (chien),
  // « écart » (cercle devant le bélier) ou « broute » seulement quand cette force pondérée domine.
  debugLabels() {
    let dominant = null;
    let best = 0;
    for (const [name, force] of this.behaviors.lastForces) {
      if (force.magSq() > best) { best = force.magSq(); dominant = name; }
    }
    const label = { flee: 'fuite', evadeFront: 'écart', graze: 'broute' }[dominant];
    return label ? [label] : [];
  }

  // Formes simples vues du dessus ; le cap provient de la simulation uniquement.
  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.heading);
    const r = this.r_pourDessin;
    noStroke();
    fill(45, 55, 32, 28);
    ellipse(1, 3, r * 2.9, r * 2);
    fill('#43483a');
    ellipse(-r * 0.3, -r * 0.65, 5, 7);
    ellipse(-r * 0.3, r * 0.65, 5, 7);
    fill('#fbf8e9');
    ellipse(-r * 0.1, 0, r * 2.5, r * 1.9);
    circle(-r * 0.7, -r * 0.45, r);
    circle(-r * 0.7, r * 0.45, r);
    circle(r * 0.25, -r * 0.45, r);
    circle(r * 0.25, r * 0.45, r);
    fill('#454c3e');
    ellipse(r, 0, r * 1.1, r * 0.85);
    ellipse(r * 0.7, -r * 0.48, 4, 7);
    ellipse(r * 0.7, r * 0.48, 4, 7);
    fill('#fffaf1');
    circle(r * 1.2, -r * 0.18, 2);
    circle(r * 1.2, r * 0.18, 2);
    pop();
  }
}
