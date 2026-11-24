// Joueur du scénario 5. Il hérite de Skier, lui-même sous-classe de Vehicle,
// pour partager le sprite, l'inclinaison, les traces et la gerbe des skieurs.
// Seuls sa couleur, ses réglages et la flèche qui le signale lui sont propres.
// Il est piloté par arrive vers la position de la souris.
class Player extends Skier {
  constructor(x, y) {
    super(x, y);
    this.color = CONFIG.player.color;
    this.arriveBehavior = { name: "arrive", target: null, weight: 1 };
    this.behaviors = [this.arriveBehavior];
    this.applySettings();
  }

  // Réglages de base relus dans CONFIG.player ; sketch.js applique ensuite le
  // facteur de neige profonde hors de la piste.
  applySettings() {
    const settings = CONFIG.player;
    this.maxSpeed = settings.maxSpeed;
    this.maxForce = settings.maxForce;
    this.r = settings.r;
    this.brakingRadius = settings.brakingRadius;
  }

  // Arrive (Reynolds) vers la souris : vitesse désirée réduite dans le rayon de
  // freinage, force = pilotage(vitesse désirée). Le joueur s'arrête sous le pointeur.
  applyBehaviors(mouse) {
    this.arriveBehavior.target = mouse;
    super.applyBehaviors(this.behaviors);
  }

  // Le skieur, puis une flèche magenta qui flotte au-dessus de lui. Le battement
  // vertical n'anime que le dessin.
  show() {
    super.show();
    const bob = Math.sin(millis() / 180) * 3;
    const top = this.pos.y - this.r * 2.6 + bob;
    push();
    stroke("#ffffff");
    strokeWeight(2);
    fill(this.color);
    triangle(this.pos.x - 8, top - 12, this.pos.x + 8, top - 12, this.pos.x, top);
    pop();
  }
}
