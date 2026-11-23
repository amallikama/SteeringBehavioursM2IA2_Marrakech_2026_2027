// États de l'automate d'endurance d'une cible.
const TargetState = Object.freeze({
  NORMAL: "NORMAL",
  FUITE: "FUITE",
  EPUISEE: "EPUISEE",
  RECUPERATION: "RECUPERATION",
});

// Cible chassée par les vaisseaux. Elle erre avec wander, fuit le vaisseau le
// plus proche avec evade, rebondit sur les bords et perd un point de vie par contact.
// Ses réglages sont relus dans CONFIG.targets à chaque image.
class Target extends Vehicle {
  constructor() {
    const settings = CONFIG.targets;
    super(0, 0, color(random(160, 256), random(160, 256), random(160, 256)));
    this.r = random(settings.radiusMin, settings.radiusMax);
    this.pos.set(random(this.r, width - this.r), random(this.r, height - this.r));
    // Une vitesse signée inverse éventuellement la direction tirée au hasard.
    // Sa norme, comprise entre 0 et cruiseSpeedMax, devient la vitesse de croisière.
    const signedSpeed = random(-settings.cruiseSpeedMax, settings.cruiseSpeedMax);
    this.vel = p5.Vector.random2D().mult(signedSpeed);
    this.cruiseSpeed = Math.abs(signedSpeed);
    this.health = floor(random(settings.healthMin, settings.healthMax + 1));
    this.endurance = 1;
    this.state = TargetState.NORMAL;
    this.invulnerableTime = 0;
    this.threat = null;
    // Vrai pendant l'image où la cible passe en FUITE (déclenche l'effet sonore).
    this.startedFleeing = false;
    this.evadeBehavior = { name: "evade", target: null, weight: 1 };
    this.wanderBehavior = { name: "wander", target: null, weight: 1 };
    this.fleeingBehaviors = [this.evadeBehavior];
    this.calmBehaviors = [this.wanderBehavior];
    this.applySettings();
  }

  applySettings() {
    const settings = CONFIG.targets;
    this.detectionRadius = settings.detectionRadius;
    this.predictionFrames = settings.predictionFrames;
    this.wanderRadius = settings.wanderRadius;
    this.wanderDistance = settings.wanderDistance;
    this.wanderVariation = settings.wanderVariation;
    this.evadeBehavior.weight = settings.weights.evade;
    this.wanderBehavior.weight = settings.weights.wander;
    this.updateMovementLimits();
  }

  get fleeing() {
    return this.state === TargetState.FUITE;
  }

  get invulnerable() {
    return this.invulnerableTime > 0;
  }

  // dt est la durée de l'image en secondes (deltaTime / 1000).
  // canFlee n'est vrai que dans le scénario 3 : sinon la cible ne fait qu'errer.
  applyBehaviors(ships, dt, canFlee = true) {
    this.applySettings();
    this.invulnerableTime = Math.max(0, this.invulnerableTime - dt);
    // La menace est le vaisseau le plus proche, sans limite de distance : pendant
    // la fuite, la cible compare sa distance à la distance de sécurité (hystérésis).
    this.threat = this.findNearest(ships, Infinity);
    const distance = this.threat ? this.pos.dist(this.threat.pos) : Infinity;
    const previousState = this.state;
    this.updateState(distance, dt, canFlee);
    this.startedFleeing = previousState !== TargetState.FUITE && this.fleeing;
    this.updateMovementLimits();
    // Somme pondérée : evade pendant la fuite, wander sinon.
    this.evadeBehavior.target = this.threat;
    super.applyBehaviors(this.fleeing ? this.fleeingBehaviors : this.calmBehaviors);
  }

