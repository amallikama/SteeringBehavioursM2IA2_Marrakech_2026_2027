import * as THREE from 'three';
import { U } from './world3d.js';
import { textSprite } from './animals3d.js';
// Effets d’affichage : météo (pétales, feuilles, pluie, neige), fumée des cheminées et vision IA au sol.
// Les particules sont du décor : elles ne touchent jamais la simulation. La vision IA dessine, en lignes
// Three.js, les forces que la simulation a déjà calculées (BehaviorManager.lastForces), les vecteurs
// « ahead » d’avoidCorrige et les colliders en cercle.

function dotTexture(soft = true) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(soft ? 0.5 : 0.8, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export class Weather {
  constructor(scene) { this.scene = scene; this.points = null; this.rain = null; this.kind = null; }
  setSeason(key) {
    this.dispose();
    this.kind = { spring: 'petals', summer: 'pollen', autumn: 'leaves', winter: 'snow' }[key];
    const n = { petals: 500, pollen: 160, leaves: 450, snow: 2200 }[this.kind];
    const color = { petals: '#f6b7cb', pollen: '#fff1a6', leaves: '#d5752b', snow: '#ffffff' }[this.kind];
    const size = { petals: 0.16, pollen: 0.08, leaves: 0.2, snow: 0.13 }[this.kind];
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 70; pos[i * 3 + 1] = Math.random() * 18; pos[i * 3 + 2] = (Math.random() - 0.5) * 70; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.points = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: dotTexture(), transparent: true, depthWrite: false, opacity: 0.9 }));
    this.points.frustumCulled = false; this.scene.add(this.points);
    this.phase = new Float32Array(n).map(() => Math.random() * 6.28);
    if (key === 'autumn') { // Pluie fine : segments qui tombent.
      const m = 900, rp = new Float32Array(m * 6);
      for (let i = 0; i < m; i++) { const x = (Math.random() - 0.5) * 70, y = Math.random() * 20, z = (Math.random() - 0.5) * 70; rp.set([x, y, z, x + 0.03, y - 0.5, z], i * 6); }
      const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
      this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#b6c6d6', transparent: true, opacity: 0.45 }));
      this.rain.frustumCulled = false; this.scene.add(this.rain);
    }
  }
  dispose() {
    for (const o of [this.points, this.rain]) if (o) { this.scene.remove(o); o.geometry.dispose(); }
    this.points = this.rain = null;
  }
  // Les particules suivent la caméra (boîte de 70 m) ; le vent de l’hiver pousse la neige.
  update(dt, time, center, wind) {
    if (!this.points) return;
    const p = this.points.geometry.attributes.position, a = p.array, n = p.count;
    const fall = { petals: 0.6, pollen: 0.05, leaves: 0.9, snow: 1.2 }[this.kind];
    const wx = wind ? wind.x * 60 : 0.3, wz = wind ? wind.y * 60 : 0.1;
    for (let i = 0; i < n; i++) {
      const ph = this.phase[i];
      a[i * 3] += (Math.sin(time * 1.3 + ph) * 0.5 + wx) * dt;
      a[i * 3 + 1] -= fall * dt * (this.kind === 'pollen' ? Math.sin(time + ph) * 4 : 1);
      a[i * 3 + 2] += (Math.cos(time * 0.9 + ph) * 0.4 + wz) * dt;
      if (a[i * 3 + 1] < 0) a[i * 3 + 1] += 18;
      if (a[i * 3 + 1] > 18) a[i * 3 + 1] -= 18;
      const dx = a[i * 3] - center.x, dz = a[i * 3 + 2] - center.z;
      if (dx > 35) a[i * 3] -= 70; else if (dx < -35) a[i * 3] += 70;
      if (dz > 35) a[i * 3 + 2] -= 70; else if (dz < -35) a[i * 3 + 2] += 70;
    }
    p.needsUpdate = true;
    if (this.rain) {
      const r = this.rain.geometry.attributes.position.array;
      for (let i = 0; i < r.length; i += 6) {
        r[i + 1] -= 14 * dt; r[i + 4] -= 14 * dt;
        if (r[i + 4] < 0) { const x = center.x + (Math.random() - 0.5) * 70, z = center.z + (Math.random() - 0.5) * 70; r.set([x, 20, z, x + 0.03, 19.5, z], i); }
      }
      this.rain.geometry.attributes.position.needsUpdate = true;
    }
  }
}

