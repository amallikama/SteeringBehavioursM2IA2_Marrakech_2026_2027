import * as THREE from 'three';
import { GLTFLoader } from './libraries/GLTFLoader.js';
import { KTX2Loader } from './libraries/KTX2Loader.js';
import { MeshoptDecoder } from './libraries/meshopt_decoder.module.js';
import { Valley3D, U, seasonLook } from './world3d.js';
import { Herd3D } from './animals3d.js';
import { Weather, Smoke, AIVision, Props3D } from './effects3d.js';
import { Audio3D } from './audio.js';
import { Panels, LOCAL_DEFAULTS } from './panels.js';
// Le jeu en 3D. La simulation 2D (iframe cachée) est la seule source de vérité : la 3D appelle
// berger3D.step (un stepWorld(1/60) par pas fixe), lit les instantanés et dessine. Les entrées du joueur
// (clic, clavier) ne deviennent que la CIBLE du chien contrôlé ; aucune position n’est écrite ici, et
// aucun calcul de déplacement, de force, de collision ou de chemin n’est fait en 3D.

const $ = s => document.querySelector(s);
const canvas = $('#view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.05, 600);
const hemi = new THREE.HemisphereLight('#e3f0ff', '#7c7f4d', 2); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0ce', 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 160 }); sun.shadow.bias = -0.0004;
scene.add(sun, sun.target);
// Nuit d’hiver : halo autour des chiens, lanterne de la porte.
const dogLights = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight('#fff2d8', 0, 14, 1.5); l.position.y = 2.5; scene.add(l); return l; });
const lantern = new THREE.PointLight('#ffc46a', 0, 12, 1.4); scene.add(lantern);

const app = {
  api: null, state: null, map: null, assets: null, ready: false, running: false, paused: false,
  viewMode: 2, yaw: 0.6, pitch: -0.1, zoom: 34, vision: false, cinema: false, seasonKey: null,
  mouse: { held: false, x: 0, y: 0, target: null }, keys: new Set(), local: { ...LOCAL_DEFAULTS },
  mode: 'play', ended: false, fps: 0, frames: 0, steps: 0, lastHowl: new Set()
};
const valley = new Valley3D(scene, null), weather = new Weather(scene), smoke = new Smoke(scene), vision = new AIVision(scene);
const audio = new Audio3D();
const props = new Props3D(scene);
let herd = null, panels = null;

function resize() { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
resize(); addEventListener('resize', resize);

// Simulation : attendre setup() de p5 dans l’iframe, puis y charger l’adaptateur simulation.js.
async function simulation() {
  const iframe = $('#simulation');
  for (let i = 0; i < 400; i++) {
    try { if (iframe.contentWindow.eval('typeof ui!=="undefined" && !!ui && typeof trainer!=="undefined" && frameCount>2')) break; } catch { /* page pas prête */ }
    if (i === 399) throw new Error('La simulation ne répond pas.');
    await new Promise(r => setTimeout(r, 100));
  }
  await new Promise((resolve, reject) => {
    const s = iframe.contentDocument.createElement('script'); s.src = './version-3d/simulation.js?v=jeu-3d-1';
    s.onload = resolve; s.onerror = reject; iframe.contentDocument.body.appendChild(s);
  });
  return iframe.contentWindow.berger3D;
}

async function init() {
  const ktx = new KTX2Loader().setTranscoderPath('./libraries/').detectSupport(renderer);
  const loader = new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder);
  const names = ['sheep', 'dog', 'wolf', 'house', 'tree', 'mountains', 'grass', 'wall', 'cherry', 'beech', 'boulder', 'cattail', 'lupine'];
  const [api, ...loaded] = await Promise.all([simulation(), ...names.map(n => loader.loadAsync(`assets/${n}.glb`))]);
  app.api = api;
  app.assets = Object.fromEntries(names.map((n, i) => [n, loaded[i]]));
  valley.assets = app.assets;
  herd = new Herd3D(scene, app.assets);
  panels = new Panels({ api: () => app.api, local: app.local, onLocal, onSim, onLayer: (k, v) => { vision.layers[k] = v; } });
  panels.restore();
  onLocal('shadows', app.local.shadows);
  for (const k of ['master', 'music', 'effects']) audio.set(k, app.local[k]);
  app.state = api.start({ season: 'spring', mode: 'play' });
  rebuild();
  app.ready = true;
  $('#loading').textContent = 'La vallée est prête.';
  window.bergerView = { api, renderer, scene, camera, app, stats: () => ({ frames: app.frames, steps: app.steps, fps: app.fps, viewMode: app.viewMode, running: app.running, season: app.seasonKey, dogs: herd.dogs.length, sheep: herd.sheep.size, wolves: herd.wolves.size, vision: app.vision }), action, setView: (y, p) => { app.yaw = y; app.pitch = p; }, worldToScreen };
}

