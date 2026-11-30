// Carte illustrée du printemps : dessin validé par le propriétaire, géométrie mesurée sur l’image.
// Les polylignes servent exclusivement à placer des cercles Obstacle ; aucun pilotage ajouté.
class IllustratedValley {
  static image = null;
  constructor() {
    this.illustrated = true;
    this.scale = CONFIG.world.width / 1672;
    this.field = CONFIG.illustrated.field;
    const s = this.scale;
    this.banks = [];
    // Coordonnées source de l’image 1672 × 941. Ouvertures laissées aux deux bouts du pont.
    const lines = CONFIG.illustrated.banks;
    for (const line of lines) this.addLine(line, 10);
    // Empreintes des bâtiments et bosquets : cercles solides (mêmes avoidCorrige et collisions).
    const circles = CONFIG.illustrated.circles;
    this.features = circles.map(([x,y,r]) => new BankStone(x*s,y*s,r*s));
    this.chimneys = [[668,464],[816,370],[1014,272],[1276,348],[1408,281],[1228,500]].map(([x,y]) => [x*s,y*s]);
  }
  addLine(points, radius) {
    const s = this.scale;
    for (let i=1; i<points.length; i++) {
      const [ax,ay]=points[i-1], [bx,by]=points[i];
      const count=Math.ceil(Math.hypot(bx-ax,by-ay)/(radius*1.7));
      for (let j=0;j<count;j++) this.banks.push(new BankStone((ax+(bx-ax)*j/count)*s,(ay+(by-ay)*j/count)*s,radius*s));
    }
    const [x,y]=points[points.length-1];
    this.banks.push(new BankStone(x*s,y*s,radius*s));
  }
  obstacles() { return [...this.banks,...this.features]; }
  // Test de surface du tablier, sans modification de vitesse ni nouvelle force.
  terrainAt(pos) { return null; }
  allowsSpot(x,y) {
    // Fleurs et animaux dans la grande prairie ; le sud reste accessible par le pont.
    return x>320 && x<1060 && y>370 && y<930;
  }
  draw(g) { g.image(IllustratedValley.image,0,0,g.width,g.height); }
}
