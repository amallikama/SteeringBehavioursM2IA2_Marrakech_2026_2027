import * as THREE from 'three';
import { clone } from './libraries/SkeletonUtils.js';
import { U } from './world3d.js';
// Vues 3D des Vehicle de la simulation (moutons, agneaux, bélier, chiens, loups). Chaque vue lit
// l’instantané (position, cap, vitesse, état) et anime ses os ; elle n’écrit jamais dans la simulation.

// Étiquette texte (sprite) : nom des chiens, comportement dominant en vision IA.
const labelCache = new Map();
export function textSprite(text, color = '#fff6de', bg = 'rgba(28,46,32,0.82)') {
  const key = text + color + bg;
  let tex = labelCache.get(key);
  if (!tex) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const x = c.getContext('2d');
    x.font = '600 30px system-ui, sans-serif';
    const w = Math.min(250, x.measureText(text).width + 28);
    x.fillStyle = bg; x.beginPath(); x.roundRect((256 - w) / 2, 8, w, 48, 18); x.fill();
    x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 33);
    tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    labelCache.set(key, tex);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  s.scale.set(1.3, 0.33, 1); s.renderOrder = 10;
  return s;
}

class Animal {
  // clips : noms des animations { idle, walk, trot, run, graze, bark, sit } présents dans le modèle.
  constructor(asset, scene, size, clips) {
    this.root = clone(asset.scene);
    this.root.scale.setScalar(size);
    this.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
    scene.add(this.root);
    this.scene = scene;
    this.mixer = new THREE.AnimationMixer(this.root);
    this.actions = new Map(asset.animations.map(c => [c.name, this.mixer.clipAction(c)]));
    this.clips = clips;
    this.current = null;
    this.play('idle');
  }
  play(kind, fade = 0.2) {
    const action = this.actions.get(this.clips[kind]) || this.actions.get(this.clips.idle);
    if (!action || action === this.current) return;
    if (this.current) this.current.fadeOut(fade);
    action.reset().fadeIn(fade).play();
    this.current = action;
  }
  // Teinte (agneau plus clair, leader doré) : matériaux clonés pour ce seul animal.
  tint(color, amount, emissive = null) {
    this.root.traverse(o => {
      if (!o.isMesh) return;
      o.material = o.material.clone();
      o.material.color.lerp(new THREE.Color(color), amount);
      if (emissive) { o.material.emissive = new THREE.Color(emissive); o.material.emissiveIntensity = 0.25; }
    });
  }
  place(s) {
    this.root.position.set(s.x * U, 0, s.y * U);
    this.root.rotation.y = Math.PI / 2 - s.heading;
    return Math.hypot(s.vx, s.vy) * 60 * U; // vitesse en m/s
  }
  dispose() { this.scene.remove(this.root); this.mixer.stopAllAction(); }
}

// Cornes du bélier (variante signalée : modèle du mouton, cornes construites en 3D).
function horns() {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: '#8a6e4b', roughness: 0.7 });
  for (const side of [-1, 1]) {
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.04, 8, 18, Math.PI * 1.6), mat);
    h.position.set(side * 0.13, 0.82, 0.48); h.rotation.set(0, side * Math.PI / 2, 0);
    g.add(h);
  }
  return g;
}

export class Sheep3D extends Animal {
  constructor(assets, scene, kind) {
    super(assets.sheep, scene, kind === 'lamb' ? 0.6 : kind === 'ram' ? 1.15 : 1, { idle: 'idle', walk: 'walk', trot: 'trot', run: 'trot', graze: 'graze' });
    if (kind === 'lamb') this.tint('#ffffff', 0.45);
    if (kind === 'ram') { this.tint('#d9cbb0', 0.25); this.root.add(horns()); }
    this.kind = kind;
    this.heirRing = null;
  }
  sync(s, dt) {
    const v = this.place(s);
    if (s.grazing) this.play('graze');
    else this.play(v < 0.12 ? 'idle' : v < 1.6 ? 'walk' : 'trot');
    if (this.current) this.current.timeScale = v < 0.12 ? 1 : Math.min(2, Math.max(0.4, v / (v < 1.6 ? 1 : 2.5)));
    if (s.heir && !this.heirRing) { // Agneau héritier : anneau doré.
      this.heirRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.55, 32), new THREE.MeshBasicMaterial({ color: '#e7c04a', side: THREE.DoubleSide }));
      this.heirRing.rotation.x = -Math.PI / 2; this.heirRing.position.y = 0.05; this.root.add(this.heirRing);
    }
    this.mixer.update(dt);
  }
}