// Reconstruit la vallée (saison, nombre d’enclos) à partir de la carte de la simulation.
function rebuild() {
  app.map = app.api.map();
  app.seasonKey = app.map.season;
  valley.build(app.map, { grass: app.local.grass });
  weather.setSeason(app.seasonKey);
  smoke.setSources(valley.smoke);
  vision.setColliders(app.map);
  audio.setSeason(app.seasonKey);
  const look = seasonLook(app.seasonKey);
  scene.background = new THREE.Color(look.sky);
  scene.fog = new THREE.Fog(look.fog, look.fogNear, look.fogFar);
  sun.color.set(look.sun); sun.intensity = look.sunI; hemi.intensity = look.hemi;
  hemi.color.set(look.snow ? '#9fb2d6' : '#e3f0ff'); hemi.groundColor.set(look.snow ? '#3a4258' : '#7c7f4d');
  if (valley.lantern) lantern.position.copy(valley.lantern);
  herd.clear();
}

function onLocal(key, v) {
  if (key === 'shadows') { renderer.shadowMap.enabled = !!v; sun.castShadow = !!v; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); }
  if (key === 'grass' && app.ready) rebuild();
  if (['master', 'music', 'effects'].includes(key)) audio.set(key, v);
}
function onSim(path) {
  if (path === 'enclosures.count' || path === 'wolves.count') rebuild();
  app.state = app.api.snapshot();
}

// ---------- Modes et menus ----------
function show(id, on) { $(id).hidden = !on; }
function startGame(options) {
  audio.unlock();
  app.mode = options.mode || 'play';
  app.state = app.api.start(options);
  if (app.state.season !== app.seasonKey || options.rebuild) rebuild();
  app.running = true; app.paused = false; app.ended = false; app.started = true;
  $('#resume').hidden = false;
  show('#menu', false); show('#topbar', true); show('#hud', true); show('#endcard', false); show('#summary', false);
  show('#speed-box', app.mode !== 'play');
  show('#network', app.mode !== 'play');
  $('#season-cards').hidden = true; $('#train-choice').hidden = true;
}
async function pretrained() {
  if (app.api.hasBrain()) return true;
  try {
    const data = await (await fetch('../ai/brains/chien-entraine.json')).json();
    return app.api.importBrain(data);
  } catch { message('Cerveau entraîné introuvable : départ avec un cerveau vierge.'); return false; }
}
async function action(name, arg) {
  if (!app.ready) return;
  audio.unlock();
  if (name === 'play') startGame({ season: arg || app.seasonKey || 'spring', mode: 'play' });
  if (name === 'train') { $('#train-choice').hidden = false; $('#season-cards').hidden = true; }
  if (name === 'train-start') {
    if (app.api.getSetting('dogs.count') < 4) app.api.setDogCount(4); // Entraîner : au moins 4 chiens.
    if (arg === 'trained') await pretrained();
    startGame({ season: app.seasonKey || 'spring', mode: 'train', fresh: arg === 'fresh' });
    panels.refresh();
  }
  if (name === 'observe') {
    if (app.api.getSetting('dogs.count') < 2) app.api.setDogCount(4);
    await pretrained();
    startGame({ season: app.seasonKey || 'spring', mode: 'observe' });
    panels.refresh();
  }
  if (name === 'campaign') startGame({ mode: 'play', campaign: true });
  if (name === 'seasons') { $('#season-cards').hidden = !$('#season-cards').hidden; $('#train-choice').hidden = true; }
  if (name === 'settings') { show('#settings', $('#settings').hidden); panels.refresh(); }
  if (name === 'resume') { app.running = true; show('#menu', false); show('#topbar', true); show('#hud', true); show('#network', app.mode !== 'play'); }
  if (name === 'menu') { app.running = false; show('#menu', true); show('#topbar', false); show('#hud', false); show('#endcard', false); show('#summary', false); show('#network', false); }
}
document.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => action(b.dataset.action)));
document.querySelectorAll('[data-brain]').forEach(b => b.addEventListener('click', () => action('train-start', b.dataset.brain)));
document.querySelectorAll('[data-season]').forEach(b => b.addEventListener('click', () => action('play', b.dataset.season)));
// Fonds des cartes de saison : les photos autorisées (accueil, transitions, bilan uniquement).
const PHOTOS = { spring: 'A Kingdom Landscape_ Castle, Villages, River & Farmers _ AI Art Generator _ Easy-Peasy.AI.jpg', summer: 'Iconic TV Show Locations - LifeShouts.com.jpg',
  autumn: "# This hidden mountain paradise has 46 ancient stone villages frozen in time (Greece's best-kept secret rivals Santorini).jpg", winter: 'Winter fall in scenic countryside with small village and mountains.jpg' };
