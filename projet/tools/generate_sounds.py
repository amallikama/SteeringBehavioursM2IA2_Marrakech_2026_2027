"""Synthèse des sons du projet dans projet/assets/sounds/.

Les sons sont créés de toutes pièces par ce script (aucun échantillon externe),
ils sont donc libres de droits et placés sous licence CC0.
Usage : python3 projet/tools/generate_sounds.py (nécessite numpy).
"""
from pathlib import Path
import wave

import numpy as np

RATE = 22050
OUT = Path(__file__).resolve().parent.parent / "assets" / "sounds"
rng = np.random.default_rng(7)


def note(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def save(name, signal, peak=0.85):
    signal = signal / max(1e-9, np.max(np.abs(signal))) * peak
    data = (signal * 32767).astype("<i2")
    with wave.open(str(OUT / name), "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(data.tobytes())
    print(f"{name}: {len(signal) / RATE:.2f} s")


def tone(freq, duration, shape="sine"):
    t = np.arange(int(duration * RATE)) / RATE
    phase = 2 * np.pi * freq * t
    if shape == "triangle":
        return 2 / np.pi * np.arcsin(np.sin(phase))
    if shape == "soft-saw":
        return sum(np.sin(phase * k) / k for k in range(1, 6)) * 0.6
    return np.sin(phase)


def declick(envelope, attack=0.005, release=0.02):
    # Attaque et relâchement courts : une note qui commence ou finit à une
    # amplitude non nulle produit un clic audible.
    n = len(envelope)
    a = min(n, int(attack * RATE))
    r = min(n, int(release * RATE))
    envelope = envelope.copy()
    envelope[:a] *= np.linspace(0, 1, a)
    envelope[n - r:] *= np.linspace(1, 0, r)
    return envelope


def add_circular(buffer, start, sound):
    # Ajout modulo la longueur : les queues de notes reviennent au début,
    # ce qui rend la boucle musicale continue.
    index = (np.arange(len(sound)) + start) % len(buffer)
    np.add.at(buffer, index, sound)


def music():
    bpm = 110
    beat = 60 / bpm
    bars = 8
    total = int(bars * 4 * beat * RATE)
    out = np.zeros(total)
    # Progression la mineur : Am, F, C, G, deux fois.
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]] * 2
    sixteenth = beat / 4
    for bar, chord in enumerate(chords):
        bar_start = bar * 4 * beat
        # Nappe douce à attaque lente.
        pad_len = 4 * beat
        size = int(pad_len * RATE)
        # Fondu entrant sur un quart de mesure, puis relâchement de 0,3 s
        # qui se superpose à la nappe suivante.
        envelope = np.minimum(1, np.linspace(0, 4, size)) * np.linspace(1, 0.6, size)
        envelope = declick(envelope, release=0.3)
        for midi in chord:
            add_circular(out, int(bar_start * RATE), 0.05 * envelope * tone(note(midi), pad_len))
        # Basse en croches sur la fondamentale.
        for step in range(8):
            length = beat / 2
            env = declick(np.exp(-np.linspace(0, 6, int(length * RATE))))
            octave = 0 if step % 2 == 0 else 12
            add_circular(out, int((bar_start + step * length) * RATE),
                         0.22 * env * tone(note(chord[0] - 12 + octave), length, "soft-saw"))
        # Arpège en doubles croches, une octave au-dessus.
        pattern = [0, 1, 2, 1, 0, 2, 1, 2] * 2
        for step, degree in enumerate(pattern):
            length = sixteenth * 1.5
            env = declick(np.exp(-np.linspace(0, 8, int(length * RATE))))
            add_circular(out, int((bar_start + step * sixteenth) * RATE),
                         0.10 * env * tone(note(chord[degree] + 12), length, "triangle"))
        # Charleston très discret sur les contretemps.
        for step in range(4):
            length = 0.05
            env = declick(np.exp(-np.linspace(0, 10, int(length * RATE))), attack=0.001, release=0.005)
            noise = rng.uniform(-1, 1, int(length * RATE))
            noise = np.diff(noise, prepend=0)  # passe-haut rudimentaire
            add_circular(out, int((bar_start + (step + 0.5) * beat) * RATE), 0.04 * env * noise)
    # Écho circulaire de trois doubles croches.
    delay = int(3 * sixteenth * RATE)
    out = out + 0.3 * np.roll(out, delay) + 0.12 * np.roll(out, 2 * delay)
    save("music.wav", out, peak=0.7)


def hit():
    duration = 0.18
    n = int(duration * RATE)
    t = np.arange(n) / RATE
    freq = np.linspace(880, 440, n)
    phase = 2 * np.pi * np.cumsum(freq) / RATE
    signal = np.sin(phase) + 0.35 * np.sin(2 * phase) + 0.15 * np.sin(3 * phase)
    envelope = declick(np.exp(-t * 22) * np.minimum(1, t * 600))
    save("hit.wav", signal * envelope)


def death():
    duration = 0.8
    n = int(duration * RATE)
    t = np.arange(n) / RATE
    # Bruit filtré passe-bas dont la coupure descend, plus un coup sourd grave.
    noise = rng.uniform(-1, 1, n)
    filtered = np.zeros(n)
    alpha = np.linspace(0.6, 0.03, n)
    for i in range(1, n):
        filtered[i] = filtered[i - 1] + alpha[i] * (noise[i] - filtered[i - 1])
    thump_phase = 2 * np.pi * np.cumsum(np.linspace(140, 40, n)) / RATE
    signal = filtered * 1.6 + 0.8 * np.sin(thump_phase) * np.exp(-t * 7)
    envelope = np.exp(-t * 5) * np.minimum(1, t * 400)
    save("death.wav", signal * envelope)


def flee():
    duration = 0.3
    n = int(duration * RATE)
    t = np.arange(n) / RATE
    freq = np.geomspace(300, 900, n)
    phase = 2 * np.pi * np.cumsum(freq) / RATE
    signal = np.sin(phase) + 0.15 * rng.uniform(-1, 1, n)
    envelope = np.sin(np.pi * t / duration) ** 2
    save("flee.wav", signal * envelope, peak=0.6)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    music()
    hit()
    death()
    flee()