  // Automate d'endurance. E est normalisée dans [0, 1].
  // NORMAL       : E = 1. Un vaisseau dans le rayon de détection déclenche FUITE.
  // FUITE        : E diminue de dt / fleeDuration. E = 0 mène à EPUISEE ;
  //                la distance de sécurité atteinte mène à RECUPERATION.
  // EPUISEE      : recharge après épuisement complet, E augmente de dt / recoveryDuration.
  // RECUPERATION : recharge partielle après une fuite réussie, au même rythme.
  // Dans les deux états de recharge, la cible ne peut pas fuir avant E = 1.
  // Sans droit de fuite (scénarios 1 et 2), NORMAL ne mène plus à FUITE, et une
  // fuite en cours lors d'un changement de scénario passe en RECUPERATION.
  updateState(distance, dt, canFlee = true) {
    const settings = CONFIG.targets;
    switch (this.state) {
      case TargetState.NORMAL:
        if (canFlee && distance < this.detectionRadius) this.state = TargetState.FUITE;
        break;
      case TargetState.FUITE:
        this.endurance = Math.max(0, this.endurance - dt / settings.fleeDuration);
        if (this.endurance === 0) this.state = TargetState.EPUISEE;
        else if (!canFlee || distance >= settings.escapeDistance) this.state = TargetState.RECUPERATION;
        break;
      case TargetState.EPUISEE:
      case TargetState.RECUPERATION:
        this.endurance = Math.min(1, this.endurance + dt / settings.recoveryDuration);
        if (this.endurance === 1) this.state = TargetState.NORMAL;
        break;
    }
  }

  // La fuite augmente temporairement les limites de mouvement.
  updateMovementLimits() {
    this.maxSpeed = this.fleeing ? CONFIG.targets.fleeSpeed : this.cruiseSpeed;
    this.maxForce = this.fleeing ? CONFIG.targets.fleeForce : CONFIG.targets.cruiseForce;
  }

  update() {
    super.update();
    this.bounceEdges();
  }

  // Un contact retire un point de vie. La survivante réapparaît ailleurs et devient
  // invulnérable pendant invulnerabilityDuration secondes, ce qui évite de perdre
  // une vie à chaque image tant qu'un vaisseau la touche.
  // Retourne false si la cible était invulnérable.
  takeHit() {
    if (this.invulnerable) return false;
    this.health -= 1;
    if (this.health > 0) {
      // Les points de vie et l'endurance restants sont conservés.
      this.pos.set(random(this.r, width - this.r), random(this.r, height - this.r));
      this.vel.set(p5.Vector.random2D()).mult(this.cruiseSpeed);
      this.acc.set(0, 0);
      this.lastForce.set(0, 0);
      this.invulnerableTime = CONFIG.targets.invulnerabilityDuration;
      if (this.fleeing) this.state = TargetState.RECUPERATION;
      this.updateMovementLimits();
    }
    return true;
  }

  show() {
    push();
    // Clignotement pendant l'invulnérabilité : la phase alterne toutes les blinkPeriod s.
    if (this.invulnerable && floor(this.invulnerableTime / CONFIG.targets.blinkPeriod) % 2 === 0) {
      drawingContext.globalAlpha = 0.25;
    }
    stroke("#101923");
    strokeWeight(1.5);
    fill(this.color);
    circle(this.pos.x, this.pos.y, this.r * 2);
    noStroke();
    fill("#101923");
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(constrain(this.r * 0.65, 12, 30));
    text(this.health, this.pos.x, this.pos.y);

    // La barre appartient au dessin de la cible. Elle reste dans le canvas,
    // y compris lorsque le cercle rebondit contre le bord supérieur.
    const barWidth = Math.max(24, this.r * 1.5);
    const barX = constrain(this.pos.x - barWidth / 2, 4, width - barWidth - 4);
    const barY = constrain(this.pos.y - this.r - 12, 4, height - 10);
    fill("#101923");
    rect(barX, barY, barWidth, 7, 2);
    fill(CONFIG.targets.barColors[this.state]);
    rect(barX + 1, barY + 1, (barWidth - 2) * this.endurance, 5, 1);
    pop();
  }

  showDebug() {
    super.showDebug();
    if (this.fleeing) {
      push();
      noFill();
      stroke(CONFIG.debugColors.force);
      drawingContext.setLineDash([5, 5]);
      circle(this.pos.x, this.pos.y, CONFIG.targets.escapeDistance * 2);
      pop();
    }
  }
}