document.querySelectorAll('[data-season]').forEach(b => b.style.setProperty('--img', `url("../assets/reference/${encodeURIComponent(PHOTOS[b.dataset.season])}")`));
$('#btn-settings').addEventListener('click', () => action('settings'));
$('#close-settings').addEventListener('click', () => show('#settings', false));
$('#btn-network').addEventListener('click', () => show('#network', $('#network').hidden));
$('#close-network').addEventListener('click', () => show('#network', false));
$('#btn-vision').addEventListener('click', () => toggleVision());
$('#btn-menu').addEventListener('click', () => action('menu'));
$('#speed').addEventListener('change', e => { app.local.speed = +e.target.value; });
document.querySelectorAll('[data-camera]').forEach(b => b.addEventListener('click', () => setView(+b.dataset.camera)));
$('#end-replay').addEventListener('click', () => { app.state = app.api.restart(); app.ended = false; show('#endcard', false); });
$('#end-next').addEventListener('click', () => {
  app.state = app.api.nextSeason(); app.ended = false; show('#endcard', false);
  const summary = app.api.summary();
  if (summary && app.state.won) return showSummary(summary);
  if (app.state.season !== app.seasonKey) rebuild();
});
$('#end-menu').addEventListener('click', () => action('menu'));
$('#summary-menu').addEventListener('click', () => action('menu'));
$('#brain-save').addEventListener('click', () => message(app.api.saveBrain() ? 'Cerveau enregistré (navigateur).' : 'Aucun cerveau à enregistrer.'));
$('#brain-load').addEventListener('click', () => message(app.api.loadBrain() ? 'Cerveau chargé.' : 'Aucun cerveau enregistré.'));
$('#brain-export').addEventListener('click', () => {
  const data = app.api.exportBrain(); if (!data) return message('Aucun cerveau à exporter.');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })); a.download = 'cerveau-chien.json'; a.click();
});
$('#brain-import').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  try { app.api.importBrain(JSON.parse(await f.text())); message('Cerveau importé.'); } catch { message('Fichier de cerveau invalide.'); }
});

