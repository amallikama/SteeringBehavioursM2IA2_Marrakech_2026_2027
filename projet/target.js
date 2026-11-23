class Target extends Vehicle {
  constructor() {
    super(0, 0, color(random(160, 256), random(160, 256), random(160, 256)));
    this.r = random(10, 100);
    this.pos.set(random(this.r, width - this.r), random(this.r, height - this.r));
    // Une vitesse signée inverse éventuellement la direction tirée au hasard.
    // Sa norme reste comprise entre 0 et 7 pixels par image.
    const signedSpeed = random(-7, 7);
    this.vel = p5.Vector.random2D().mult(signedSpeed);
    this.cruiseSpeed = Math.abs(signedSpeed);
    this.cruiseForce = 0.15;
    this.detectionRadius = 100;
    this.escapeDistance = 300;
    this.fleeSpeed = 12;
    this.fleeForce = 0.8;
    this.health = floor(random(5, 11));
    this.endurance = 1;
    this.fleeDuration = 2;
    this.recoveryDuration = 1;
    this.fleeing = false;
    this.recovering = false;
    this.fleeBehavior = { name: "flee", target: null, weight: 1 };
    this.behaviors = [this.fleeBehavior];
    this.updateMovementLimits();
  }

  applyBehaviors(ships, elapsedSeconds) {
    // La menace la plus proche est réévaluée tant que la cible fuit, même après
    // la sortie du rayon initial, jusqu'à la distance de sécurité (hystérésis).
    const nearestShip = this.findNearest(ships, Infinity);
    const distance = nearestShip ? this.pos.dist(nearestShip.pos) : Infinity;

    if (this.recovering) {
      this.endurance = Math.min(1, this.endurance + elapsedSeconds / this.recoveryDuration);
      this.recovering = this.endurance < 1;
    } else {
      if (this.fleeing && distance >= this.escapeDistance) {
        this.fleeing = false;
        this.recovering = this.endurance < 1;
      }
      if (!this.fleeing && !this.recovering && distance < this.detectionRadius) {
        this.fleeing = true;
      }
      if (this.fleeing) {
        this.endurance = Math.max(0, this.endurance - elapsedSeconds / this.fleeDuration);
        if (this.endurance === 0) {
          this.fleeing = false;
          this.recovering = true;
        }
      }
    }

    this.updateMovementLimits();
    this.lastForce.set(0, 0);
    if (this.fleeing) {
      // La combinaison spécifique réutilise flee de Vehicle, donc -u - vel.
      this.fleeBehavior.target = nearestShip.pos;
      super.applyBehaviors(this.behaviors);
    }
  }

  updateMovementLimits() {
    this.maxSpeed = this.fleeing ? this.fleeSpeed : this.cruiseSpeed;
    this.maxForce = this.fleeing ? this.fleeForce : this.cruiseForce;
  }

  update() {
    super.update();
    this.bounceEdges();
  }

  takeHit() {
    this.health -= 1;
    if (this.health > 0) {
      // Le déplacement après impact conserve les points de vie et l'endurance
      // restants. La cible reprend sa vitesse de croisière dans une autre direction.
      this.pos.set(random(this.r, width - this.r), random(this.r, height - this.r));
      this.vel.set(p5.Vector.random2D()).mult(this.cruiseSpeed);
      this.acc.set(0, 0);
      this.lastForce.set(0, 0);
      this.fleeing = false;
      this.recovering = this.endurance < 1;
      this.updateMovementLimits();
    }
  }

  show() {
    push();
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
    fill(this.recovering ? "#f8be65" : "#2fe0b4");
    rect(barX + 1, barY + 1, (barWidth - 2) * this.endurance, 5, 1);
    pop();
  }

  showDebug() {
    super.showDebug();
    if (this.fleeing) {
      push();
      noFill();
      stroke("#f8be65");
      drawingContext.setLineDash([5, 5]);
      circle(this.pos.x, this.pos.y, this.escapeDistance * 2);
      pop();
    }
  }
}
