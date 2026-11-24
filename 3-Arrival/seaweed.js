// Touffe d'algues (tâche 15). Immobile mais animée (elle ondule) : c'est un
// Vehicle de vitesse nulle, ancré sur le sable en pos. Un poisson dont le
// centre est dans sa zone (largeur × hauteur au-dessus de l'ancre) est caché :
// les requins ne le voient pas (exclu de poissonLePlusProche).
class Seaweed extends Vehicle {
  constructor(x, y, largeur, hauteur) {
    super(x, y);
    this.largeur = largeur;
    this.hauteur = hauteur;
    // Une tige par 12 px de largeur, chacune avec sa hauteur et sa phase.
    this.tiges = [];
    const n = max(3, floor(largeur / 12));
    for (let i = 0; i < n; i++) {
      this.tiges.push({
        dx: map(i, 0, n - 1, -largeur / 2, largeur / 2) + random(-4, 4),
        h: hauteur * random(0.7, 1),
        phase: random(TWO_PI),
        vert: random(110, 170),
      });
    }
  }

  // Vrai si le centre du poisson est dans la touffe.
  cache(poisson) {
    return abs(poisson.pos.x - this.pos.x) < this.largeur / 2
      && poisson.pos.y < this.pos.y
      && poisson.pos.y > this.pos.y - this.hauteur;
  }

  show() {
    const t = millis() * 0.0015;
    push();
    noFill();
    strokeCap(ROUND);
    for (const tige of this.tiges) {
      stroke(30, tige.vert, 70, 215);
      strokeWeight(7);
      beginShape();
      // Ondulation : décalage horizontal qui croît avec la hauteur (le pied est fixe).
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        const y = this.pos.y - u * tige.h;
        const x = this.pos.x + tige.dx + 14 * u * u * sin(t * 2 + tige.phase + u * 3);
        curveVertex(x, y);
        if (k === 0 || k === 8) curveVertex(x, y); // Extrémités doublées pour curveVertex.
      }
      endShape();
    }
    pop();
    if (Vehicle.debug) {
      // Zone de cachette.
      push();
      noFill();
      stroke(120, 255, 140, 150);
      drawingContext.setLineDash([4, 6]);
      rect(this.pos.x - this.largeur / 2, this.pos.y - this.hauteur, this.largeur, this.hauteur);
      pop();
    }
  }
}
