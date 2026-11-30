import * as THREE from 'three';
// Vallée 3D : reconstruit, aux mêmes positions, la carte de la simulation 2D (map() de simulation.js) —
// sol peint (pâturages, chemin, jardins), rivière et pont, village et église, murets, arbres, forêt,
// montagnes, herbe instanciée, enclos et clôtures. Chaque obstacle visible correspond à un collider
// en cercle de la simulation. Ce module n’agit sur aucun déplacement : il ne fait qu’afficher.
export const U = 0.04; // 25 px de simulation = 1 m.

// Couleurs propres à la 3D par saison (complètent la palette de la vallée 2D lue dans map()).
const SEASON = {
  spring: { sky: '#bcd8ee', fog: '#cfe0e6', fogNear: 60, fogFar: 190, sun: '#fff3d6', sunI: 2.8, hemi: 1.4, grass: '#7fae4f', ground: '#6f9e45', g1: '#79a84a', g2: '#86b655', leaves: null, bare: false, snow: false },
  summer: { sky: '#9ccbf0', fog: '#d8e4d8', fogNear: 70, fogFar: 210, sun: '#fff0c4', sunI: 3.2, hemi: 1.5, grass: '#b5b85a', ground: '#9fa04f', g1: '#a6a552', g2: '#b8b35e', leaves: '#4f7d32', bare: false, snow: false },
  autumn: { sky: '#d4c6ad', fog: '#d6c9b1', fogNear: 45, fogFar: 175, sun: '#ffd9a8', sunI: 2.2, hemi: 1.3, grass: '#9e9a4e', ground: '#8c8a46', g1: '#918c49', g2: '#a29a56', leaves: '#d06a24', bare: false, snow: false },
  winter: { sky: '#26324a', fog: '#3a4660', fogNear: 30, fogFar: 120, sun: '#9fb4dd', sunI: 0.55, hemi: 0.45, grass: '#7fa865', ground: '#e8eef5', g1: '#e9eef5', g2: '#f3f6fa', leaves: null, bare: true, snow: true }
};
export function seasonLook(key) { return SEASON[key] || SEASON.spring; }

