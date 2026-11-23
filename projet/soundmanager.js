// Musique et effets sonores avec p5.sound.
// Les navigateurs bloquent la lecture audio tant que la page n'a reçu aucune
// interaction : start() est appelé au premier clic ou à la première touche,
// et userStartAudio() réveille alors le contexte audio.
class SoundManager {
  // À construire dans preload() : loadSound() y bloque setup() jusqu'au chargement.
  constructor() {
    const settings = CONFIG.sound;
    this.started = false;
    this.music = loadSound(settings.files.music);
    // play(…, rate) modifie aussi la hauteur de la voix déjà en cours sur le même
    // SoundFile. Chaque effet dispose donc d'une réserve de copies indépendantes,
    // dont la taille limite aussi le nombre de lectures simultanées de cet effet.
    this.effects = {};
    for (const name of Object.keys(settings.files)) {
      if (name === "music") continue;
      this.effects[name] = Array.from({ length: settings.voicesPerEffect }, () => loadSound(settings.files[name]));
    }
  }

  start() {
    if (this.started) return Promise.resolve();
    this.started = true;
    return userStartAudio().then(() => {
      this.applyVolumes();
      this.music.loop();
    });
  }

  // La sourdine coupe la sortie générale : la musique et les effets en cours se taisent.
  applyVolumes() {
    const settings = CONFIG.sound;
    outputVolume(settings.muted ? 0 : 1);
    this.music.setVolume(settings.musicVolume / 100);
  }

  activeVoices() {
    let count = 0;
    for (const pool of Object.values(this.effects)) {
      for (const voice of pool) if (voice.isPlaying()) count++;
    }
    return count;
  }

  // Joue un effet sur une copie libre, avec une vitesse de lecture tirée dans
  // [rateMin, rateMax] pour varier légèrement la hauteur et éviter la répétition.
  // L'effet est ignoré si toutes ses copies jouent ou si maxVoices est atteint.
  play(name) {
    const settings = CONFIG.sound;
    if (!this.started || settings.muted || settings.effectsVolume === 0) return;
    if (this.activeVoices() >= settings.maxVoices) return;
    const voice = this.effects[name].find(sound => !sound.isPlaying());
    if (!voice) return;
    voice.play(0, random(settings.rateMin, settings.rateMax), settings.effectsVolume / 100);
  }
}
