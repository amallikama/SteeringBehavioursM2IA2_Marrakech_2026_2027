// Course du scénario 5 : compte à rebours, chronomètre, classement, fin de course,
// score et meilleur temps. La course ne déplace aucun agent : elle lit leur
// progression (laps, raceDistance) calculée par countLaps() dans sketch.js et
// n'autorise les déplacements qu'après le « GO ». Son affichage (texte, tableau)
// ne bouge pas : ce n'est donc pas un Vehicle.
class Race {
  constructor() {
    this.reset();
  }

  // États : COUNTDOWN (départ arrêté), RUNNING, FINISHED (le joueur a fini).
  reset() {
    this.state = "COUNTDOWN";
    this.countdown = CONFIG.race.countdown;
    this.goTimer = 0;
    this.elapsed = 0;
    this.laps = CONFIG.race.laps;
    this.finishOrder = [];
    this.result = null;
    this.bestTime = Race.loadBestTime(this.laps);
  }

  get running() {
    return this.state !== "COUNTDOWN";
  }

  // dt en secondes (deltaTime / 1000).
  update(dt, racers, player) {
    if (this.state === "COUNTDOWN") {
      this.countdown -= dt;
      if (this.countdown <= 0) {
        this.state = "RUNNING";
        this.goTimer = CONFIG.race.goDuration;
      }
      return;
    }
    this.goTimer = Math.max(0, this.goTimer - dt);
    if (this.state === "FINISHED") return;
    this.elapsed += dt;
    // Arrivée : chaque skieur qui boucle ses tours reçoit son temps, dans l'ordre.
    for (const racer of racers) {
      if (racer.finishTime === null && racer.laps >= this.laps) {
        racer.finishTime = this.elapsed;
        this.finishOrder.push(racer);
      }
    }
    if (player.finishTime !== null) this.finish(racers, player);
  }

  // Classement : les arrivés par ordre d'arrivée, puis les autres par distance
  // parcourue depuis le départ, décroissante.
  ranking(racers) {
    const running = racers.filter(racer => racer.finishTime === null)
      .sort((a, b) => b.raceDistance - a.raceDistance);
    return [...this.finishOrder, ...running];
  }

  positionOf(racer, racers) {
    return this.ranking(racers).indexOf(racer) + 1;
  }

  // Score = points de place + bonus de temps.
  //   place : (nombre de skieurs − position + 1) × 100 ;
  //   temps : 10 points par seconde d'avance sur laps × parLapTime, jamais négatif.
  finish(racers, player) {
    const settings = CONFIG.race;
    this.state = "FINISHED";
    const ranking = this.ranking(racers);
    const position = ranking.indexOf(player) + 1;
    const placePoints = (racers.length - position + 1) * 100;
    const timeBonus = Math.max(0, Math.round((this.laps * settings.parLapTime - player.finishTime) * settings.timeBonusPerSecond));
    const previousBest = this.bestTime;
    const record = previousBest === null || player.finishTime < previousBest;
    if (record) {
      this.bestTime = player.finishTime;
      Race.saveBestTime(this.laps, player.finishTime);
    }
    this.result = { ranking, position, time: player.finishTime, score: placePoints + timeBonus, placePoints, timeBonus, record };
  }

  // localStorage peut être indisponible (navigation privée, fichier local) :
  // chaque accès est protégé et le jeu fonctionne sans.
  static loadBestTime(laps) {
    try {
      const value = parseFloat(localStorage.getItem(`${CONFIG.race.storageKey}.${laps}`));
      return Number.isFinite(value) ? value : null;
    } catch {
      return null;
    }
  }

  static saveBestTime(laps, time) {
    try {
      localStorage.setItem(`${CONFIG.race.storageKey}.${laps}`, String(time));
    } catch {
      // Sauvegarde impossible : le record reste affiché pour cette partie.
    }
  }

  static formatTime(seconds) {
    if (seconds === null) return "—";
    const minutes = Math.floor(seconds / 60);
    const rest = seconds - minutes * 60;
    return `${minutes}:${rest.toFixed(2).padStart(5, "0")}`;
  }

  static ordinal(position) {
    return position === 1 ? "1er" : `${position}e`;
  }

