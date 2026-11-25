// Une saison décrit un niveau : nom, objectif, décor, fleurs, record et étoiles. Elle n’est pas
// un Vehicle (rien ne s’y déplace) ; les éléments animés qu’elle crée, eux, en sont.
// Les sous-classes (Spring, puis Summer, Autumn, Winter) redéfinissent ce qui les distingue.
class Season {
  constructor(settings) {
    this.settings = settings; // Entrée de CONFIG.seasons (nom, objectif, fleurs, record, étoiles…).
    this.name = settings.name;
    this.objective = settings.objective;
  }

  // Nombre de fleurs à brouter dans le pré.
  flowerCount() { return this.settings.flowerCount; }

  // Clé localStorage du meilleur temps de cette saison.
  bestTimeKey() { return this.settings.bestTimeKey; }

  // Nouvelle manche (après buildHerd) : rien par défaut.
  setup() {}

  // Une image de simulation : rien par défaut.
  update(dt) {}

  // Dessin des éléments propres à la saison, au-dessus du pré : rien par défaut.
  show() {}

  // Un mouton vient de finir une fleur : rien par défaut.
  onFlowerEaten(pos) {}

  // Victoire : tous les animaux du troupeau occupent une place dans l’enclos.
  isWon(penned, total) { return total > 0 && penned >= total; }

  // Étoiles selon le temps : 3 sous le premier seuil, 2 sous le second, 1 au-delà.
  stars(seconds) {
    const [three, two] = this.settings.stars;
    return seconds < three ? 3 : seconds < two ? 2 : 1;
  }

  // Décor immobile peint une fois dans un tampon (createGraphics) : herbe et bordure.
  drawBackground(g) {
    const p = this.settings.palette;
    g.background(p.field);
    g.noFill();
    g.stroke(p.stripes);
    g.strokeWeight(1);
    for (let x = -g.height; x < g.width; x += 48) g.line(x, 0, x + g.height, g.height);
    g.stroke(p.border);
    g.strokeWeight(2);
    g.rect(28, 28, g.width - 56, g.height - 56, 18);
    g.noStroke();
    g.fill(p.text);
    g.textSize(12);
    g.text(`${this.name.toUpperCase()}  /  ${this.objective.toUpperCase()}`, 48, g.height - 72);
  }
}
