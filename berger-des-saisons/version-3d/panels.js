// Panneaux de l’interface 3D : réglages (gauche) et cerveau des chiens / des moutons (droite).
// Les réglages écrivent dans CONFIG de la simulation par berger3D.setSetting ; le panneau du réseau
// lit les poids (getWeights du modèle du prof) et les dernières entrées/sorties ; l’activation de la
// couche cachée n’est recalculée que pour l’affichage.

// Réglages : [groupe, chemin dans CONFIG (ou clé locale « local. »), libellé, min, max, pas].
export const SETTINGS = [
  ['Effectifs', 'dogs.count', 'Chiens', 1, 8, 1],
  ['Effectifs', 'sheep.count', 'Moutons', 10, 60, 1],
  ['Effectifs', 'lamb.count', 'Agneaux', 0, 10, 1],
  ['Effectifs', 'wolves.count', 'Loups (automne)', 0, 6, 1],
  ['Effectifs', 'enclosures.count', 'Enclos', 1, 3, 1],
  ['Moutons', 'sheep.maxSpeed', 'Vitesse max', 0.5, 4, 0.1],
  ['Moutons', 'sheep.maxForce', 'Force max', 0.05, 1, 0.01],
  ['Moutons', 'sheep.perceptionRadius', 'Rayon de perception (séparation)', 25, 120, 5],
  ['Moutons', 'sheep.fearRadius', 'Rayon de peur', 50, 280, 5],
  ['Moutons', 'flockWeights.separation', 'Poids séparation', 0, 6, 0.1],
  ['Moutons', 'flockWeights.align', 'Poids alignement', 0, 6, 0.1],
  ['Moutons', 'flockWeights.cohesion', 'Poids cohésion', 0, 6, 0.1],
  ['Moutons', 'flockWeights.flee', 'Poids fuite', 0, 6, 0.1],
  ['Moutons', 'flockWeights.followLeader', 'Poids suivi du bélier', 0, 6, 0.1],
  ['Chiens', 'dog.maxSpeed', 'Vitesse max', 1, 8, 0.1],
  ['Chiens', 'dog.maxForce', 'Force max', 0.05, 1, 0.01],
  ['Chiens', 'dog.sprintMultiplier', 'Sprint (×)', 1, 3, 0.1],
  ['Chiens', 'bark.radius', 'Rayon d’aboiement', 80, 400, 10],
  ['Chiens', 'bark.cooldownSeconds', 'Recharge de l’aboiement (s)', 0.5, 8, 0.5],
  ['Loups', 'wolves.maxSpeed', 'Vitesse', 1, 4, 0.1],
  ['Loups', 'wolves.detectRadius', 'Rayon de détection', 60, 400, 10],
  ['Loups', 'wolves.respawnSeconds', 'Temps de retour (s)', 10, 120, 5],
  ['Apprentissage', 'learning.mutationRate', 'Taux de mutation', 0, 0.5, 0.01],
  ['Apprentissage', 'learning.generationSeconds', 'Durée d’une génération (s)', 10, 180, 5],
  ['Apprentissage', 'learning.tournamentSize', 'Taille du tournoi', 1, 8, 1],
  ['Simulation et affichage', 'local.speed', 'Vitesse de simulation (×)', 1, 8, 1],
  ['Simulation et affichage', 'local.grass', 'Herbe (densité)', 0, 1, 0.1],
  ['Simulation et affichage', 'local.shadows', 'Ombres (0/1)', 0, 1, 1],
  ['Simulation et affichage', 'local.master', 'Volume général', 0, 1, 0.05],
  ['Simulation et affichage', 'local.music', 'Volume de la musique', 0, 1, 0.05],
  ['Simulation et affichage', 'local.effects', 'Volume des effets', 0, 1, 0.05]
];
export const LOCAL_DEFAULTS = { speed: 1, grass: 0.7, shadows: 1, master: 0.8, music: 0.5, effects: 0.8 };
const STORE = 'berger-des-saisons.reglages-3d';
const MODES = [['rest', 'Au repos'], ['follow', 'Suivre mon chien'], ['ai', 'IA']];