function setView(mode) {
  app.viewMode = mode;
  document.querySelectorAll('[data-camera]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.camera === mode)));
  $('#reticle').hidden = mode !== 0;
}
function toggleVision() {
  app.vision = !app.vision; vision.setVisible(app.vision);
  $('#btn-vision').setAttribute('aria-pressed', String(app.vision));
}
function message(text) {
  const p = document.createElement('p'); p.textContent = text; $('#messages').append(p);
  setTimeout(() => p.remove(), 3500);
}

// ---------- Entrées ----------
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,select')) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  app.keys.add(e.code);
  if (e.repeat || !app.ready) return;
  audio.unlock();
  if (e.code === 'KeyH' && app.running) { togglePhoto(); return; }
  if (app.photoMode) { if (e.code === 'Enter') takePhoto(); if (e.code === 'Escape') togglePhoto(); return; }
  if (e.code === 'Escape') { if (app.running) action('menu'); else if (app.started) action('resume'); }
  if (!app.running) return;
  const digit = /^Digit([1-8])$/.exec(e.code);
  if (digit) app.state = app.api.setControlled(+digit[1] - 1);
  if (e.code === 'Space') app.api.bark();
  if (e.code === 'KeyV') setView((app.viewMode + 1) % 3);
  // Vision IA : I (bascule) ou TAB maintenu ; D sert au déplacement ZQSD (décision notée dans HANDOFF.md).
  if (e.code === 'KeyI' || e.code === 'Tab') toggleVision();
  if (e.code === 'KeyP') app.paused = !app.paused;
  if (e.code === 'KeyR') { app.state = app.api.restart(); app.ended = false; show('#endcard', false); }
  if (e.code === 'KeyM') { audio.set('muted', !audio.settings.muted); message(audio.settings.muted ? 'Son coupé' : 'Son rétabli'); }
});
addEventListener('keyup', e => { app.keys.delete(e.code); if (e.code === 'Tab' && app.vision) toggleVision(); });
addEventListener('blur', () => app.keys.clear());
canvas.addEventListener('contextmenu', e => e.preventDefault());
const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2(), groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function rayAt(cx, cy) { ndc.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1); raycaster.setFromCamera(ndc, camera); return raycaster; }
// Point du sol sous la souris → coordonnées de la simulation (px). Raycasting Three.js vers le plan y = 0.
function groundAt(cx, cy) {
  const hit = new THREE.Vector3();
  if (!rayAt(cx, cy).ray.intersectPlane(groundPlane, hit)) return null;
  return { x: hit.x / U, y: hit.z / U };
}
canvas.addEventListener('pointerdown', e => {
  audio.unlock();
  if (!app.running || app.photoMode) return;
  if (e.button === 0) {
    // Un clic sur un chien le fait contrôler ; sur un mouton, son cerveau s’affiche ; sinon, cible.
    const picks = herd.pickables(), r = rayAt(e.clientX, e.clientY);
    const hits = r.intersectObjects(picks.map(p => p.object), true);
    if (hits.length) {
      let o = hits[0].object; while (o && !picks.some(p => p.object === o)) o = o.parent;
      const p = picks.find(q => q.object === o);
      if (p && p.type === 'dog') { app.state = app.api.setControlled(p.index); panels.selectedDog = p.index; return; }
      if (p && p.type === 'sheep') { panels.selectedSheep = p.id; panels.tab = 'sheep'; document.querySelector('[data-tab="sheep"]').click(); show('#network', true); return; }
    }
    app.mouse.held = true; app.mouse.x = e.clientX; app.mouse.y = e.clientY;
    app.mouse.target = groundAt(e.clientX, e.clientY);
  }
});
addEventListener('pointerup', () => { app.mouse.held = false; });
// Survol d’un mouton : son nom et son caractère (raycasting, au plus 10 fois par seconde).
let hoverAt = 0;
function hover(e) {
  const tip = $('#tooltip');
  if (!app.running || app.photoMode || performance.now() - hoverAt < 100) { if (!app.running || app.photoMode) tip.hidden = true; return; }
  hoverAt = performance.now();
  // Point du sol sous la souris, puis le mouton le plus proche à moins de 30 px de simulation.
  const g = groundAt(e.clientX, e.clientY);
  let a = null, best = 30 * 30;
  if (g) for (const x of app.state.animals) { const d = (x.x - g.x) ** 2 + (x.y - g.y) ** 2; if (d < best) { best = d; a = x; } }
  if (!a) { tip.hidden = true; return; }
  tip.innerHTML = `<strong>${a.name}</strong> · ${a.character}${a.kind === 'lamb' ? ' · agneau' : ''}`;
  tip.style.left = `${e.clientX}px`; tip.style.top = `${e.clientY}px`; tip.hidden = false;
}
addEventListener('pointermove', e => {
  hover(e);
  app.mouse.x = e.clientX; app.mouse.y = e.clientY;
  if (app.photoMode && e.buttons) { app.free.yaw -= e.movementX * 0.004; app.free.pitch = Math.max(-1.4, Math.min(1.4, app.free.pitch - e.movementY * 0.003)); return; }
  if (e.buttons & 2 && app.viewMode !== 2) { app.yaw -= e.movementX * 0.004; app.pitch = Math.max(-0.9, Math.min(0.6, app.pitch - e.movementY * 0.003)); }
});
// Molette (ou pincement du pavé tactile) : zoom proportionnel au défilement, sur toute la fenêtre sauf
// au-dessus des panneaux et du menu (qui défilent).
addEventListener('wheel', e => {
  if (e.target.closest && e.target.closest('.side, .menu, .card')) return;
  e.preventDefault();
  const dy = e.deltaY * (e.deltaMode === 1 ? 30 : 1);
  if (app.photoMode) { moveFree(0, -dy * 0.02, 0); return; }
  app.zoom = Math.max(6, Math.min(110, app.zoom * Math.exp(dy * 0.0015)));
}, { passive: false });