// Petit générateur à graine : le décor 3D est le même à chaque partie.
function rng(seed) {
  let m = seed >>> 0;
  return () => { m = (m + 0x6d2b79f5) >>> 0; let t = Math.imul(m ^ (m >>> 15), 1 | m); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export class Valley3D {
  constructor(scene, assets) {
    this.scene = scene;
    this.assets = assets;
    this.group = null;
    this.water = []; // Textures d’eau animées.
    this.smoke = []; // Sources de fumée (cheminées).
    this.grassMaterials = [];
    this.gateGroup = null;
  }

  dispose() {
    if (!this.group) return;
    this.scene.remove(this.group);
    this.group.traverse(o => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); });
    this.group = null;
    this.water = [];
    this.smoke = [];
    this.grassMaterials = [];
  }

  // Construit la vallée de la saison. quality : { shadows, grass (0 à 1) }.
  build(map, quality = { grass: 1 }) {
    this.dispose();
    this.map = map;
    const g = this.group = new THREE.Group();
    this.scene.add(g);
    const look = this.look = seasonLook(map.season);
    const p = map.palette;
    const v = map.valley;
    this.ground(map, p, look);
    this.river(map, p, look);
    this.bridge(map);
    this.walls(map);
    this.village(map, look);
    this.trees(map, look);
    this.forest(map, look);
    this.mountains(look);
    this.rocks(map);
    this.enclosures(map);
    this.fence(map);
    this.extras(map, look);
    if (quality.grass > 0) this.grass(map, look, quality.grass);
    g.traverse(o => { if (o.isMesh && !o.userData.noShadow) { o.castShadow = o.castShadow ?? true; o.receiveShadow = true; } });
    return g;
  }

  add(o) { this.group.add(o); return o; }

  // Clone d’un modèle glTF (matériaux partagés) posé à (x, y) px, échelle et rotation.
  place(asset, x, y, scale, rot = 0, tint = null) {
    const o = asset.scene.clone(true);
    o.position.set(x * U, 0, y * U);
    o.scale.setScalar(scale);
    o.rotation.y = rot;
    o.traverse(m => {
      if (!m.isMesh) return;
      m.castShadow = true; m.receiveShadow = true;
      if (tint) {
        m.material = m.material.clone();
        tint(m);
      }
    });
    return this.add(o);
  }

  // Sol : une texture peinte d’après la géographie de la simulation (mêmes positions).
  ground(map, p, look) {
    const W = map.world.width, H = map.world.height, s = 0.8;
    const c = document.createElement('canvas'); c.width = W * s; c.height = H * s;
    const x = c.getContext('2d'); x.scale(s, s);
    const v = map.valley, R = rng(5);
    x.fillStyle = look.g1; x.fillRect(0, 0, W, H);
    // Pâturages (un peu plus clairs, rayures de fauche), puis petites taches de couleur (texture).
    for (const [px, py, pw, ph] of v.pastures) {
      x.fillStyle = look.g2;
      x.beginPath(); x.roundRect(px, py, pw, ph, 80); x.fill();
    }
    if (look.snow) { // Hiver : le grand pâturage reste vert (clôturé en arc).
      const [cx, cy, rx, ry] = v.arcPasture;
      x.fillStyle = '#8fb874'; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.fill();
    }
    for (let i = 0; i < 26000; i++) {
      const px = R() * W, py = R() * H;
      x.fillStyle = look.snow ? (R() < 0.5 ? '#dfe7f0' : '#ffffff') : (R() < 0.5 ? '#5f8a37' : '#9cc46a');
      x.globalAlpha = 0.5; x.fillRect(px, py, 2 + R() * 3, 2 + R() * 4);
    }
    x.globalAlpha = 1;
    // Sol de la forêt et des berges de l’est.
    x.fillStyle = look.snow ? '#dfe6ee' : p.forestFloor; x.fillRect(0, 0, W, v.field.y0 - 4);
    // Jardins du village (terre et fleurs) et lisière de pierres sous les maisons.
    for (const [hx, hy, hr] of v.houses) {
      x.fillStyle = look.snow ? '#e2e8ef' : '#7d6446';
      x.fillRect(hx - hr * 1.2, hy + hr * 0.5, hr * 2.4, hr * 0.9);
      if (!look.snow) for (let k = 0; k < 40; k++) { x.fillStyle = p.garden[k % p.garden.length]; x.beginPath(); x.arc(hx - hr + R() * hr * 2, hy + hr * 0.6 + R() * hr * 0.7, 3 + R() * 3, 0, 7); x.fill(); }
    }
    // Lit de la rivière (sous l’eau) et berges de terre.
    x.fillStyle = '#5c5a44'; x.fillRect(0, v.river.y - 10, v.field.x1 + 20, v.river.h + 20);
    x.fillRect(v.eastRiver.x - 10, v.forestTop, v.eastRiver.w + 20, H);
    // Chemin de terre (bords, milieu plus clair, ornières).
    x.lineJoin = 'round'; x.lineCap = 'round';
    for (const [col, w] of [[p.pathEdge, v.pathWidth + 10], [p.path, v.pathWidth], [p.pathLight, v.pathWidth * 0.35]]) {
      x.strokeStyle = col; x.lineWidth = w; x.beginPath();
      map.path.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke();
    }
    // Trouées de la forêt (sentiers des loups).
    x.strokeStyle = p.path; x.lineWidth = 34;
    for (const gx of v.forestGaps) { x.beginPath(); x.moveTo(gx, 0); x.lineTo(gx, v.field.y0 + 10); x.stroke(); }
    // Congères de l’hiver.
    for (const [cx, cy, rx, ry] of map.drifts) { x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 7); x.fill(); }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W * U, H * U), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(W * U / 2, 0, H * U / 2); mesh.receiveShadow = true;
    this.add(mesh);
    // Au-delà du monde : prairie et neige jusqu’à l’horizon.
    const outer = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: look.snow ? '#e3e9f1' : look.ground, roughness: 1 }));
    outer.rotation.x = -Math.PI / 2; outer.position.set(W * U / 2, -0.02, H * U / 2); outer.receiveShadow = true;
    this.add(outer);
  }

  // Texture d’eau : rides claires sur fond turquoise ; décalée à chaque image (rivière animée).
  waterTexture(foam) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'), R = rng(foam ? 9 : 3);
    x.fillStyle = '#ffffff'; x.globalAlpha = 0;
    x.fillRect(0, 0, 256, 256); x.globalAlpha = 1;
    for (let i = 0; i < (foam ? 160 : 70); i++) {
      x.strokeStyle = `rgba(255,255,255,${foam ? 0.5 + R() * 0.4 : 0.25 + R() * 0.3})`; x.lineWidth = foam ? 2 + R() * 3 : 1 + R() * 1.5;
      const px = R() * 256, py = R() * 256, l = 12 + R() * 30;
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py + (R() - 0.5) * 6, px + l, py); x.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  river(map, p, look) {
    const v = map.valley, W = map.world.width, H = map.world.height;
    const frozen = look.snow;
    const make = (x0, y0, w, h, flow, foam, speed) => {
      const lines = this.waterTexture(foam);
      lines.repeat.set(Math.max(1, (w * U) / 6), Math.max(1, (h * U) / 6));
      const mat = new THREE.MeshStandardMaterial({ color: frozen ? '#cfe5f2' : '#2fa7b8', roughness: frozen ? 0.35 : 0.12, metalness: frozen ? 0 : 0.15,
        transparent: !frozen, opacity: frozen ? 1 : 0.9, emissive: frozen ? '#202a33' : '#06323a', emissiveIntensity: 0.4 });
      const base = new THREE.Mesh(new THREE.PlaneGeometry(w * U, h * U), mat);
      base.rotation.x = -Math.PI / 2; base.position.set((x0 + w / 2) * U, 0.04, (y0 + h / 2) * U);
      base.receiveShadow = true; base.castShadow = false; this.add(base);
      const overlay = new THREE.Mesh(new THREE.PlaneGeometry(w * U, h * U), new THREE.MeshBasicMaterial({ map: lines, transparent: true, opacity: frozen ? 0.5 : 0.75, depthWrite: false }));
      overlay.rotation.x = -Math.PI / 2; overlay.position.set((x0 + w / 2) * U, 0.06, (y0 + h / 2) * U); overlay.castShadow = false;
      this.add(overlay);
      if (!frozen) this.water.push({ tex: lines, flow, speed });
    };
    make(0, v.river.y, v.field.x1 + v.eastRiver.w / 2, v.river.h, [-1, 0], false, 0.05); // bras ouest, vers l’ouest
    make(v.eastRiver.x, v.forestTop, v.eastRiver.w, H - v.forestTop, [0, 1], true, 0.25); // rapides de l’est
    // Rochers et écume des rapides.
    const R = rng(21);
    for (let y = v.forestTop + 40; y < H; y += 70 + R() * 60) {
      this.place(this.assets.boulder, v.eastRiver.x + 15 + R() * (v.eastRiver.w - 30), y, 0.45 + R() * 0.5, R() * 6);
    }
    // Pierres du gué.
    for (let k = 0; k < 9; k++) this.place(this.assets.boulder, v.ford.x1 + 15 + R() * (v.ford.x2 - v.ford.x1 - 30), v.river.y + 12 + R() * (v.river.h - 24), 0.25 + R() * 0.2, R() * 6);
  }

  // Pont de pierre voûté au-dessus du bras ouest ; parapets sur les garde-corps (colliders).
  bridge(map) {
    const v = map.valley, b = v.bridge, y0 = v.river.y - 14, len = (v.river.h + 28) * U, w = b.halfWidth * 2 * U;
    const stone = new THREE.MeshStandardMaterial({ color: '#a59e92', roughness: 0.95 });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.28, len), stone);
    deck.position.set(b.x * U, 0.42, (y0 * U) + len / 2); this.add(deck);
    // Arche : rectangle percé d’un demi-cercle, extrudé sur la largeur du pont.
    const shape = new THREE.Shape(); const hl = len / 2;
    shape.moveTo(-hl, 0); shape.lineTo(-hl, 0.42); shape.lineTo(hl, 0.42); shape.lineTo(hl, 0); shape.lineTo(hl * 0.8, 0);
    shape.absarc(0, 0, hl * 0.8, 0, Math.PI, false); shape.lineTo(-hl, 0);
    const arch = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: false }), stone);
    arch.rotation.y = Math.PI / 2; arch.position.set(b.x * U - w / 2, 0, y0 * U + hl); this.add(arch);
    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.55, len), stone);
      wall.position.set((b.x + side * b.halfWidth) * U, 0.82, y0 * U + len / 2); this.add(wall);
    }
  }

  // Murets en pierre sèche (wall.glb) : rive nord du bras ouest (sauf pont et gué) et murets en biais
  // de l’enclos ; roseaux (cattail) sur la rive sud.
  walls(map) {
    const v = map.valley, segLen = 3.2;
    const line = (x1, y1, x2, y2) => {
      const L = Math.hypot(x2 - x1, y2 - y1) * U, n = Math.max(1, Math.round(L / segLen)), a = Math.atan2(y2 - y1, x2 - x1);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        this.place(this.assets.wall, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, L / n / 3.3, -a);
      }
    };
    const y = v.river.y - 12, b = v.bridge, f = v.ford;
    line(0, y, f.x1 - 6, y); line(f.x2 + 6, y, b.x - b.halfWidth - 14, y); line(b.x + b.halfWidth + 14, y, v.field.x1, y);
    for (const [x1, y1, x2, y2] of v.walls) line(x1, y1, x2, y2);
    const R = rng(33), ys = v.river.y + v.river.h + 8;
    for (let x = 30; x < v.field.x1; x += 70 + R() * 40) {
      if (Math.abs(x - b.x) < b.halfWidth + 30 || (x > f.x1 - 20 && x < f.x2 + 20)) continue;
      this.place(this.assets.cattail, x, ys + R() * 6, 0.35 + R() * 0.2, R() * 6);
    }
  }

  // Maisons (house.glb, à l’échelle du collider), église en pierre avec clocher, fumée des cheminées.
  village(map, look) {
    const stone = new THREE.MeshStandardMaterial({ color: '#9f9585', roughness: 0.95 });
    const glass = new THREE.MeshStandardMaterial({ color: look.snow ? '#ffcf73' : '#2c2a2e', emissive: look.snow ? '#a06a10' : '#000000', roughness: 0.4 });
    const slate = new THREE.MeshStandardMaterial({ color: look.snow ? '#eef3f8' : '#5d5a5f', roughness: 0.8 });
    const snowRoof = new THREE.MeshStandardMaterial({ color: '#f4f7fb', roughness: 0.9 });
    for (const b of map.buildings) {
      if (b.church) {
        const grp = new THREE.Group(); grp.position.set(b.x * U, 0, b.y * U); grp.rotation.y = -b.angle;
        const L = b.r * 2 * U * 1.1, Wd = b.r * U * 1.1;
        const nave = new THREE.Mesh(new THREE.BoxGeometry(L, 3.2, Wd), stone); nave.position.y = 1.6; grp.add(nave);
        // Fenêtres hautes de chaque côté et porte sous le clocher (vitraux éclairés la nuit d’hiver).
        for (const side of [-1, 1]) for (let k = -1; k <= 1; k++) {
          const win = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.1, 0.06), glass); win.position.set(k * L * 0.28, 1.9, side * (Wd / 2 + 0.02)); grp.add(win);
        }
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.5, 0.8), new THREE.MeshStandardMaterial({ color: '#4a3424' })); door.position.set(-L / 2 - 1.26, 0.75, 0); grp.add(door);
        // Toit à deux pans : triangle extrudé sur la longueur de la nef.
        const tri = new THREE.Shape(); tri.moveTo(-Wd / 2 - 0.2, 0); tri.lineTo(0, 1.9); tri.lineTo(Wd / 2 + 0.2, 0); tri.lineTo(-Wd / 2 - 0.2, 0);
        const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: L + 0.3, bevelEnabled: false }), slate);
        roof.rotation.y = Math.PI / 2; roof.position.set(-L / 2 - 0.15, 3.2, 0); grp.add(roof);
        const tower = new THREE.Mesh(new THREE.BoxGeometry(1.7, 6, 1.7), stone); tower.position.set(-L / 2 - 0.4, 3, 0); grp.add(tower);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(1.35, 3.6, 4), slate); spire.position.set(-L / 2 - 0.4, 7.8, 0); spire.rotation.y = Math.PI / 4; grp.add(spire);
        const bell = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshStandardMaterial({ color: '#b08a3a', metalness: 0.7, roughness: 0.4 })); bell.position.set(-L / 2 - 0.4, 5.4, 0.86); grp.add(bell);
        this.church = { x: b.x, y: b.y };
        this.add(grp);
        continue;
      }
      const scale = (b.r * 2 * U * 1.25) / 13.1;
      const house = this.place(this.assets.house, b.x, b.y, scale, -b.angle, look.snow ? m => { if (/moss|thatch|roof/i.test(m.material.name)) m.material.color.lerp(new THREE.Color('#ffffff'), 0.75); } : null);
      if (look.snow) { // Neige posée sur le toit.
        const cap = new THREE.Mesh(new THREE.ConeGeometry(b.r * U * 1.05, 1.1, 4), snowRoof);
        cap.position.set(b.x * U, 10.44 * scale * 0.82, b.y * U); cap.rotation.y = Math.PI / 4 - b.angle; cap.scale.set(1.35, 1, 0.8); this.add(cap);
      }
      // Fenêtres éclairées la nuit (hiver) : petits carrés chauds.
      if (look.snow) {
        const lamp = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ color: '#ffcf73' }));
        lamp.position.set(b.x * U + Math.sin(-b.angle) * 0.1, 1.2, b.y * U + b.r * U * 0.72); this.add(lamp);
      }
      this.smoke.push({ x: b.x * U + Math.cos(-b.angle) * scale * 3, y: 10.44 * scale * 0.95, z: b.y * U + Math.sin(-b.angle) * scale * 3 });
      house.userData.house = true;
    }
    // Bergerie (fold), dans le coin sous l’enclos.
    const f = map.fold;
    this.place(this.assets.house, Math.max(f.x, 30), f.y, 0.22, Math.PI / 2);
    this.smoke.push({ x: Math.max(f.x, 30) * U, y: 2.2, z: f.y * U });
  }

  // Arbres des pâturages (colliders) : cerisiers en fleurs au printemps, hêtres ensuite (roux en
  // automne, nus et enneigés en hiver).
  trees(map, look) {
    const R = rng(41);
    for (const t of map.trees) {
      if (map.season === 'spring') this.place(this.assets.cherry, t.x, t.y, 0.42 + R() * 0.1, R() * 6);
      else this.place(this.assets.beech, t.x, t.y, 0.24 + R() * 0.05, R() * 6, m => {
        const leafy = /leaf|leaves|foliage|canopy/i.test(m.material.name);
        if (leafy && look.bare) m.visible = false;
        else if (leafy && map.season === 'autumn') {
          // Feuillage roux : teinte claire (la texture verte multipliée par l’orange donnait du brun) et
          // légère émission ; nuance par arbre (rouge, orange ou jaune), comme sur l’image d’automne.
          const hue = ['#ff8a4a', '#ffb24a', '#ff6a3a', '#ffd25a'][Math.floor(R() * 4)];
          m.material.color.set(hue); m.material.emissive = new THREE.Color(hue).multiplyScalar(0.28);
        }
      });
    }
  }

  // Forêt de sapins au pied des montagnes (instanciée), avec ses trois trouées.
  forest(map, look) {
    const v = map.valley, R = rng(52), spots = [];
    for (let y = v.forestTop - 120; y < v.field.y0 - 10; y += 55) {
      for (let x = -200; x < map.world.width + 200; x += 55 + R() * 35) {
        if (v.forestGaps.some(gx => Math.abs(x - gx) < v.gapWidth / 2) && y > v.forestTop - 20) continue;
        spots.push([x + R() * 20, y + R() * 20, 0.9 + R() * 0.8, R() * 6]);
      }
    }
    // Sapins autour de la vallée, hors du monde : rive est, lisières du sud et de l’ouest (la vallée est fermée).
    for (let i = 0; i < 60; i++) spots.push([map.world.width - 120 + R() * 400, v.field.y0 + R() * 1100, 0.9 + R() * 0.7, R() * 6]);
    for (let x = -300; x < map.world.width + 300; x += 60 + R() * 40) for (let k = 0; k < 3; k++) spots.push([x + R() * 30, map.world.height + 120 + k * 70 + R() * 30, 1 + R() * 0.8, R() * 6]);
    for (let y = v.field.y0; y < map.world.height + 100; y += 60 + R() * 40) for (let k = 0; k < 3; k++) spots.push([-120 - k * 70 - R() * 30, y + R() * 30, 1 + R() * 0.8, R() * 6]);
    this.instanced(this.assets.tree, spots, look.snow ? '#e8f0f6' : null);
  }

  // Instanciation des sous-maillages d’un modèle (une matrice par position).
  instanced(asset, spots, tint) {
    asset.scene.updateMatrixWorld(true);
    const dummy = new THREE.Object3D(), mat = new THREE.Matrix4();
    asset.scene.traverse(mesh => {
      if (!mesh.isMesh) return;
      let material = mesh.material;
      if (tint) { material = material.clone(); material.color.lerp(new THREE.Color(tint), /needle|branch/i.test(material.name) ? 0.35 : 0); }
      const inst = new THREE.InstancedMesh(mesh.geometry, material, spots.length);
      spots.forEach(([x, y, s, r], i) => {
        dummy.position.set(x * U, 0, y * U); dummy.scale.setScalar(s); dummy.rotation.set(0, r, 0); dummy.updateMatrix();
        mat.multiplyMatrices(dummy.matrix, mesh.matrixWorld); inst.setMatrixAt(i, mat);
      });
      inst.castShadow = true; inst.receiveShadow = true; inst.geometry.userData.shared = true;
      this.add(inst);
    });
  }

  // Chaîne de montagnes enneigées sur tout le haut de la carte : crêtes boisées (mountains.glb) devant,
  // sommets enneigés (cônes aux sommets blancs) derrière, comme sur les images de la vallée.
  mountains(look) {
    const R = rng(83), W0 = this.map.world.width * U;
    for (let i = 0; i < 11; i++) {
      const h = 34 + R() * 22, r = 16 + R() * 12, geo = new THREE.ConeGeometry(r, h, 7, 4);
      const pos = geo.attributes.position, colors = [], rock = new THREE.Color('#6f7783'), snow = new THREE.Color('#f4f7fb');
      for (let k = 0; k < pos.count; k++) { const t = (pos.getY(k) + h / 2) / h, c = t > 0.55 - R() * 0.1 ? snow : rock; colors.push(c.r, c.g, c.b); pos.setX(k, pos.getX(k) * (0.85 + R() * 0.3)); }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geo.computeVertexNormals();
      const peak = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9, fog: false }));
      peak.position.set(-30 + i * (W0 + 60) / 10 + R() * 8, h / 2 - 3, -95 - R() * 30); peak.rotation.y = R() * 6;
      peak.castShadow = false; peak.receiveShadow = false; peak.userData.noShadow = true;
      this.add(peak);
    }
    const W = this.map.world.width * U;
    const spots = [[-30, -55, 0.05, 0.1], [W * 0.35, -70, 0.06, -0.15], [W * 0.75, -60, 0.055, 0.2], [W + 25, -45, 0.045, -0.3]];
    for (const [x, z, s, r] of spots) {
      const o = this.assets.mountains.scene.clone(true);
      o.position.set(x, -2, z); o.scale.setScalar(s); o.rotation.y = r;
      if (look.snow) o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.lerp(new THREE.Color('#ffffff'), 0.35); } });
      o.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } });
      this.add(o);
    }
  }

  rocks(map) {
    for (const r of map.rocks) this.place(this.assets.boulder, r.x, r.y, (r.r * U * 2) / 1.4, r.x * 0.01);
  }

  // Enclos : piquets et deux planches (colliders Post), comme la scène d’origine.
  enclosures(map) {
    const wood = new THREE.MeshStandardMaterial({ color: '#766044', roughness: 1 });
    const pole = new THREE.CylinderGeometry(0.11, 0.15, 1.05, 8);
    const post = (x, z) => { const m = new THREE.Mesh(pole, wood); m.position.set(x, 0.525, z); this.add(m); };
    const beam = (ax, az, bx, bz, h) => {
      const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.09, 0.08), wood);
      m.position.set((ax + bx) / 2, h, (az + bz) / 2); m.rotation.y = -Math.atan2(dz, dx); this.add(m);
    };
    for (const e of map.enclosures) for (const p of e.posts) {
      post(p.x * U, p.y * U);
      if (p.next) for (const h of [0.42, 0.85]) beam(p.x * U, p.y * U, p.next.x * U, p.next.y * U, h);
    }
    // Barrière de la porte (automne, phase 1) : affichée tant que la porte est fermée.
    this.gateGroup = new THREE.Group();
    for (const p of map.gatePosts) {
      const m = new THREE.Mesh(pole, wood); m.position.set(p.x * U, 0.525, p.y * U); this.gateGroup.add(m);
    }
    this.add(this.gateGroup);
    // Lanterne de la porte principale (hiver).
    const e = map.enclosures[0];
    this.lantern = new THREE.Vector3((e.gateX + e.out * 10) * U, 1.3, (e.gateTop - 6) * U);
  }

  // Clôture de bois le long de la rivière de l’est (décor, hors du pré praticable).
  fence(map) {
    const v = map.valley, wood = new THREE.MeshStandardMaterial({ color: '#7a6145', roughness: 1 });
    const x = (v.eastRiver.x + v.eastRiver.w + 16) * U, z0 = (v.forestTop + 80) * U, z1 = map.world.height * U;
    for (let z = z0; z < z1; z += 1.6) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1, 0.14), wood); m.position.set(x, 0.5, z); this.add(m); }
    for (const h of [0.45, 0.85]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, z1 - z0), wood); r.position.set(x, h, (z0 + z1) / 2); this.add(r); }
  }

  // Ruches (été), congères (hiver), lupins des pâturages (printemps, été).
  extras(map, look) {
    for (const [hx, hy] of map.hives) {
      const hive = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 0.7, 10), new THREE.MeshStandardMaterial({ color: '#d9a74a', roughness: 0.8 }));
      hive.position.set(hx * U, 0.35, hy * U); this.add(hive);
    }
    if (look.snow) { // Hiver : clôture de bois en arc autour du grand pâturage resté vert.
      const [cx, cy, rx, ry] = map.valley.arcPasture, wood = new THREE.MeshStandardMaterial({ color: '#6b5339', roughness: 1 });
      let prev = null;
      for (let a = -Math.PI / 2 * 0.2; a <= Math.PI * 0.95; a += 0.06) {
        const x = (cx + Math.cos(a) * rx) * U, z = (cy + Math.sin(a) * ry) * U;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.12), wood); post.position.set(x, 0.47, z); this.add(post);
        if (prev) { const len = Math.hypot(x - prev[0], z - prev[1]); for (const h of [0.4, 0.8]) { const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.06), wood); r.position.set((x + prev[0]) / 2, h, (z + prev[1]) / 2); r.rotation.y = -Math.atan2(z - prev[1], x - prev[0]); this.add(r); } }
        prev = [x, z];
      }
    }
    for (const [cx, cy, rx, ry] of map.drifts) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), new THREE.MeshStandardMaterial({ color: '#f7fafd', roughness: 0.9 }));
      d.scale.set(rx * U, 0.6, ry * U); d.position.set(cx * U, 0, cy * U); this.add(d);
    }
    if (map.season === 'spring' || map.season === 'summer') {
      const R = rng(61), spots = [];
      for (const [px, py, pw, ph] of map.valley.pastures) for (let k = 0; k < 14; k++) spots.push([px + 60 + R() * (pw - 120), py + 60 + R() * (ph - 120), 0.7 + R() * 0.6, R() * 6]);
      this.instanced(this.assets.lupine, spots.filter(([x, y]) => this.free(x, y)), null);
    }
  }

  // Vrai si un point est loin des colliders, du chemin et de la rivière (décor sans gêner la lecture).
  free(x, y) {
    const v = this.map.valley;
    if (y > v.river.y - 50 && y < v.river.y + v.river.h + 50) return false;
    if (x > v.field.x1 - 10 || y < v.field.y0 + 10) return false;
    for (const c of this.map.colliders) if ((c.x - x) ** 2 + (c.y - y) ** 2 < (c.r + 30) ** 2) return false;
    for (const e of this.map.enclosures) if (x > e.x - 40 && x < e.x + e.w + 40 && y > e.y - 40 && y < e.y + e.h + 40) return false;
    const pts = this.map.path;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      if (Math.hypot(ax + t * dx - x, ay + t * dy - y) < 40) return false;
    }
    return true;
  }

  // Herbe en vraies géométries instanciées (grass.glb), qui bouge au vent ; couleur de la saison.
  // En hiver, seulement sur le grand pâturage resté vert.
  grass(map, look, quality) {
    const R = rng(71), spots = [], v = map.valley;
    const n = Math.round(2600 * quality);
    for (let i = 0; i < n * 3 && spots.length < n; i++) {
      let x, y;
      if (look.snow) { const [cx, cy, rx, ry] = v.arcPasture; const a = R() * Math.PI * 2, d = Math.sqrt(R()); x = cx + Math.cos(a) * rx * d; y = cy + Math.sin(a) * ry * d; }
      else { const [px, py, pw, ph] = v.pastures[Math.floor(R() * v.pastures.length)]; x = px + R() * pw; y = py + R() * ph; }
      if (this.free(x, y)) spots.push([x, y, 0.35 + R() * 0.45, R() * 6]);
    }
    const asset = this.assets.grass;
    asset.scene.updateMatrixWorld(true);
    const dummy = new THREE.Object3D(), mat = new THREE.Matrix4();
    const tint = new THREE.Color(look.grass);
    asset.scene.traverse(mesh => {
      if (!mesh.isMesh) return;
      const material = mesh.material.clone();
      material.color.set('#ffffff').lerp(tint, 0.45); // teinte de la saison, sans assombrir la texture
      // Brins double face : les faces tournées contre la lumière sortaient noires ; légère émission.
      material.emissive = tint.clone().multiplyScalar(0.35);
      // Vent : déplacement des sommets selon la hauteur (affichage seulement).
      material.onBeforeCompile = shader => {
        shader.uniforms.uTime = { value: 0 };
        this.grassMaterials.push(shader);
        shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nfloat sway = sin(uTime * 1.7 + instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.2) * 0.12 * position.y;\ntransformed.x += sway; transformed.z += sway * 0.5;');
      };
      const inst = new THREE.InstancedMesh(mesh.geometry, material, spots.length);
      spots.forEach(([x, y, s, r], i) => {
        dummy.position.set(x * U, 0, y * U); dummy.scale.setScalar(s); dummy.rotation.set(0, r, 0); dummy.updateMatrix();
        mat.multiplyMatrices(dummy.matrix, mesh.matrixWorld); inst.setMatrixAt(i, mat);
      });
      inst.castShadow = false; inst.receiveShadow = false; inst.geometry.userData.shared = true; inst.userData.noShadow = true;
      this.add(inst);
    });
  }

  // Animation du décor (eau, herbe, barrière de la porte), à chaque image.
  update(dt, time, gateOpen) {
    for (const w of this.water) { w.tex.offset.x -= w.flow[0] * w.speed * dt; w.tex.offset.y -= w.flow[1] * w.speed * dt; }
    for (const s of this.grassMaterials) s.uniforms.uTime.value = time;
    if (this.gateGroup) this.gateGroup.visible = !gateOpen;
  }
}