export class Panels {
  // app : { api(), local, onLocal(key, value), onSim(path), status(text) }.
  constructor(app) {
    this.app = app;
    this.body = document.querySelector('#settings-body');
    this.controls = new Map();
    this.tab = 'dog';
    this.selectedDog = null; // null : le leader.
    this.selectedSheep = null;
    const groups = new Map();
    for (const [group, path, label, min, max, step] of SETTINGS) {
      if (!groups.has(group)) {
        const d = document.createElement('details'); d.className = 'group'; d.open = group === 'Effectifs';
        const s = document.createElement('summary'); s.textContent = group; d.append(s); this.body.append(d); groups.set(group, d);
      }
      groups.get(group).append(this.slider(path, label, min, max, step));
    }
    // Vision IA : calques.
    const vis = document.createElement('details'); vis.className = 'group';
    vis.innerHTML = '<summary>Vision IA (calques)</summary>';
    for (const [k, l] of [['forces', 'Forces'], ['avoid', 'Vecteurs ahead (évitement)'], ['colliders', 'Colliders'], ['labels', 'Comportement dominant']]) {
      const lab = document.createElement('label'); lab.className = 'setting';
      lab.innerHTML = `<span>${l}</span><input type="checkbox" checked data-layer="${k}">`;
      vis.append(lab);
    }
    vis.addEventListener('change', e => { if (e.target.dataset.layer) app.onLayer(e.target.dataset.layer, e.target.checked); });
    this.body.append(vis);
    document.querySelector('#defaults').addEventListener('click', () => this.defaults());
    document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
      this.tab = b.dataset.tab;
      document.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      document.querySelector('#dog-tab').hidden = this.tab !== 'dog';
    }));
  }

  value(path) { return path.startsWith('local.') ? this.app.local[path.slice(6)] : this.app.api().getSetting(path); }

  slider(path, label, min, max, step) {
    const wrap = document.createElement('div'); wrap.className = 'setting';
    const name = document.createElement('span'); name.textContent = label;
    const out = document.createElement('output');
    const ctl = document.createElement('div'); ctl.className = 'ctl';
    const minus = document.createElement('button'); minus.textContent = '−'; minus.type = 'button'; minus.setAttribute('aria-label', `${label} moins`);
    const input = document.createElement('input'); Object.assign(input, { type: 'range', min, max, step }); input.setAttribute('aria-label', label);
    const plus = document.createElement('button'); plus.textContent = '+'; plus.type = 'button'; plus.setAttribute('aria-label', `${label} plus`);
    ctl.append(minus, input, plus); wrap.append(name, out, ctl);
    const decimals = step < 1 ? (String(step).split('.')[1] || '').length : 0;
    const set = v => {
      v = Math.min(max, Math.max(min, +(+v).toFixed(decimals)));
      input.value = v; out.textContent = v;
      this.apply(path, v);
    };
    input.addEventListener('change', () => set(input.value));
    input.addEventListener('input', () => { out.textContent = input.value; });
    minus.addEventListener('click', () => set(+input.value - step));
    plus.addEventListener('click', () => set(+input.value + step));
    this.controls.set(path, { input, out, set });
    return wrap;
  }

  // Applique un réglage (simulation ou affichage) et l’enregistre.
  apply(path, v) {
    if (path.startsWith('local.')) { this.app.local[path.slice(6)] = v; this.app.onLocal(path.slice(6), v); }
    else { this.app.api().setSetting(path, v); this.app.onSim(path); }
    this.save();
  }

  refresh() { for (const [path, c] of this.controls) { const v = this.value(path); if (v !== undefined) { c.input.value = v; c.out.textContent = v; } } }

  save() {
    const data = {};
    for (const path of this.controls.keys()) data[path] = this.value(path);
    try { localStorage.setItem(STORE, JSON.stringify(data)); } catch { /* stockage refusé */ }
  }

  // Réglages enregistrés : appliqués au chargement (la simulation est prête).
  restore() {
    let data = null;
    try { data = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch { data = null; }
    if (data) for (const [path, v] of Object.entries(data)) {
      if (!this.controls.has(path) || v === undefined) continue;
      if (path.startsWith('local.')) this.app.local[path.slice(6)] = v;
      else if (this.value(path) !== v) this.app.api().setSetting(path, v);
    }
    this.refresh();
  }

  defaults() {
    const api = this.app.api();
    for (const [path, c] of this.controls) {
      const v = path.startsWith('local.') ? LOCAL_DEFAULTS[path.slice(6)] : api.getDefault(path);
      if (v !== undefined && v !== this.value(path)) c.set(v);
    }
    this.refresh();
    document.querySelector('#settings-status').textContent = 'Valeurs par défaut rétablies.';
  }

  // Tableau des chiens : nom, mode (modifiable), points, rôle ; bouton « Contrôler ».
  dogsTable(state) {
    const body = document.querySelector('#dogs-table tbody');
    const key = state.dogs.map(d => d.name + d.ownMode + d.controlled + d.leader + d.mode).join('|') + state.mode;
    if (body.dataset.key !== key) {
      body.dataset.key = key;
      body.replaceChildren(...state.dogs.map((d, i) => {
        const tr = document.createElement('tr');
        if (d.leader) tr.className = 'leader';
        if (d.controlled) tr.classList.add('controlled');
        const sel = document.createElement('select');
        if (d.controlled && state.mode === 'play') sel.innerHTML = '<option>Joueur</option>', sel.disabled = true;
        else if (state.mode !== 'play') sel.innerHTML = '<option>IA</option>', sel.disabled = true;
        else for (const [m, l] of MODES) { const o = document.createElement('option'); o.value = m; o.textContent = l; o.selected = d.ownMode === m; sel.append(o); }
        sel.addEventListener('change', () => this.app.api().setDogMode(i, sel.value));
        const ctl = document.createElement('button'); ctl.textContent = d.controlled ? 'Contrôlé' : 'Contrôler'; ctl.disabled = d.controlled || state.mode !== 'play';
        ctl.addEventListener('click', () => this.app.api().setControlled(i));
        const show = document.createElement('button'); show.textContent = 'Cerveau'; show.addEventListener('click', () => { this.selectedDog = i; });
        const cells = [`${i + 1} · ${d.name}`, sel, '', d.leader ? 'leader' : d.mode === 'ai' ? 'apprenti' : d.controlled ? 'joueur' : '—', ctl];
        for (const c of cells) { const td = document.createElement('td'); if (typeof c === 'string') td.textContent = c; else td.append(c); tr.append(td); }
        tr.children[4].append(show);
        return tr;
      }));
    }
    [...body.children].forEach((tr, i) => { if (state.dogs[i]) tr.children[2].textContent = state.dogs[i].score; });
    document.querySelector('#generation').textContent = `— génération ${state.generation}`;
  }

  // Dessin du réseau : entrées, couche cachée, sorties ; liens verts (poids > 0) ou rouges, épaisseur
  // selon la force ; neurones colorés selon l’activation.
  drawBrain(view) {
    const c = document.querySelector('#brain'), x = c.getContext('2d'), W = c.width, H = c.height;
    x.clearRect(0, 0, W, H);
    const title = document.querySelector('#brain-title');
    if (!view) { title.textContent = this.tab === 'dog' ? 'Aucun chien IA : passez un chien en mode IA, ou choisissez Entraîner.' : 'Aucun mouton avec un cerveau.'; return; }
    title.textContent = this.tab === 'dog' ? `Cerveau de ${view.name}${view.leader ? ' (leader, partagé par tous les chiens IA)' : ''}`
      : `Cerveau du mouton ${view.heir ? 'héritier ' : ''}· génération ${view.generation} · santé ${Math.round(view.health * 100)} %`;
    const [W1, b1, W2] = view.weights, nI = view.inputs, nH = view.hidden, nO = view.outputs;
    const inp = view.input.length ? view.input : new Array(nI).fill(0);
    const sig = v => 1 / (1 + Math.exp(-v));
    const hid = []; for (let j = 0; j < nH; j++) { let s = b1[j]; for (let i = 0; i < nI; i++) s += inp[i] * W1[i * nH + j]; hid.push(sig(s)); }
    const out = view.output.length ? view.output : new Array(nO).fill(0);
    const col = [112, 200, 282], yOf = (k, n) => 18 + (k + 0.5) * ((H - 26) / n);
    const link = w => { x.strokeStyle = w > 0 ? `rgba(40,150,80,${0.25 + Math.min(0.75, Math.abs(w) / 2)})` : `rgba(200,60,40,${0.25 + Math.min(0.75, Math.abs(w) / 2)})`; x.lineWidth = Math.min(4, 0.3 + Math.abs(w) * 1.5); };
    for (let i = 0; i < nI; i++) for (let j = 0; j < nH; j++) { link(W1[i * nH + j]); x.beginPath(); x.moveTo(col[0], yOf(i, nI)); x.lineTo(col[1], yOf(j, nH)); x.stroke(); }
    for (let j = 0; j < nH; j++) for (let k = 0; k < nO; k++) { link(W2[j * nO + k]); x.beginPath(); x.moveTo(col[1], yOf(j, nH)); x.lineTo(col[2], yOf(k, nO)); x.stroke(); }
    const node = (cx, cy, a) => { x.fillStyle = `rgb(${255},${Math.round(250 - a * 120)},${Math.round(230 - a * 200)})`; x.strokeStyle = '#5a4630'; x.lineWidth = 1; x.beginPath(); x.arc(cx, cy, 7, 0, 7); x.fill(); x.stroke(); };
    x.font = '11px system-ui'; x.fillStyle = '#2a2418';
    for (let i = 0; i < nI; i++) { node(col[0], yOf(i, nI), inp[i]); x.fillStyle = '#2a2418'; x.textAlign = 'right'; x.fillText(view.inputLabels[i] || `e${i}`, col[0] - 11, yOf(i, nI) + 4); }
    for (let j = 0; j < nH; j++) node(col[1], yOf(j, nH), hid[j]);
    for (let k = 0; k < nO; k++) { node(col[2], yOf(k, nO), out[k]); x.fillStyle = '#2a2418'; x.textAlign = 'left'; x.fillText(`${view.outputLabels[k] || 's' + k} ${out[k].toFixed(2)}`, col[2] + 11, yOf(k, nO) + 4); }
  }

  // Courbe d’apprentissage : meilleurs points et points moyens par génération.
  drawCurve(history) {
    const c = document.querySelector('#curve'), x = c.getContext('2d'), W = c.width, H = c.height;
    x.clearRect(0, 0, W, H);
    x.fillStyle = '#5a4630'; x.font = '11px system-ui';
    if (!history.length) { x.fillText('La courbe apparaît après la première génération des chiens IA.', 10, H / 2); return; }
    const max = Math.max(10, ...history.map(h => h.best)), min = Math.min(0, ...history.map(h => h.mean));
    const px = i => 30 + (i / Math.max(1, history.length - 1)) * (W - 40), py = v => H - 18 - ((v - min) / (max - min)) * (H - 30);
    x.strokeStyle = '#c9bfa3'; x.beginPath(); x.moveTo(30, py(0)); x.lineTo(W - 10, py(0)); x.stroke();
    for (const [key, color] of [['best', '#b48a1e'], ['mean', '#4f7d32']]) {
      x.strokeStyle = color; x.lineWidth = 2; x.beginPath();
      history.forEach((h, i) => (i ? x.lineTo(px(i), py(h[key])) : x.moveTo(px(i), py(h[key])))); x.stroke();
    }
    x.fillText(String(max), 4, py(max) + 4); x.fillText(`gén. ${history[0].generation}`, 30, H - 4); x.textAlign = 'right'; x.fillText(`gén. ${history[history.length - 1].generation}`, W - 8, H - 4); x.textAlign = 'left';
  }

  update(state) {
    const api = this.app.api();
    if (this.tab === 'dog') {
      this.dogsTable(state);
      this.drawCurve(state.history);
      this.drawBrain(api.dogBrain(this.selectedDog ?? -1));
    } else this.drawBrain(api.sheepBrain(this.selectedSheep));
  }
}
