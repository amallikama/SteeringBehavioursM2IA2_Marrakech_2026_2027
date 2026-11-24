// Skieur : apparence des vaisseaux. Le déplacement reste celui de Vehicle,
// piloté par les steering behaviors ; seuls le dessin, l'inclinaison, les traces
// et l'émission de la gerbe sont propres au skieur.
class Skier extends Vehicle {
  // Une variante rastérisée du sprite par couleur de la palette, préparée dans
  // setup() (voir Skier.prepareSprites). Variante absente : forme géométrique.
  static sprites = [];

  // Recolore la veste du SVG pour chaque couleur de la palette, puis rastérise
  // chaque variante une fois dans un p5.Graphics. Le chargement de chaque image
  // est asynchrone : en attendant, le skieur est dessiné en forme géométrique.
  static prepareSprites(svgText) {
    Skier.sprites = [];
    if (!svgText) return;
    const { jacket, arms, outline } = CONFIG.skier.spriteColors;
    CONFIG.skier.palette.forEach((tone, index) => {
      const svg = svgText
        .replaceAll(jacket, tone)
        .replaceAll(arms, Skier.shade(tone, 0.85))
        .replaceAll(outline, Skier.shade(tone, 0.6));
      const image = new Image();
      image.onload = () => {
        const buffer = createGraphics(256, 128);
        buffer.pixelDensity(1);
        buffer.drawingContext.drawImage(image, 0, 0, 256, 128);
        Skier.sprites[index] = buffer;
      };
      image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  // Assombrit une couleur #rrggbb d'un facteur dans [0, 1].
  static shade(hex, factor) {
    const value = parseInt(hex.slice(1), 16);
    const channel = shift => Math.round(((value >> shift) & 255) * factor).toString(16).padStart(2, "0");
    return `#${channel(16)}${channel(8)}${channel(0)}`;
  }

  constructor(x, y, colorIndex = 0) {
    const palette = CONFIG.skier.palette;
    super(x, y, palette[colorIndex % palette.length]);
    this.colorIndex = colorIndex % palette.length;
    this.lean = 0;
    this.lastHeading = 0;
    this.lateralForce = 0;
    this.longitudinalForce = 0;
    // Traces en tampon circulaire : par point [xGauche, yGauche, xDroite, yDroite, t].
    const settings = CONFIG.skier;
    this.trackCapacity = Math.ceil(settings.trackLifetime / settings.trackInterval) + 2;
    this.track = new Float32Array(this.trackCapacity * 5);
    this.trackStart = 0;
    this.trackCount = 0;
    this.lastTrackTime = -Infinity;
  }

  get heading() {
    if (this.vel.magSq() > 0.0025) this.lastHeading = this.vel.heading();
    return this.lastHeading;
  }

  // Décomposition de la force de pilotage appliquée dans le repère du skieur,
  // avec u = unitaire(vel) : longitudinale = f · u, latérale = u × f.
  // Une latérale forte signale un virage, une longitudinale négative un freinage.
  updateSteeringComponents() {
    const speed = this.vel.mag();
    if (speed < 1e-6) {
      this.lateralForce = 0;
      this.longitudinalForce = 0;
      return;
    }
    const ux = this.vel.x / speed;
    const uy = this.vel.y / speed;
    this.longitudinalForce = this.lastForce.x * ux + this.lastForce.y * uy;
    this.lateralForce = ux * this.lastForce.y - uy * this.lastForce.x;
  }

  // Gerbe : virage serré ou freinage dont l'intensité, rapportée à maxForce,
  // dépasse le seuil, à condition d'aller assez vite pour soulever la neige.
  get carvingRatio() {
    if (this.maxForce === 0 || this.vel.mag() < CONFIG.spray.minSpeed) return 0;
    return Math.max(Math.abs(this.lateralForce), -this.longitudinalForce) / this.maxForce;
  }

  // Vitesse d'un grain de la gerbe : à l'opposé de la force (vers l'extérieur du
  // virage, ou vers l'avant au freinage), plus une part de la vitesse du skieur.
  emitSpray(particles) {
    const settings = CONFIG.spray;
    const force = this.lastForce;
    const magnitude = force.mag() || 1;
    const heading = this.heading;
    const tailX = this.pos.x - cos(heading) * this.r;
    const tailY = this.pos.y - sin(heading) * this.r;
    for (let index = 0; index < settings.perFrame && particles.length < settings.maxParticles; index++) {
      const speed = random(settings.speedMin, settings.speedMax);
      const spread = random(-0.6, 0.6);
      const dirX = -force.x / magnitude;
      const dirY = -force.y / magnitude;
      const vx = (dirX * cos(spread) - dirY * sin(spread)) * speed + this.vel.x * 0.4;
      const vy = (dirX * sin(spread) + dirY * cos(spread)) * speed + this.vel.y * 0.4;
      particles.push(new SnowParticle(tailX + random(-3, 3), tailY + random(-3, 3), vx, vy));
    }
  }

  // Les traces enregistrent la position des deux skis toutes les trackInterval s.
  // Elles appartiennent au dessin du skieur, comme la barre d'endurance d'une cible.
  recordTrack(now) {
    const settings = CONFIG.skier;
    const lifetime = settings.trackLifetime;
    while (this.trackCount > 0 && now - this.track[this.trackStart * 5 + 4] > lifetime) {
      this.trackStart = (this.trackStart + 1) % this.trackCapacity;
      this.trackCount--;
    }
    if (now - this.lastTrackTime < settings.trackInterval || this.vel.magSq() < 0.04) return;
    this.lastTrackTime = now;
    const heading = this.heading;
    const offset = this.r * settings.trackSpacing;
    const px = -sin(heading) * offset;
    const py = cos(heading) * offset;
    if (this.trackCount === this.trackCapacity) {
      this.trackStart = (this.trackStart + 1) % this.trackCapacity;
      this.trackCount--;
    }
    const slot = ((this.trackStart + this.trackCount) % this.trackCapacity) * 5;
    this.track[slot] = this.pos.x + px;
    this.track[slot + 1] = this.pos.y + py;
    this.track[slot + 2] = this.pos.x - px;
    this.track[slot + 3] = this.pos.y - py;
    this.track[slot + 4] = now;
    this.trackCount++;
  }

  // Deux lignes parallèles dont l'opacité décroît avec l'âge. Les segments sont
  // regroupés par paliers d'opacité pour limiter les appels à stroke().
  // Un saut de plus de 60 px (passage d'un bord à l'autre) coupe la trace.
  showTracks(now) {
    this.recordTrack(now);
    if (this.trackCount < 2) return;
    const settings = CONFIG.skier;
    const [red, green, blue] = settings.trackColor;
    const context = drawingContext;
    context.save();
    context.lineWidth = 1.4;
    context.lineCap = "round";
    for (let side = 0; side < 4; side += 2) {
      let band = -1;
      context.beginPath();
      for (let index = 1; index < this.trackCount; index++) {
        const previous = ((this.trackStart + index - 1) % this.trackCapacity) * 5;
        const current = ((this.trackStart + index) % this.trackCapacity) * 5;
        const x0 = this.track[previous + side];
        const y0 = this.track[previous + side + 1];
        const x1 = this.track[current + side];
        const y1 = this.track[current + side + 1];
        if (Math.abs(x1 - x0) > 60 || Math.abs(y1 - y0) > 60) continue;
        const life = 1 - (now - this.track[current + 4]) / settings.trackLifetime;
        const nextBand = Math.ceil(Math.max(0, life) * 8);
        if (nextBand !== band) {
          if (band > 0) context.stroke();
          band = nextBand;
          context.beginPath();
          context.strokeStyle = `rgba(${red}, ${green}, ${blue}, ${(band / 8) * settings.trackAlpha})`;
        }
        context.moveTo(x0, y0);
        context.lineTo(x1, y1);
      }
      if (band > 0) context.stroke();
    }
    context.restore();
  }

  // Inclinaison : la cible vaut maxLean × latérale / maxForce, bornée à ±maxLean,
  // et le dessin la rejoint progressivement. Vue de dessus, elle se traduit par une
  // rotation supplémentaire vers l'intérieur du virage et une compression latérale
  // qui simule la bascule du corps.
  show() {
    const settings = CONFIG.skier;
    const ratio = this.maxForce > 0 ? constrain(this.lateralForce / this.maxForce, -1, 1) : 0;
    this.lean = lerp(this.lean, ratio * settings.maxLean, settings.leanSmoothing);
    const length = this.r * settings.lengthFactor;
    const breadth = this.r * settings.widthFactor;
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.heading + this.lean);
    scale(1, 1 - Math.abs(this.lean) * 0.6);
    const sprite = Skier.sprites[this.colorIndex];
    if (sprite) {
      imageMode(CENTER);
      image(sprite, 0, 0, length, breadth);
    } else {
      this.showFallback(length, breadth);
    }
    pop();
  }

  // Forme de secours si le sprite n'a pas pu être chargé : skis, bâtons, corps, casque.
  showFallback(length, breadth) {
    const ski = breadth * 0.1;
    strokeWeight(Math.max(1, ski * 0.5));
    stroke("#3a4552");
    line(0, -breadth * 0.22, -length * 0.3, -breadth * 0.38);
    line(0, breadth * 0.22, -length * 0.3, breadth * 0.38);
    noStroke();
    fill("#1f5fa8");
    rect(-length / 2, -breadth * 0.2 - ski / 2, length, ski, ski / 2);
    rect(-length / 2, breadth * 0.2 - ski / 2, length, ski, ski / 2);
    fill(this.color);
    ellipse(-length * 0.06, 0, breadth * 0.48, breadth * 0.42);
    fill("#ffd23f");
    circle(length * 0.04, 0, breadth * 0.27);
  }
}