export class Dog3D extends Animal {
  constructor(assets, scene, name) {
    super(assets.dog, scene, 1, { idle: 'Idle', walk: 'Walk', trot: 'Trot', run: 'Run', bark: 'Bark', sit: 'Sit' });
    this.name = name;
    this.snowe = name === 'Snowe';
    this.label = this.snowe ? textSprite(name, '#ffffff', 'rgba(30,110,200,0.92)') : textSprite(name);
    if (this.snowe) this.label.scale.set(2.4, 0.6, 1); // Le nom de Snowe, lisible en vue aérienne.
    this.label.position.y = this.snowe ? 1.9 : 1.35; this.root.add(this.label);
    // Anneau au sol : bleu vif pour Snowe (toujours), bleu clair pour un autre chien contrôlé.
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.05, 40), new THREE.MeshBasicMaterial({ color: this.snowe ? '#1f7bff' : '#8fd0ff', side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthTest: false }));
    this.ring.renderOrder = 6;
    this.ring.rotation.x = -Math.PI / 2; this.ring.position.y = 0.04; this.root.add(this.ring);
    // Leader : couronne au-dessus de la tête et anneau doré au sol (visible en vue aérienne).
    const gold = new THREE.MeshStandardMaterial({ color: '#f2c641', metalness: 0.8, roughness: 0.25, emissive: '#6a5000', side: THREE.DoubleSide });
    this.crown = new THREE.Group();
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.13, 10, 1, true), gold); this.crown.add(band);
    for (let k = 0; k < 5; k++) { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 6), gold); const a = k / 5 * Math.PI * 2; tip.position.set(Math.cos(a) * 0.18, 0.13, Math.sin(a) * 0.18); this.crown.add(tip); }
    this.crown.add(new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 40).rotateX(-Math.PI / 2).translate(0, -0.74, -0.3), gold));
    this.crown.position.set(0, 0.78, 0.3); this.root.add(this.crown);
    this.leader = null;
    this.barkTime = 0;
  }
  setLeader(on) {
    if (on === this.leader) return;
    this.leader = on;
    this.root.scale.setScalar(on ? 1.45 : 1.25); // Chiens un peu plus grands, lisibles de haut.
    this.root.traverse(o => {
      if (!o.isMesh || o === this.ring || o.parent === this.crown) return;
      if (!o.userData.base) o.userData.base = o.material;
      if (on) { o.material = o.userData.base.clone(); o.material.color.lerp(new THREE.Color('#e5b93a'), 0.45); o.material.emissive = new THREE.Color('#3a2a00'); }
      else o.material = o.userData.base;
    });
  }
  sync(s, dt) {
    const v = this.place(s);
    this.setLeader(!!s.leader);
    this.crown.visible = !!s.leader;
    this.ring.visible = this.snowe || !!s.controlled;
    this.barkTime = Math.max(0, this.barkTime - dt);
    if (this.barkTime > 0) this.play('bark', 0.1);
    else if (s.mode === 'rest' && v < 0.2) this.play('sit');
    else this.play(v < 0.12 ? 'idle' : v < 2.2 ? 'walk' : v < 4 ? 'trot' : 'run');
    if (this.current && this.barkTime <= 0) this.current.timeScale = v < 0.12 ? 1 : Math.min(2, Math.max(0.5, v / (v < 2.2 ? 1.4 : 3)));
    this.mixer.update(dt);
  }
}