// Fumée des cheminées : bouffées (sprites) qui montent, grossissent et pâlissent.
export class Smoke {
  constructor(scene) { this.scene = scene; this.puffs = []; this.tex = dotTexture(); this.sources = []; this.timer = 0; }
  setSources(list) {
    for (const p of this.puffs) this.scene.remove(p.sprite);
    this.puffs = []; this.sources = list;
  }
  update(dt, wind) {
    this.timer += dt;
    if (this.timer > 0.25 && this.sources.length) {
      this.timer = 0;
      for (const s of this.sources) {
        if (this.puffs.length > 260) break;
        const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, color: '#d8d5cf', transparent: true, opacity: 0.55, depthWrite: false }));
        sprite.position.set(s.x, s.y, s.z); sprite.scale.setScalar(0.4);
        this.scene.add(sprite); this.puffs.push({ sprite, age: 0 });
      }
    }
    const wx = wind ? wind.x * 12 : 0.4, wz = wind ? wind.y * 12 : 0.1;
    for (const p of this.puffs) {
      p.age += dt;
      p.sprite.position.y += 0.7 * dt; p.sprite.position.x += wx * dt; p.sprite.position.z += wz * dt;
      p.sprite.scale.setScalar(0.4 + p.age * 0.55);
      p.sprite.material.opacity = Math.max(0, 0.55 * (1 - p.age / 4));
    }
    for (let i = this.puffs.length - 1; i >= 0; i--) if (this.puffs[i].age > 4) { this.scene.remove(this.puffs[i].sprite); this.puffs[i].sprite.material.dispose(); this.puffs.splice(i, 1); }
  }
}

// Couleurs des forces (mêmes que la vision IA 2D, CONFIG.debug.colors).
const COLORS = { separation: '#448bdd', align: '#448bdd', cohesion: '#448bdd', boundaries: '#e88732', arrive: '#397e48', flee: '#d84940',
  followLeader: '#397e48', followMother: '#397e48', place: '#397e48', evadeFront: '#c2410c', wander: '#9362bc', roam: '#9362bc', graze: '#d4a017',
  separate: '#448bdd', separateDogs: '#448bdd', bridge: '#397e48', current: '#2f6fb0', follow: '#9362bc', enter: '#397e48', avoid: '#e88732',
  wind: '#7aa6c8', toxic: '#7b2e8f', hunt: '#7a1f1f', leave: '#555555' };
const LABELS = { separation: 'séparation', align: 'alignement', cohesion: 'cohésion', flee: 'fuite', followLeader: 'suit le bélier',
  evadeFront: 'écart', graze: 'broute', roam: 'erre', toxic: 'plante toxique', avoid: 'évite', boundaries: 'bords', enter: 'rentre',
  bridge: 'file du pont', current: 'courant', wind: 'vent', followMother: 'suit sa mère', wander: 'erre', place: 'place' };

