// Pierre de berge : un Obstacle invisible (cercle solide) posé en rangée le long des rives du bras de
// la rivière, sauf au pont et au gué. Les rives sont peintes dans le décor (muret au nord, roseaux au
// sud) ; ces cercles en sont les colliders. En vision IA (calque « évitement »), on les voit.
class BankStone extends Obstacle {
  constructor(x, y, r) {
    super(x, y, r, '#7f776c');
    this.solid = true;
  }

  show() {
    if (!(Vehicle.debug && CONFIG.debugLayers.avoid)) return;
    push();
    noFill();
    stroke(232, 135, 50, 120);
    strokeWeight(1);
    circle(this.pos.x, this.pos.y, this.r * 2);
    pop();
  }
}