export class Wolf3D extends Animal {
  constructor(assets, scene) {
    super(assets.wolf, scene, 1, { idle: 'Idle', walk: 'Walk', trot: 'Gallop', run: 'Gallop', attack: 'Attack' });
    // Mise à l’échelle : environ 1,3 m de long.
    const box = new THREE.Box3().setFromObject(this.root), len = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) || 1;
    this.root.scale.setScalar(1.6 / len); // un peu plus grand que nature : lisible en vue aérienne
    // Anneau rouge au sol (repère du loup en vue aérienne), dans le repère du loup.
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.0, 36), new THREE.MeshBasicMaterial({ color: '#e03a2f', side: THREE.DoubleSide, transparent: true, opacity: 0.9, depthTest: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; ring.scale.setScalar(len / 1.6); ring.renderOrder = 6; this.root.add(ring);
    // Yeux visibles la nuit (hiver) : deux petites lueurs.
    this.eyes = new THREE.Group();
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#ffe680' });
    for (const side of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), eyeMat); e.position.set(side * 0.07, 0.62, 0.62); this.eyes.add(e); }
    this.eyes.scale.setScalar(len / 1.3);
    this.eyes.visible = false;
    this.root.add(this.eyes);
  }
  sync(s, dt, night) {
    const v = this.place(s);
    this.play(s.state === 'hunting' || s.state === 'fleeing' || s.state === 'leaving' ? 'run' : v < 0.12 ? 'idle' : 'walk');
    if (this.current) this.current.timeScale = Math.min(2, Math.max(0.6, v / 2.5));
    this.eyes.visible = night;
    this.mixer.update(dt);
  }
}

// Pools de vues par identifiant de la simulation (création et retrait au fil des instantanés).
export class Herd3D {
  constructor(scene, assets) { this.scene = scene; this.assets = assets; this.sheep = new Map(); this.dogs = []; this.wolves = new Map(); }
  clear() {
    for (const v of this.sheep.values()) v.dispose();
    for (const v of this.wolves.values()) v.dispose();
    for (const d of this.dogs) d.dispose();
    this.sheep.clear(); this.wolves.clear(); this.dogs = [];
  }
  sync(state, dt) {
    const seen = new Set();
    for (const a of state.animals) {
      let v = this.sheep.get(a.id);
      if (!v || v.kind !== a.kind) { v?.dispose(); v = new Sheep3D(this.assets, this.scene, a.kind); this.sheep.set(a.id, v); }
      v.sync(a, dt); seen.add(a.id);
    }
    for (const [id, v] of this.sheep) if (!seen.has(id)) { v.dispose(); this.sheep.delete(id); }
    while (this.dogs.length > state.dogs.length) this.dogs.pop().dispose();
    state.dogs.forEach((d, i) => {
      if (!this.dogs[i] || this.dogs[i].name !== d.name) { this.dogs[i]?.dispose(); this.dogs[i] = new Dog3D(this.assets, this.scene, d.name); }
      this.dogs[i].sync(d, dt);
    });
    const wseen = new Set();
    for (const w of state.wolves) {
      let v = this.wolves.get(w.id);
      if (!v) { v = new Wolf3D(this.assets, this.scene); this.wolves.set(w.id, v); }
      v.sync(w, dt, state.night); wseen.add(w.id);
    }
    for (const [id, v] of this.wolves) if (!wseen.has(id)) { v.dispose(); this.wolves.delete(id); }
  }
  bark(index) { if (this.dogs[index]) this.dogs[index].barkTime = 0.6; }
  // Objets cliquables (chiens et moutons) pour le raycasting de la souris.
  pickables() {
    const list = [];
    this.dogs.forEach((d, i) => list.push({ object: d.root, type: 'dog', index: i }));
    for (const [id, s] of this.sheep) list.push({ object: s.root, type: 'sheep', id });
    return list;
  }
}
