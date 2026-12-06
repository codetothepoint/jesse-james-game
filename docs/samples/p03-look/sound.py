"""The game's NES-style synthesiser (app/src/engine/synth.ts, AU-02), redone in Python for the P03 sound samples,
so a sketch on the page sounds as it will in the game.

Voices: arp (12.5 % pulse, quick decay, echo at 0.27 s), lead (25 % pulse, slow attack, late vibrato, echo at
0.36 s), bass (16-step triangle), tick (15-bit LFSR noise; note is the noise clock in Hz). Envelopes move in
16 steps; the mix goes through a one-pole low-pass at 5600 Hz and is normalised to 0.85.
"""
import io
import subprocess
import wave

import numpy as np

RATE = 22050
PEAK = 0.85
LOWPASS_HZ = 5600
ARP_RING = 0.6
NAMES = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7,
         "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def nn(name):
    """'D4' -> 62."""
    p, o = (name[:2], name[2:]) if name[1:2] in ("#", "b") else (name[:1], name[1:])
    return 12 * (int(o) + 1) + NAMES[p]


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def envelope(n, attack=0.0, decay_to=None, fade=None, release=0.0):
    t = np.arange(n) / RATE
    rise = np.minimum(1, t / attack) if attack else np.ones(n)
    if fade is not None:
        body = np.exp(-t / fade)
    elif decay_to is not None:
        tm, lv = decay_to
        body = lv + (1 - lv) * np.exp(-t / tm)
    else:
        body = np.ones(n)
    e = rise * body
    r = int(release * RATE)
    if r > 0 and n > r:
        e[n - r:] *= np.linspace(1, 0, r)
    return np.round(e * 15) / 15


def pulse(out, start, seconds, f, duty, vol, env, vibrato=0.0):
    first = int(start * RATE)
    n = min(int(seconds * RATE), len(out) - first)
    if n <= 0:
        return
    t = np.arange(n) / RATE
    step = np.full(n, f / RATE)
    if vibrato:
        late = t > 0.3
        step[late] *= 1 + vibrato * np.sin(2 * np.pi * 5.2 * t[late]) * np.minimum(1, (t[late] - 0.3) / 0.4)
    phase = np.cumsum(step) % 1
    out[first:first + n] += np.where(phase < duty, vol, -vol) * envelope(n, **env)


def triangle(out, start, seconds, f, vol):
    first = int(start * RATE)
    n = min(int(seconds * RATE), len(out) - first)
    if n <= 0:
        return
    phase = (np.arange(n) * f / RATE) % 1
    tri = 1 - 4 * np.abs(phase - 0.5)
    out[first:first + n] += (np.round((tri + 1) * 7.5) / 7.5 - 1) * envelope(n, attack=0.01, release=0.08) * vol


class Lfsr:
    state, value, clock = 1, 1, 0.0


def noise(out, start, clock_hz, vol, lf):
    first = int(start * RATE)
    n = min(int(0.03 * RATE), len(out) - first)
    env = envelope(n, attack=0.005, fade=0.008)
    for i in range(n):
        lf.clock += clock_hz / RATE
        while lf.clock >= 1:
            lf.clock -= 1
            bit = (lf.state ^ (lf.state >> 1)) & 1
            lf.state = (lf.state >> 1) | (bit << 14)
            lf.value = 1 if lf.state & 1 else -1
        out[first + i] += lf.value * env[i] * vol


ARP_ENV = dict(attack=0.005, fade=0.45, release=0.05)
LEAD_ENV = dict(attack=0.04, decay_to=(0.5, 0.6), release=0.18)


def render(events, length, fade_in=0.4, fade_out=3.0):
    """events: (voice, start s, duration s, note, volume), as in synth.ts."""
    out = np.zeros(int(length * RATE))
    lf = Lfsr()
    for voice, start, dur, note, vol in sorted(events, key=lambda e: e[1]):
        if voice == "arp":
            pulse(out, start, dur + ARP_RING, hz(note), 0.125, vol, ARP_ENV)
            pulse(out, start + 0.27, dur + ARP_RING, hz(note), 0.125, vol * 0.3, ARP_ENV)
        elif voice == "lead":
            pulse(out, start, dur, hz(note), 0.25, vol, LEAD_ENV, 0.006)
            pulse(out, start + 0.36, dur, hz(note), 0.25, vol * 0.25, LEAD_ENV, 0.006)
        elif voice == "bass":
            triangle(out, start, dur, hz(note), vol)
        elif voice == "tick":
            noise(out, start, note, vol, lf)
    fi, fo = int(fade_in * RATE), int(fade_out * RATE)
    out[:fi] *= np.linspace(0, 1, fi)
    out[len(out) - fo:] *= np.linspace(1, 0, fo)
    a = 1 - np.exp(-2 * np.pi * LOWPASS_HZ / RATE)
    acc, y = 0.0, np.empty_like(out)
    for i, x in enumerate(out):  # one-pole low-pass
        acc += a * (x - acc)
        y[i] = acc
    return y * (PEAK / max(1e-9, np.abs(y).max()))


def mp3(samples, kbps=64):
    """Mono MP3 bytes, through ffmpeg."""
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes((np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes())
    return subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "wav", "-i", "-", "-b:a", f"{kbps}k", "-f", "mp3", "-"],
                          input=buf.getvalue(), capture_output=True, check=True).stdout
