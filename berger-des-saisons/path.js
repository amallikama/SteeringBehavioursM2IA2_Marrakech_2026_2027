// copié de prof-buffa/5-3-PathFollowingComplex/path.js
// Chemin fermé : liste ordonnée de points et demi-largeur radius.
class Path {
  constructor() {
    // Rayon arbitraire de 20 (c'est la demi-largeur de la route)
    this.radius = 20;
    this.points = [];
  }

  addPoint(x, y) {
    const point = createVector(x, y);
    this.points.push(point);
  }

  display(returnFrom) { // MODIF : affichage seulement ; si returnFrom est donné, les segments qui suivent ce point (retour du chemin fermé) sont dessinés en pointillés gris.
    push();
    strokeJoin(ROUND);
    const shown = returnFrom === undefined ? this.points : this.points.slice(0, returnFrom + 1); // MODIF : affichage seulement, points du sentier visible.
    const close = returnFrom === undefined ? CLOSE : undefined; // MODIF : affichage seulement, sentier ouvert quand le retour est dessiné à part.

    // Route grise de largeur 2 * radius
    stroke(175);
    strokeWeight(this.radius * 2);
    noFill();
    beginShape();
    for (const v of shown) { // MODIF : affichage seulement (this.points sans returnFrom).
      vertex(v.x, v.y);
    }
    endShape(close); // MODIF : affichage seulement (CLOSE sans returnFrom).

    // Ligne centrale noire
    stroke(0);
    strokeWeight(1);
    noFill();
    beginShape();
    for (const v of shown) { // MODIF : affichage seulement (this.points sans returnFrom).
      vertex(v.x, v.y);
    }
    endShape(close); // MODIF : affichage seulement (CLOSE sans returnFrom).
    if (returnFrom !== undefined) { // MODIF : affichage seulement, segment de retour du chemin fermé (jamais suivi).
      drawingContext.setLineDash([4, 6]); // MODIF : affichage seulement, pointillés.
      stroke(120, 120, 120, 110); // MODIF : affichage seulement, gris discret.
      beginShape(); // MODIF : affichage seulement.
      for (let i = returnFrom; i <= this.points.length; i++) vertex(this.points[i % this.points.length].x, this.points[i % this.points.length].y); // MODIF : affichage seulement, retour jusqu’au premier point.
      endShape(); // MODIF : affichage seulement.
      drawingContext.setLineDash([]); // MODIF : affichage seulement, trait plein rétabli.
    } // MODIF : affichage seulement.
    pop();
  }
}