// Mode photo (H) : interface cachée, simulation en pause, caméra libre (ZQSD, E/C pour monter et descendre,
// souris glissée pour tourner, molette pour avancer), Entrée pour enregistrer une image PNG.
function togglePhoto() {
  app.photoMode = !app.photoMode;
  $('#ui').classList.toggle('cinema', app.photoMode);
  $('#photo-hint').hidden = !app.photoMode;
  if (app.photoMode) {
    app.pausedBefore = app.paused; app.paused = true;
    const d = new THREE.Vector3(); camera.getWorldDirection(d);
    app.free = { pos: camera.position.clone(), yaw: Math.atan2(d.x, d.z), pitch: Math.asin(Math.max(-1, Math.min(1, d.y))) };
  } else app.paused = app.pausedBefore;
}
function moveFree(right, forward, up) {
  const f = app.free, dir = new THREE.Vector3(Math.sin(f.yaw) * Math.cos(f.pitch), Math.sin(f.pitch), Math.cos(f.yaw) * Math.cos(f.pitch));
  const side = new THREE.Vector3(Math.cos(f.yaw), 0, -Math.sin(f.yaw));
  f.pos.addScaledVector(dir, forward).addScaledVector(side, -right).add(new THREE.Vector3(0, up, 0));
  f.pos.y = Math.max(0.3, f.pos.y);
}
function takePhoto() {
  renderer.render(scene, camera);
  canvas.toBlob(blob => {
    const a = document.createElement('a'), t = new Date();
    a.href = URL.createObjectURL(blob);
    a.download = `berger-photo-${t.toISOString().slice(0, 19).replace(/[:T]/g, '-')}.png`;
    a.click();
    app.photos = (app.photos || 0) + 1;
  }, 'image/png');
}

// Entrée du joueur : direction du clavier (selon la caméra) ou point visé à la souris.
function input() {
  if (app.photoMode) return {};
  const k = app.keys, f = +(k.has('KeyW') || k.has('KeyZ') || k.has('ArrowUp')) - +(k.has('KeyS') || k.has('ArrowDown'));
  const r = +(k.has('KeyD') || k.has('ArrowRight')) - +(k.has('KeyA') || k.has('KeyQ') || k.has('ArrowLeft'));
  const sprint = k.has('ShiftLeft') || k.has('ShiftRight');
  if (f || r) {
    app.mouse.target = null;
    const yaw = app.viewMode === 2 ? Math.PI : app.yaw; // Vue aérienne : haut de l’écran = nord.
    return { dir: { x: Math.sin(yaw) * f - Math.cos(yaw) * r, y: Math.cos(yaw) * f + Math.sin(yaw) * r }, sprint };
  }
  if (app.mouse.held) app.mouse.target = groundAt(app.mouse.x, app.mouse.y) || app.mouse.target;
  return { target: app.mouse.target, sprint };
}

