// Décor fixe des circuits : ciel, montagnes enneigées, neige au sol, sapins et
// fanions. Rien n'y bouge : ce n'est donc pas un Vehicle. Le ciel, les montagnes
// et les sapins sont pré-rendus une fois ; les fanions dépendent du rayon de la
// piste et sont recalculés quand il change.
class Scenery {
  constructor(path) {
    this.path = path;
    this.flags = [];
    this.flagRadius = null;
    this.buffer = createGraphics(width, height);
    this.drawSky();
    this.drawMountains();
    this.drawGround();
    this.trees = this.placeTrees();
    // Les sapins du haut sont dessinés d'abord, ceux du bas les recouvrent.
    for (const tree of this.trees) Obstacle.drawFir(this.buffer, tree.x, tree.y, tree.size);
  }

  drawSky() {
    const settings = CONFIG.scenery;
    const context = this.buffer.drawingContext;
    const gradient = context.createLinearGradient(0, 0, 0, settings.horizon);
    gradient.addColorStop(0, settings.skyTop);
    gradient.addColorStop(1, settings.skyBottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, settings.horizon);
  }

  // Deux chaînes de montagnes : la plus lointaine, plus claire, puis la plus proche.
  // Chaque sommet porte une calotte de neige.
  drawMountains() {
    const horizon = CONFIG.scenery.horizon;
    const ranges = [
      { color: "#9db6cf", peaks: [[0, 150], [170, 85], [330, 140], [520, 70], [700, 130], [880, 60], [1060, 125], [1250, 75], [1430, 135], [1600, 90]] },
      { color: "#7b93ad", peaks: [[0, 190], [120, 140], [290, 195], [450, 120], [640, 185], [800, 130], [990, 190], [1150, 115], [1340, 180], [1500, 135], [1600, 170]] },
    ];
    const g = this.buffer;
    g.noStroke();
    for (const range of ranges) {
      g.fill(range.color);
      g.beginShape();
      g.vertex(0, horizon);
      for (const [x, y] of range.peaks) g.vertex(x * width / 1600, y * height / 900);
      g.vertex(width, horizon);
      g.endShape(CLOSE);
      g.fill(255, 255, 255, 235);
      for (let index = 1; index < range.peaks.length - 1; index++) {
        const [x, y] = range.peaks[index];
        const [previousX, previousY] = range.peaks[index - 1];
        const [nextX, nextY] = range.peaks[index + 1];
        // Calotte : 30 % de la descente vers chaque col voisin.
        const left = [x + (previousX - x) * 0.3, y + (previousY - y) * 0.3];
        const right = [x + (nextX - x) * 0.3, y + (nextY - y) * 0.3];
        g.triangle(left[0] * width / 1600, left[1] * height / 900, x * width / 1600, y * height / 900,
          right[0] * width / 1600, right[1] * height / 900);
      }
    }
  }

  drawGround() {
    const settings = CONFIG.winter;
    const horizon = CONFIG.scenery.horizon;
    const context = this.buffer.drawingContext;
    const gradient = context.createLinearGradient(0, horizon, 0, height);
    gradient.addColorStop(0, settings.pisteTop);
    gradient.addColorStop(1, settings.pisteBottom);
    context.fillStyle = gradient;
    context.fillRect(0, horizon, width, height - horizon);
  }

  // Tirage par rejet : un sapin est gardé s'il est sous l'horizon, hors de la piste
  // élargie à son rayon maximal (bordure et marge comprises) et s'il ne chevauche
  // aucun autre sapin. Les sapins restent donc hors piste quel que soit le rayon.
  placeTrees() {
    const settings = CONFIG.scenery;
    const keepOut = CONFIG.path.maxRadius + CONFIG.path.borderWidth + settings.treeMargin;
    const trees = [];
    const probe = createVector();
    const closestPoint = createVector();
    for (let attempt = 0; attempt < settings.treeAttempts && trees.length < settings.treeCount; attempt++) {
      const size = random(settings.treeSizeMin, settings.treeSizeMax);
      const x = random(size / 2, width - size / 2);
      const y = random(settings.horizon + size * 0.6, height - size * 0.5);
      // Le sapin occupe à peu près le disque de centre (x, y) et de rayon size / 2.
      probe.set(x, y);
      if (this.path.closest(probe, closestPoint).distance < keepOut + size / 2) continue;
      if (trees.some(tree => dist(x, y, tree.x, tree.y) < (tree.size + size) * 0.45)) continue;
      trees.push({ x, y, size });
    }
    return trees.sort((a, b) => a.y - b.y);
  }

  // Fanions alternés rouges et bleus, de part et d'autre de la piste, tous les
  // flagSpacing px du circuit. Un fanion qui tomberait sur la piste (côté intérieur
  // d'un virage serré) est écarté.
  computeFlags() {
    const path = this.path;
    const settings = CONFIG.scenery;
    const offset = path.radius + CONFIG.path.borderWidth + 6;
    const point = createVector();
    const tangent = createVector();
    const probe = createVector();
    const closestPoint = createVector();
    this.flags = [];
    let colorIndex = 0;
    for (let along = 0; along < path.length; along += settings.flagSpacing) {
      path.pointAt(along, point);
      path.tangentAt(along, tangent);
      for (const side of [-1, 1]) {
        // La hampe monte de 16 px : sous la piste, sa base est reculée d'autant
        // pour que le fanion ne recouvre pas la bande.
        for (const extra of [0, 18]) {
          const distance = offset + extra;
          probe.set(point.x - tangent.y * distance * side, point.y + tangent.x * distance * side);
          const baseClear = path.closest(probe, closestPoint).distance >= offset - 1;
          probe.y -= 16;
          const topClear = path.closest(probe, closestPoint).distance >= offset - 1;
          probe.y += 16;
          if (baseClear && topClear) {
            this.flags.push({ x: probe.x, y: probe.y, color: settings.flagColors[colorIndex++ % 2] });
            break;
          }
        }
      }
    }
    this.flagRadius = path.radius;
  }

  showBackground() {
    image(this.buffer, 0, 0);
  }

  showFlags() {
    if (this.flagRadius !== this.path.radius) this.computeFlags();
    push();
    for (const flag of this.flags) {
      stroke("#4a3b2a");
      strokeWeight(1.5);
      line(flag.x, flag.y, flag.x, flag.y - 16);
      noStroke();
      fill(flag.color);
      triangle(flag.x, flag.y - 16, flag.x + 10, flag.y - 12.5, flag.x, flag.y - 9);
    }
    pop();
  }
}
