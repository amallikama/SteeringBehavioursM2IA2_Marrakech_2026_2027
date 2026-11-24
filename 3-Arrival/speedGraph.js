// Graphique de vitesse en direct (tâche 7). Ce n'est pas un élément qui se
// déplace : c'est un affichage, comme le panneau. Il ne hérite donc pas de
// Vehicle. Il garde les mesures des `duree` dernières millisecondes et trace
// une courbe par série (temps en abscisse, vitesse en ordonnée).
class SpeedGraph {
  // series : [{ nom, couleur: [r, g, b, a?] }]
  // options (tâche 14) : titre, et etiquetteMax pour remplacer la valeur de vMax.
  constructor(series, duree, options = {}) {
    this.series = series;
    this.duree = duree;
    this.titre = options.titre ?? "Vitesse (3 dernières secondes)";
    this.etiquetteMax = options.etiquetteMax ?? null;
    this.temps = []; // Instants des mesures (millis).
    this.valeurs = series.map(() => []); // Une liste de vitesses par série.
  }

  vider() {
    this.temps.length = 0;
    for (const liste of this.valeurs) liste.length = 0;
  }

  // Ajoute une mesure par série à l'instant t, puis oublie les mesures trop anciennes.
  ajouter(t, mesures) {
    this.temps.push(t);
    mesures.forEach((v, i) => this.valeurs[i].push(v));
    while (this.temps.length > 0 && this.temps[0] < t - this.duree) {
      this.temps.shift();
      for (const liste of this.valeurs) liste.shift();
    }
  }

  // Dessine le graphique dans le rectangle (x, y, l, h), axe vertical de 0 à vMax.
  show(x, y, l, h, vMax, maintenant) {
    vMax = max(vMax, 0.01);
    push();
    // Cadre et fond.
    fill(15, 23, 42, 200);
    stroke(100, 116, 139, 180);
    strokeWeight(1);
    rect(x, y, l, h, 6);

    const marge = 8;
    const gx = x + 34; // Place pour les graduations à gauche.
    const gl = l - 34 - marge;
    const gy = y + 22; // Place pour le titre en haut.
    const gh = h - 22 - 18; // Place pour la légende en bas.

    // Graduations : 0 et vMax, ligne pointillée à vMax.
    noStroke();
    fill(182, 194, 209);
    textSize(11);
    textAlign(LEFT, TOP);
    text(this.titre, x + marge, y + 5);
    textAlign(RIGHT, CENTER);
    text("0", gx - 4, gy + gh);
    text(this.etiquetteMax ?? vMax.toFixed(1), gx - 4, gy);
    stroke(100, 116, 139, 160);
    line(gx, gy + gh, gx + gl, gy + gh);
    drawingContext.setLineDash([3, 4]);
    line(gx, gy, gx + gl, gy);
    drawingContext.setLineDash([]);

    // Une courbe par série : l'instant le plus récent est à droite.
    noFill();
    strokeWeight(2);
    this.series.forEach((serie, i) => {
      stroke(serie.couleur);
      beginShape();
      for (let k = 0; k < this.temps.length; k++) {
        const px = gx + gl * (1 - (maintenant - this.temps[k]) / this.duree);
        const py = gy + gh * (1 - min(this.valeurs[i][k], vMax) / vMax);
        vertex(px, py);
      }
      endShape();
    });

    // Légende.
    noStroke();
    textAlign(LEFT, CENTER);
    let lx = gx;
    for (const serie of this.series) {
      fill(serie.couleur);
      rect(lx, y + h - 12, 14, 3);
      fill(226, 232, 240);
      text(serie.nom, lx + 18, y + h - 11);
      lx += 18 + textWidth(serie.nom) + 16;
    }
    pop();
  }
}