// ---------- Caméras ----------
function controlled() { return app.state.dogs.find(d => d.controlled) || app.state.dogs[0]; }
const focus = new THREE.Vector3();
function updateCamera(dt) {
  if (app.photoMode) {
    const k = app.keys, s = 8 * dt * (k.has('ShiftLeft') ? 3 : 1);
    // ZQSD (codes physiques : KeyW/KeyA en AZERTY), E : monter, C : descendre.
    moveFree((+(k.has('KeyD') || k.has('ArrowRight')) - +(k.has('KeyQ') || k.has('KeyA') || k.has('ArrowLeft'))) * s,
      (+(k.has('KeyZ') || k.has('KeyW') || k.has('ArrowUp')) - +(k.has('KeyS') || k.has('ArrowDown'))) * s, (+k.has('KeyE') - +k.has('KeyC')) * s);
    const f = app.free;
    camera.position.copy(f.pos);
    camera.lookAt(f.pos.x + Math.sin(f.yaw) * Math.cos(f.pitch), f.pos.y + Math.sin(f.pitch), f.pos.z + Math.cos(f.yaw) * Math.cos(f.pitch));
    focus.set(f.pos.x, 0, f.pos.z);
    return;
  }
  // Vue « photo » (captures comparées aux images de la vallée) : depuis le sud, vers les montagnes.
  if (app.photo) { camera.position.set(...app.photo.pos); camera.lookAt(...app.photo.at); focus.set(app.photo.at[0], 0, app.photo.at[2]); return; }
  if (!app.running) { // Menu : survol lent de la vallée.
    const t = performance.now() / 1000 * 0.05, cx = 52, cz = 30;
    camera.position.set(cx + Math.cos(t) * 55, 32, cz + Math.sin(t) * 40); camera.lookAt(cx, 0, cz); focus.set(cx, 0, cz); return;
  }
  const d = controlled(), x = d.x * U, z = d.y * U;
  focus.lerp(new THREE.Vector3(x, 0, z), Math.min(1, dt * 6));
  if (app.viewMode === 0) { // Yeux du chien.
    camera.position.set(x, 0.63, z);
    camera.lookAt(x + Math.sin(app.yaw) * 5, 0.63 + Math.tan(app.pitch) * 5, z + Math.cos(app.yaw) * 5);
  } else if (app.viewMode === 1) { // Derrière le chien.
    const dist = Math.max(3, app.zoom * 0.15);
    camera.position.set(x - Math.sin(app.yaw) * dist, 1.2 + dist * 0.35, z - Math.cos(app.yaw) * dist);
    camera.lookAt(x + Math.sin(app.yaw) * 4, 0.6 + Math.tan(app.pitch) * 4, z + Math.cos(app.yaw) * 4);
  } else { // Vue aérienne qui suit le chien contrôlé ; molette : zoom.
    camera.position.set(focus.x, app.zoom * 0.85, focus.z + app.zoom * 0.55);
    camera.lookAt(focus);
  }
}
function worldToScreen(x, y) { const v = new THREE.Vector3(x * U, 0, y * U).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }

// ---------- HUD ----------
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function hud() {
  const s = app.state, d = controlled();
  $('#season-title').textContent = s.seasonName + (s.campaign ? ` · année ${s.campaign}/4` : '');
  $('#phase').textContent = [s.mode === 'train' ? `Entraînement · génération ${s.generation}` : s.mode === 'observe' ? 'Observation (meilleur cerveau)' : s.objective, s.phase].filter(Boolean).join(' · ');
  $('#count').textContent = `${s.saved} / ${s.total} à l’abri`;
  $('#clock').textContent = fmt(s.elapsed);
  $('#losses').textContent = s.losses ? `Pertes : ${s.losses}` : '';
  $('#dog-name').textContent = `Chien : ${d.name}${d.leader ? ' 👑' : ''}`;
  $('#energy').value = d.endurance;
  $('#barkbar').value = 1 - d.barkCooldown / 3;
  $('#fps').textContent = `${app.fps} img/s`;
  for (const m of s.messages) if (!app.lastMessages?.includes(m)) message(m);
  app.lastMessages = s.messages;
}
function showEnd() {
  const s = app.state;
  $('#end-title').textContent = s.won ? `${s.seasonName} réussi !` : s.defeat;
  $('#end-stars').textContent = s.won ? '★'.repeat(s.stars) + '☆'.repeat(3 - s.stars) : '';
  $('#end-detail').textContent = `${s.saved} / ${s.total} animaux à l’abri · ${fmt(s.elapsed)}${s.losses ? ` · pertes : ${s.losses}` : ''}`;
  $('#end-points tbody').replaceChildren(...s.dogs.map(d => { const tr = document.createElement('tr'); for (const c of [d.name + (d.leader ? ' 👑' : ''), d.controlled ? 'joueur' : d.ownMode, d.score]) { const td = document.createElement('td'); td.textContent = c; tr.append(td); } return tr; }));
  $('#end-next').disabled = !s.won || (!s.nextSeason && !s.campaign);
  $('#end-next').textContent = s.campaign && !s.nextSeason ? 'Bilan de l’année' : 'Saison suivante';
  show('#endcard', true);
  audio.jingle(s.won);
}
function showSummary(sum) {
  const body = $('#summary tbody'); body.replaceChildren();
  for (const r of sum.results) { const tr = document.createElement('tr'); for (const c of [r.name, r.saved, r.lost, fmt(r.time), '★'.repeat(r.stars)]) { const td = document.createElement('td'); td.textContent = c; tr.append(td); } body.append(tr); }
  const t = sum.totals, tr = document.createElement('tr');
  for (const c of ['Année', `${t.saved} / ${t.initial}`, t.lost, fmt(t.time), `${t.stars} / ${t.maxStars}`]) { const th = document.createElement('th'); th.textContent = c; tr.append(th); }
  $('#summary tfoot').replaceChildren(tr);
  show('#summary', true);
}