  // Panneau en haut à gauche, sous la barre des réglages : chrono, tour, position.
  showHud(racers, player) {
    const position = this.positionOf(player, racers);
    const lap = Math.min(this.laps, player.laps + 1);
    push();
    noStroke();
    fill(16, 25, 35, 215);
    rect(16, 58, 250, 104, 10);
    fill("#ffffff");
    textFont("system-ui, sans-serif");
    textStyle(BOLD);
    textAlign(LEFT, TOP);
    textSize(30);
    text(Race.formatTime(this.elapsed), 30, 66);
    textSize(17);
    text(`Tour ${lap}/${this.laps}`, 30, 106);
    fill(CONFIG.player.color);
    text(`${Race.ordinal(position)} / ${racers.length}`, 150, 106);
    fill("#c3d3df");
    textStyle(NORMAL);
    textSize(13);
    text(`Meilleur temps ${Race.formatTime(this.bestTime)}`, 30, 136);
    pop();
  }

  // Compte à rebours 3, 2, 1 puis GO. La taille pulse à chaque seconde
  // (animation du dessin uniquement).
  showCountdown() {
    let label = null;
    let phase = 0;
    if (this.state === "COUNTDOWN") {
      label = String(Math.ceil(this.countdown));
      phase = this.countdown - Math.floor(this.countdown);
    } else if (this.goTimer > 0) {
      label = "GO";
      phase = this.goTimer / CONFIG.race.goDuration;
    }
    if (!label) return;
    push();
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(120 + phase * 60);
    stroke("#101923");
    strokeWeight(8);
    fill(label === "GO" ? "#2fe0b4" : "#ffffff");
    text(label, width / 2, height / 2);
    pop();
  }

  // Écran de fin : classement (8 premiers, et le joueur s'il est plus loin),
  // temps, score et meilleur temps.
  showEndScreen(player) {
    if (this.state !== "FINISHED") return;
    const result = this.result;
    push();
    noStroke();
    fill(16, 25, 35, 225);
    rectMode(CENTER);
    rect(width / 2, height / 2, 560, 520, 16);
    rectMode(CORNER);
    textAlign(CENTER, TOP);
    textStyle(BOLD);
    fill("#ffffff");
    textSize(40);
    text("Arrivée !", width / 2, height / 2 - 240);
    textSize(22);
    fill(CONFIG.player.color);
    text(`Vous finissez ${Race.ordinal(result.position)} sur ${result.ranking.length}`, width / 2, height / 2 - 185);
    const shown = result.ranking.slice(0, 8);
    if (!shown.includes(player)) shown.push(player);
    textAlign(LEFT, TOP);
    textSize(16);
    shown.forEach((racer, row) => {
      const y = height / 2 - 140 + row * 26;
      const rank = result.ranking.indexOf(racer) + 1;
      fill(racer.color);
      rect(width / 2 - 200, y + 3, 14, 14, 3);
      fill(racer === player ? CONFIG.player.color : "#eef5fa");
      textStyle(racer === player ? BOLD : NORMAL);
      const name = racer === player ? "Vous" : `Skieur ${racer.colorIndex + 1}`;
      const time = racer.finishTime === null ? "en course" : Race.formatTime(racer.finishTime);
      text(`${Race.ordinal(rank)}  ${name}`, width / 2 - 175, y);
      textAlign(RIGHT, TOP);
      text(time, width / 2 + 200, y);
      textAlign(LEFT, TOP);
    });
    textAlign(CENTER, TOP);
    textStyle(BOLD);
    fill("#ffffff");
    textSize(20);
    text(`Temps ${Race.formatTime(result.time)}   ·   Score ${result.score}`, width / 2, height / 2 + 115);
    textStyle(NORMAL);
    textSize(15);
    fill("#c3d3df");
    text(`Place ${result.placePoints} + bonus de temps ${result.timeBonus}`, width / 2, height / 2 + 147);
    fill(result.record ? "#2fe0b4" : "#c3d3df");
    text(result.record ? "Nouveau meilleur temps !" : `Meilleur temps ${Race.formatTime(this.bestTime)}`, width / 2, height / 2 + 175);
    fill("#ffffff");
    text("Appuyez sur R pour rejouer", width / 2, height / 2 + 215);
    pop();
  }
}
