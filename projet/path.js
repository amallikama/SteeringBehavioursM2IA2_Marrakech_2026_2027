// Circuit fermé suivi par les skieurs, comme un circuit de Formule 1 :
// le dernier point est relié au premier. La piste est un couloir de demi-largeur
// radius autour de la ligne centrale formée par les segments.
// Le circuit est immobile : ce n'est pas un élément animé, donc pas un Vehicle.
class Path {
  // points : sommets [x, y] dans le repère de référence (CONFIG.path.reference),
  // mis à l'échelle du canvas pour garder les proportions du tracé.
  constructor(points, reference, radius) {
    const scaleX = width / reference.width;
    const scaleY = height / reference.height;
    this.points = points.map(([x, y]) => createVector(x * scaleX, y * scaleY));
    this.radius = radius;
    // cumulative[i] : distance parcourue depuis le point 0 jusqu'au point i.
    // Le dernier segment relie points[n − 1] à points[0].
    this.cumulative = [0];
    this.segmentLengths = [];
    for (let index = 0; index < this.points.length; index++) {
      const length = p5.Vector.dist(this.points[index], this.points[(index + 1) % this.points.length]);
      this.segmentLengths.push(length);
      this.cumulative.push(this.cumulative[index] + length);
    }
    this.length = this.cumulative[this.points.length];
    this.work = createVector();
    this.projection = createVector();
    this.setStartLine(CONFIG.path.startIndex);
  }

  // Ligne de départ sur un sommet, perpendiculaire à la direction moyenne de la course.
  setStartLine(index) {
    const count = this.points.length;
    const previous = this.points[(index - 1 + count) % count];
    const next = this.points[(index + 1) % count];
    this.startPoint = this.points[index].copy();
    this.startDistance = this.cumulative[index];
    this.startTangent = p5.Vector.sub(next, previous).normalize();
  }

  get segmentCount() {
    return this.points.length;
  }

  // Projection scalaire de p sur le segment [a, b] :
  //   t = ((p − a) · (b − a)) / |b − a|², borné à [0, 1],
  //   projection = a + t × (b − a).
  // Le produit scalaire mesure la longueur de l'ombre de (p − a) sur la direction
  // du segment ; borner t garde le point projeté entre a et b.
  // Écrit le point projeté dans out et retourne t.
  projectOnSegment(point, index, out) {
    const a = this.points[index];
    const b = this.points[(index + 1) % this.points.length];
    const abx = b.x - a.x;
    const aby = b.y - a.y;
    const lengthSquared = abx * abx + aby * aby;
    let t = lengthSquared === 0 ? 0 : ((point.x - a.x) * abx + (point.y - a.y) * aby) / lengthSquared;
    t = constrain(t, 0, 1);
    out.set(a.x + abx * t, a.y + aby * t);
    return t;
  }

  // Point du circuit le plus proche de point, parmi tous les segments.
  // Écrit ce point dans out et retourne { distance, along }, où along est la
  // distance parcourue depuis le point 0 jusqu'au point projeté.
  closest(point, out) {
    let bestDistanceSquared = Infinity;
    let bestAlong = 0;
    for (let index = 0; index < this.points.length; index++) {
      const t = this.projectOnSegment(point, index, this.work);
      const distanceSquared = (point.x - this.work.x) ** 2 + (point.y - this.work.y) ** 2;
      if (distanceSquared < bestDistanceSquared) {
        bestDistanceSquared = distanceSquared;
        bestAlong = this.cumulative[index] + t * this.segmentLengths[index];
        out.set(this.work);
      }
    }
    return { distance: Math.sqrt(bestDistanceSquared), along: bestAlong };
  }

  // Point situé à la distance parcourue along. Le circuit étant fermé, along est
  // pris modulo la longueur totale : après le dernier segment, on repart du premier.
  pointAt(along, out) {
    const wrapped = ((along % this.length) + this.length) % this.length;
    let index = 0;
    while (index < this.points.length - 1 && this.cumulative[index + 1] <= wrapped) index++;
    const a = this.points[index];
    const b = this.points[(index + 1) % this.points.length];
    const t = this.segmentLengths[index] === 0 ? 0 : (wrapped - this.cumulative[index]) / this.segmentLengths[index];
    return out.set(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
  }

  // Direction unitaire de la course à la distance parcourue along.
  tangentAt(along, out) {
    const wrapped = ((along % this.length) + this.length) % this.length;
    let index = 0;
    while (index < this.points.length - 1 && this.cumulative[index + 1] <= wrapped) index++;
    const a = this.points[index];
    const b = this.points[(index + 1) % this.points.length];
    return out.set(b.x - a.x, b.y - a.y).normalize();
  }

  // Bande blanche bordée de bleu clair : le même tracé fermé est dessiné deux fois,
  // d'abord plus épais en bleu, puis en blanc. strokeJoin(ROUND) arrondit les coins.
  show() {
    const settings = CONFIG.path;
    push();
    noFill();
    strokeJoin(ROUND);
    stroke(settings.borderColor);
    strokeWeight(this.radius * 2 + settings.borderWidth * 2);
    this.traceCenterLine();
    stroke(settings.trackColor);
    strokeWeight(this.radius * 2);
    this.traceCenterLine();
    pop();
    this.showStartLine();
  }

  traceCenterLine() {
    beginShape();
    for (const point of this.points) vertex(point.x, point.y);
    endShape(CLOSE);
  }

  // Damier de départ/arrivée : deux rangées de cases en travers de la piste.
  showStartLine() {
    const size = CONFIG.path.checkerSize;
    const columns = Math.max(2, Math.round((this.radius * 2) / size));
    const cell = (this.radius * 2) / columns;
    push();
    translate(this.startPoint.x, this.startPoint.y);
    rotate(this.startTangent.heading());
    noStroke();
    for (let row = 0; row < 2; row++) {
      for (let column = 0; column < columns; column++) {
        fill((row + column) % 2 === 0 ? "#1b2430" : "#ffffff");
        rect((row - 1) * cell, -this.radius + column * cell, cell, cell);
      }
    }
    pop();
  }

  // Debug : ligne centrale en pointillés.
  showDebug() {
    push();
    noFill();
    stroke(CONFIG.debugColors.detection);
    strokeWeight(1.5);
    drawingContext.setLineDash([8, 6]);
    this.traceCenterLine();
    pop();
  }
}