// Rubans épais posés au sol (les lignes WebGL n’ont qu’un pixel d’épaisseur) : segments, flèches, cercles.
class Ribbons {
  constructor() { this.pos = []; this.col = []; this.c = new THREE.Color(); }
  seg(x1, y1, x2, y2, w, color, h = 0.14) {
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2;
    const A = [x1 + nx, y1 + ny], B = [x1 - nx, y1 - ny], C = [x2 - nx, y2 - ny], D = [x2 + nx, y2 + ny];
    for (const [x, y] of [A, B, C, A, C, D]) this.pos.push(x * U, h, y * U);
    this.c.set(color); for (let k = 0; k < 6; k++) this.col.push(this.c.r, this.c.g, this.c.b);
  }
  arrow(x1, y1, x2, y2, w, color) {
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy);
    if (l < 2) return;
    const ux = dx / l, uy = dy / l, head = Math.min(l * 0.45, w * 3.2), bx = x2 - ux * head, by = y2 - uy * head;
    this.seg(x1, y1, bx, by, w, color);
    const px = -uy * head * 0.7, py = ux * head * 0.7;
    for (const [x, y] of [[x2, y2], [bx + px, by + py], [bx - px, by - py]]) this.pos.push(x * U, 0.15, y * U);
    this.c.set(color); for (let k = 0; k < 3; k++) this.col.push(this.c.r, this.c.g, this.c.b);
  }
  circle(x, y, r, w, color, n = 32) {
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; this.seg(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, w, color); }
  }
  mesh(old) {
    const geo = old ? old.geometry : new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.computeBoundingSphere();
    return old || new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, depthTest: false, transparent: true, opacity: 0.92 }));
  }
}

export class AIVision {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group(); this.group.visible = false; scene.add(this.group);
    this.dynamic = new Ribbons().mesh(null); this.dynamic.renderOrder = 7; this.dynamic.frustumCulled = false; this.group.add(this.dynamic);
    this.colliders = null;
    this.labels = new Map();
    this.layers = { forces: true, avoid: true, colliders: true, labels: true };
  }
  // Colliders (cercles orange) et cercles d’entrée (verts), en rubans lisibles depuis la vue aérienne.
  setColliders(map) {
    if (this.colliders) { this.group.remove(this.colliders); this.colliders.geometry.dispose(); }
    const r = new Ribbons();
    for (const c of map.colliders) r.circle(c.x, c.y, c.r, c.r > 30 ? 7 : 4, '#ff9a2e', c.r > 30 ? 28 : 10);
    for (const e of map.enclosures) r.circle(e.entry.x, e.entry.y, 70, 8, '#3fe07a', 40);
    this.colliders = r.mesh(null); this.colliders.renderOrder = 6; this.colliders.frustumCulled = false; this.group.add(this.colliders);
  }
  setVisible(on) { this.group.visible = on; if (!on) for (const s of this.labels.values()) s.visible = false; }
  // Vitesses (blanc), forces pondérées (couleur du comportement), perception (bleu pâle), « ahead »
  // d’avoidCorrige (jaune), cercle de wander (violet) et cible des loups (rouge), cibles des chiens.
  update(debug, scale = 160) {
    if (!this.group.visible || !debug) return;
    const r = new Ribbons();
    for (const a of debug.herd) if (a.perception) r.circle(a.x, a.y, a.perception, 2.5, '#9ec9ff', 20);
    for (const a of [...debug.dogs, ...debug.herd, ...debug.wolves]) {
      r.arrow(a.x, a.y, a.x + a.vel.x * 20, a.y + a.vel.y * 20, 6, '#ffffff');
      if (this.layers.forces) for (const [name, fx, fy] of a.forces) if (fx || fy) r.arrow(a.x, a.y, a.x + fx * scale, a.y + fy * scale, 7, COLORS[name] || '#ffffff');
      if (this.layers.avoid) r.seg(a.x, a.y, a.x + a.ahead.x, a.y + a.ahead.y, 3, '#ffe14b');
    }
    for (const w of debug.wolves) {
      if (w.wander) { r.circle(w.wander.x, w.wander.y, w.wander.r, 4, '#b77cff', 24); r.seg(w.x, w.y, w.wander.x, w.wander.y, 3, '#b77cff'); r.circle(w.wander.px, w.wander.py, 8, 5, '#e2c4ff', 10); }
      if (w.prey) { r.arrow(w.x, w.y, w.prey.x, w.prey.y, 6, '#ff3b30'); r.circle(w.prey.x, w.prey.y, 22, 6, '#ff3b30', 20); }
    }
    debug.targets.forEach((t, i) => { const d = debug.dogs[i]; r.seg(t.x - 16, t.y, t.x + 16, t.y, 6, '#ffffff'); r.seg(t.x, t.y - 16, t.x, t.y + 16, 6, '#ffffff'); r.seg(d.x, d.y, t.x, t.y, 3, '#6fb8ff'); });
    r.mesh(this.dynamic);
    if (this.colliders) this.colliders.visible = this.layers.colliders;
  }
  // Comportement dominant de chaque mouton (vision IA), en étiquette au-dessus de lui.
  updateLabels(state) {
    const seen = new Set();
    if (this.group.visible && this.layers.labels) for (const a of state.animals) {
      if (a.penned) continue;
      const text = LABELS[a.label] || a.label || '';
      let s = this.labels.get(a.id);
      if (!s || s.userData.text !== text) {
        if (s) this.scene.remove(s);
        s = textSprite(text, '#ffffff', 'rgba(20,30,40,0.7)'); s.scale.set(1.6, 0.4, 1); s.userData.text = text;
        this.scene.add(s); this.labels.set(a.id, s);
      }
      s.visible = !!text; s.position.set(a.x * U, 1.35, a.y * U); seen.add(a.id);
    }
    for (const [id, s] of this.labels) if (!seen.has(id)) { s.visible = false; if (!state.animals.some(a => a.id === id)) { this.scene.remove(s); this.labels.delete(id); } }
  }
}

