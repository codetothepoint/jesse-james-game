"""Original chiptune sketches, synthesized from code (NES-style: 2 pulse + triangle + noise).

Both pieces are ORIGINAL compositions written in the mood of the film's painting scene
(slow, mournful, sparse). They do not quote the film's score.

  python3 tools/music.py out/   ->  dust-on-the-frame.wav/.mp3 (level loop), the-picture-hangs-true.wav/.mp3 (credits)
"""
import sys, subprocess
import numpy as np

SR = 44100
out = sys.argv[1] if len(sys.argv) > 1 else "out"

def midi(n): return 440.0 * 2 ** ((n - 69) / 12)

NOTE = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
def n(s):  # "D4" -> midi
    return 12 * (int(s[-1]) + 1) + NOTE[s[:-1]]

def pulse(freq, dur, duty, vib=0.0, vib_delay=0.3):
    t = np.arange(int(dur * SR)) / SR
    f = freq * (1 + vib * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - vib_delay) / 0.4, 0, 1))
    ph = np.cumsum(f) / SR
    return np.where((ph % 1) < duty, 1.0, -1.0)

def triangle(freq, dur):  # NES 4-bit stepped triangle
    t = np.arange(int(dur * SR)) / SR
    ph = (freq * t) % 1
    tri = 1 - 4 * np.abs(ph - 0.5)
    return np.round((tri + 1) * 7.5) / 7.5 - 1

lfsr_state = [1]
def noise(dur, period=8):
    m = int(dur * SR); outv = np.empty(m); s = lfsr_state[0]; v = 1.0
    for i in range(m):
        if i % period == 0:
            b = (s ^ (s >> 1)) & 1; s = (s >> 1) | (b << 14); v = 1.0 if s & 1 else -1.0
        outv[i] = v
    lfsr_state[0] = s
    return outv

def env(m, a=0.005, d=0.0, s=1.0, r=0.06, decay=None):
    t = np.arange(m) / SR
    e = np.clip(t / a, 0, 1)
    if decay: e = e * np.exp(-t / decay)
    else: e = e * (s + (1 - s) * np.exp(-t / max(d, 1e-3)))
    rel = int(r * SR)
    if rel and m > rel: e[-rel:] *= np.linspace(1, 0, rel)
    return np.round(e * 15) / 15  # 4-bit volume steps

def place(buf, sig, t0, vol):
    i = int(t0 * SR); j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * vol

def render(events, total):
    buf = np.zeros(int(total * SR) + SR)
    for ev in events:
        kind, t0, dur, note, vol = ev[:5]
        if kind == "arp":  # music-box arpeggio: thin pulse, fast decay, NES-style echo
            s = pulse(midi(note), dur + 0.6, 0.125) * env(int((dur + 0.6) * SR), decay=0.45, r=0.05)
            place(buf, s, t0, vol); place(buf, s, t0 + 0.27, vol * 0.3)
        elif kind == "lead":  # fiddle-ish lead with late vibrato and echo
            m = int(dur * SR)
            s = pulse(midi(note), dur, 0.25, vib=0.006) * env(m, a=0.04, d=0.5, s=0.6, r=0.18)
            place(buf, s, t0, vol); place(buf, s, t0 + 0.36, vol * 0.25)
        elif kind == "bass":
            m = int(dur * SR)
            place(buf, triangle(midi(note), dur) * env(m, a=0.01, s=1, r=0.08), t0, vol)
        elif kind == "tick":  # pendulum clock: short noise click
            m = int(0.03 * SR)
            place(buf, noise(0.03, note) * env(m, decay=0.008, r=0.0), t0, vol)
    return buf

def finish(buf, total, name, fade_in=0.4, fade_out=3.0):
    buf = buf[: int(total * SR)]
    k = int(fade_in * SR); buf[:k] *= np.linspace(0, 1, k)
    k = int(fade_out * SR); buf[-k:] *= np.linspace(1, 0, k)
    # gentle one-pole lowpass, like a TV speaker
    y = np.empty_like(buf); a = 0.55; acc = 0.0
    for i, x in enumerate(buf): acc += a * (x - acc); y[i] = acc
    y = y / np.max(np.abs(y)) * 0.85
    pcm = (y * 32767).astype("<i2")
    import wave
    with wave.open(f"{out}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{out}/{name}.wav", "-codec:a", "libmp3lame", "-b:a", "96k", f"{out}/{name}.mp3"], check=True)
    print("wrote", name, round(total, 1), "s")

