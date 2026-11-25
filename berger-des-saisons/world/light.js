// Lumière de la saison : direction et intensité des ombres portées au sol, lues dans
// CONFIG.seasons.<saison>.shadow (décalage dx, dy, opacité, couleur). Ce n’est pas un Vehicle :
// rien ne s’y déplace, c’est un utilitaire de dessin partagé par tous les animaux et obstacles.
// L’ombre est décalée dans le repère du pré (même direction pour tous), puis tournée selon le cap.
class Light {
  // Ombre d’été par défaut, si aucune saison n’est encore choisie.
  static DEFAULT = { dx: 2, dy: 4, alpha: 35, color: [45, 55, 32] };

  // Ellipse d’ombre de largeur w et hauteur h sous le point (x, y), orientée selon heading.
  static shadow(x, y, heading, w, h) {
    const s = (typeof season !== 'undefined' && season && season.settings.shadow) || Light.DEFAULT;
    push();
    noStroke();
    fill(s.color[0], s.color[1], s.color[2], s.alpha);
    translate(x + s.dx, y + s.dy);
    rotate(heading || 0);
    ellipse(0, 0, w, h);
    pop();
  }
}
