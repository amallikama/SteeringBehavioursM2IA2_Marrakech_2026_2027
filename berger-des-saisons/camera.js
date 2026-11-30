// Caméra 2D (objectif B) : le monde (CONFIG.world) est plus grand que l’écran. La caméra garde un
// centre (x, y) dans le monde et un zoom ; elle suit le chien avec une zone morte, reste dans le monde
// et convertit les coordonnées de l’écran en coordonnées du monde (souris). Elle ne touche à aucune
// force : elle ne fait que transformer le dessin.
class Camera {
  constructor() {
    this.x = CONFIG.world.width / 2;
    this.y = CONFIG.world.height / 2;
    this.zoom = CONFIG.camera.zoom;
    this.moved = false; // Vrai si le centre ou le zoom a changé à la dernière image.
  }

  // Zoom minimal : le monde entier tient dans l’écran (bandes autour s’il est plus étroit).
  minZoom() { return Math.min(width / CONFIG.world.width, height / CONFIG.world.height); }

  // Demi-largeur et demi-hauteur visibles, en px du monde.
  halfView() { return [width / 2 / this.zoom, height / 2 / this.zoom]; }

  // Zoom borné, centre ramené dans le monde (centré sur un axe où le monde est plus petit que la vue).
  clamp() {
    this.zoom = constrain(this.zoom, this.minZoom(), CONFIG.camera.maxZoom);
    const [hw, hh] = this.halfView(), W = CONFIG.world.width, H = CONFIG.world.height;
    this.x = 2 * hw >= W ? W / 2 : constrain(this.x, hw, W - hw);
    this.y = 2 * hh >= H ? H / 2 : constrain(this.y, hh, H - hh);
  }

  // Place la caméra sur un point (nouvelle manche).
  centerOn(p) {
    this.x = p.x;
    this.y = p.y;
    this.clamp();
  }

  // Suivi du chien : tant qu’il reste dans la zone morte (rectangle centré, deadZone de l’écran), la
  // caméra ne bouge pas ; sinon elle rattrape une part `follow` de l’écart (indépendante des images/s).
  follow(p, dt) {
    const [hw, hh] = this.halfView(), dz = CONFIG.camera.deadZone;
    const ex = p.x - this.x, ey = p.y - this.y;
    const dx = Math.sign(ex) * Math.max(0, Math.abs(ex) - hw * dz);
    const dy = Math.sign(ey) * Math.max(0, Math.abs(ey) - hh * dz);
    const k = 1 - Math.pow(1 - CONFIG.camera.follow, dt * 60);
    const before = [this.x, this.y];
    this.x += dx * k;
    this.y += dy * k;
    this.clamp();
    this.moved = Math.abs(this.x - before[0]) + Math.abs(this.y - before[1]) > 0.01;
  }

  // Molette : zoom multiplié par wheelStep par cran, autour du point du monde sous la souris.
  zoomAt(steps, sx, sy) {
    const before = this.toWorld(sx, sy);
    this.zoom *= Math.pow(CONFIG.camera.wheelStep, steps);
    this.clamp();
    const after = this.toWorld(sx, sy);
    this.x += before.x - after.x;
    this.y += before.y - after.y;
    this.clamp();
    this.moved = true;
  }

  // Dessin dans le repère du monde entre begin() et end().
  begin() {
    push();
    translate(width / 2, height / 2);
    scale(this.zoom);
    translate(-this.x, -this.y);
  }
  end() { pop(); }

  // Point de l’écran (px du canvas) → point du monde.
  toWorld(sx, sy) {
    return createVector((sx - width / 2) / this.zoom + this.x, (sy - height / 2) / this.zoom + this.y);
  }

  // Point du monde → point de l’écran (tests, repères).
  toScreen(x, y) {
    return [(x - this.x) * this.zoom + width / 2, (y - this.y) * this.zoom + height / 2];
  }

  // Rectangle visible, en px du monde (mini-carte).
  view() {
    const [hw, hh] = this.halfView();
    return { x: this.x - hw, y: this.y - hh, w: 2 * hw, h: 2 * hh };
  }
}