// ---------- Boucle ----------
let previous = performance.now(), accumulator = 0, fpsTimer = 0, fpsFrames = 0, slowTimer = 0, bleatTimer = 0;
function render(now) {
  requestAnimationFrame(render);
  const dt = Math.min((now - previous) / 1000, 0.1); previous = now;
  if (!app.ready) return;
  fpsTimer += dt; fpsFrames++;
  if (fpsTimer >= 0.5) { app.fps = Math.round(fpsFrames / fpsTimer); fpsTimer = 0; fpsFrames = 0; }
  const speed = app.mode === 'play' ? 1 : app.local.speed;
  if (app.running && !app.paused) {
    accumulator += dt;
    let guard = 0;
    while (accumulator >= 1 / 60 && guard++ < 4) { app.state = app.api.step(input(), speed); app.steps += speed; accumulator -= 1 / 60; handleEvents(); }
    if (guard >= 4) accumulator = 0;
    if (app.state.season !== app.seasonKey) rebuild();
    if (app.mode === 'play' && (app.state.won || app.state.lost) && !app.ended) { app.ended = true; showEnd(); }
  }
  const animDt = app.running && !app.paused ? dt * Math.min(speed, 2) : 0;
  herd.sync(app.state, animDt);
  props.update(app.state, now / 1000);
  updateCamera(dt);
  // Lumière qui suit la zone vue (ombres nettes autour du chien) ; nuit de l’hiver.
  sun.position.set(focus.x - 20, 45, focus.z + 18); sun.target.position.copy(focus);
  const night = app.state.night;
  app.state.dogs.slice(0, 4).forEach((d, i) => { dogLights[i].intensity = night ? 60 : 0; dogLights[i].position.set(d.x * U, 2.5, d.y * U); });
  lantern.intensity = night ? 40 : 0;
  const t = now / 1000;
  valley.update(dt, t, app.state.gateOpen);
  if (speed <= 2) { weather.update(dt, t, focus, app.state.wind); smoke.update(dt, app.state.wind); }
  if (app.vision) { vision.update(app.api.debug()); vision.updateLabels(app.state); }
  audio.update(dt, { x: camera.position.x, z: camera.position.z, yaw: Math.atan2(focus.x - camera.position.x, focus.z - camera.position.z) },
    { hunting: app.state.wolves.some(w => w.state === 'hunting'), church: valley.church ? { x: valley.church.x * U, z: valley.church.y * U } : null });
  slowTimer += dt;
  if (slowTimer > 0.25 && app.running) { slowTimer = 0; hud(); if (!$('#network').hidden) panels.update(app.state); }
  // Bêlements : de temps en temps un animal effrayé (agneaux plus aigus).
  bleatTimer -= dt;
  if (bleatTimer <= 0 && app.running) {
    bleatTimer = 1.2 + Math.random() * 2.5;
    const scared = app.state.animals.filter(a => !a.penned && (a.fear > 0.3 || Math.random() < 0.05));
    if (scared.length) { const a = scared[Math.floor(Math.random() * scared.length)]; audio.bleat(a.x * U, a.y * U, a.kind === 'lamb'); }
  }
  if (app.mode === 'play' || speed <= 2 || app.frames % 3 === 0) renderer.render(scene, camera); // ×4, ×8 : rendu allégé
  app.frames++;
}
function handleEvents() {
  for (const e of app.state.events) {
    if (e.type === 'bark') { herd.bark(e.dog); audio.bark(e.x * U, e.y * U); }
    if (e.type === 'capture') audio.howl(e.x * U, e.y * U);
  }
  for (const w of app.state.wolves) if (!app.lastHowl.has(w.id)) { app.lastHowl.add(w.id); audio.howl(w.x * U, w.y * U); }
}
init().catch(err => { $('#loading').textContent = 'Chargement impossible. Rechargez la page.'; console.error(err); });
requestAnimationFrame(render);