# ---------------------------------------------------------------- piece 1
# "Dust on the Frame" — level music. D minor, 3/4, slow. A music box, a clock, and,
# the second time round, a lone fiddle line.
BPM = 64; beat = 60 / BPM; bar = 3 * beat
CH = {  # chord -> (root midi for arpeggio, arpeggio offsets, bass note)
    "Dm": (n("D4"), [0, 7, 12, 15, 12, 7], n("D2")),
    "Bb": (n("Bb3"), [0, 7, 12, 16, 12, 7], n("Bb1")),
    "F": (n("F4"), [0, 7, 12, 16, 12, 7], n("F2")),
    "C": (n("C4"), [0, 7, 12, 16, 12, 7], n("C2")),
    "Gm": (n("G3"), [0, 7, 12, 15, 12, 7], n("G1")),
    "Asus": (n("A3"), [0, 7, 12, 17, 12, 7], n("A1")),
    "A": (n("A3"), [0, 7, 12, 16, 12, 7], n("A1")),
}
prog = ["Dm", "Bb", "F", "C", "Dm", "Gm", "Asus", "A", "Dm", "Bb", "F", "C", "Dm", "Gm", "A", "Dm"]
ev = []
for b, chname in enumerate(prog):
    root, arp, bass = CH[chname]
    t0 = b * bar
    for k, off in enumerate(arp):
        if b == len(prog) - 1 and k > 2: break
        ev.append(("arp", t0 + k * beat / 2, beat / 2, root + off, 0.16 if k else 0.2))
    ev.append(("bass", t0, bar * 0.92, bass, 0.24))
    for k in range(3):
        ev.append(("tick", t0 + k * beat, 0, 4 if k % 2 == 0 else 7, 0.05))
# fiddle enters on the second pass (bar 9); durations in beats
mel = [("A4", 2), ("G4", 1), ("F4", 3), ("A4", 1), ("G4", 1), ("F4", 1), ("E4", 3),
       ("D5", 2), ("C5", 1), ("Bb4", 2), ("A4", 1), ("E4", 2), ("C#4", 1), ("D4", 3)]
t = 8 * bar
for note, d in mel:
    ev.append(("lead", t, d * beat * 0.98, n(note), 0.2)); t += d * beat
total1 = len(prog) * bar + 2.5
finish(render(ev, total1), total1, "dust-on-the-frame")

# ---------------------------------------------------------------- piece 2
# "The Picture Hangs True" — credits. Same key, 4/4, a little warmer, ends on D major.
BPM = 74; beat = 60 / BPM; bar = 4 * beat
prog2 = ["Dm", "F", "C", "Gm", "Bb", "F", "A", "Dm", "Bb", "C", "A", "D"]
CH["D"] = (n("D4"), [0, 7, 12, 16, 12, 7], n("D2"))
ev = []
for b, chname in enumerate(prog2):
    root, arp, bass = CH[chname]
    t0 = b * bar
    pat = arp + arp[1:3]
    for k, off in enumerate(pat):
        if b == len(prog2) - 1 and k > 3: break
        ev.append(("arp", t0 + k * beat / 2, beat / 2, root + off, 0.11))
    ev.append(("bass", t0, bar * 0.48, bass, 0.32)); ev.append(("bass", t0 + bar / 2, bar * 0.46, bass + 7, 0.26))
mel2 = [("D5", 1.5), ("E5", .5), ("F5", 2), ("A5", 2), ("G5", 1), ("F5", 1), ("E5", 1.5), ("D5", .5), ("C5", 2), ("D5", 3), ("Bb4", 1),
        ("F5", 1.5), ("D5", .5), ("Bb4", 2), ("C5", 1), ("A4", 1), ("C5", 1), ("F5", 1), ("E5", 2), ("C#5", 1), ("A4", 1), ("D5", 4),
        ("F5", 1.5), ("G5", .5), ("A5", 2), ("G5", 2), ("E5", 2), ("C#5", 1), ("E5", 1), ("A5", 2), ("F#5", 4)]
t = 0
for note, d in mel2:
    ev.append(("lead", t, d * beat * 0.97, n(note), 0.22)); t += d * beat
total2 = len(prog2) * bar + 3
finish(render(ev, total2), total2, "the-picture-hangs-true", fade_out=3.5)