// Fleurs, plantes toxiques et abeilles de la simulation (positions lues à chaque image, jamais écrites).
export class Props3D {
  constructor(scene) {
    const make = (geo, color, n, emissive) => {
      const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: emissive || '#000000' }), n);
      m.count = 0; m.frustumCulled = false; m.castShadow = true; scene.add(m); return m;
    };
    this.petals = make(new THREE.SphereGeometry(0.12, 8, 6), '#ffffff', 80);
    this.stems = make(new THREE.CylinderGeometry(0.015, 0.015, 0.35, 5), '#4f8a34', 80);
    this.toxic = make(new THREE.IcosahedronGeometry(0.22, 0), '#5b2a74', 30);
    this.leaves = make(new THREE.ConeGeometry(0.3, 0.35, 6), '#2f4a22', 30);
    this.bees = make(new THREE.SphereGeometry(0.06, 6, 4), '#f2c230', 20, '#3a2a00');
    this.dummy = new THREE.Object3D();
    this.colors = ['#e86f8f', '#f2c14e', '#b48ee0', '#ffffff'].map(c => new THREE.Color(c));
  }
  set(mesh, i, x, y, z, s = 1) { const d = this.dummy; d.position.set(x, y, z); d.scale.setScalar(s); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); }
  update(state, time) {
    const f = state.flowers.slice(0, 80);
    f.forEach((p, i) => {
      const s = 1 - 0.7 * p.progress;
      this.set(this.stems, i, p.x * U, 0.17, p.y * U, s);
      this.set(this.petals, i, p.x * U, 0.36 * s, p.y * U, s);
      this.petals.setColorAt(i, this.colors[i % 4]);
    });
    this.stems.count = this.petals.count = f.length;
    const t = state.toxic.slice(0, 30);
    t.forEach((p, i) => { this.set(this.leaves, i, p.x * U, 0.17, p.y * U); this.set(this.toxic, i, p.x * U, 0.38, p.y * U); });
    this.toxic.count = this.leaves.count = t.length;
    const b = state.bees.slice(0, 20);
    b.forEach((p, i) => this.set(this.bees, i, p.x * U, 0.8 + Math.sin(time * 9 + i) * 0.15, p.y * U));
    this.bees.count = b.length;
    for (const m of [this.petals, this.stems, this.toxic, this.leaves, this.bees]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
}
