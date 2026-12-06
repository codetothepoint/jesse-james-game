"""Three sketches for the main theme (AU-11), each original and in the profile of AU-01: a music-box arpeggio,
a lone bowed lead, a low triangle bass and a near-silent clock tick; slow, sparse, minor.

Each sketch states its theme, then shows one variation of it, the way a level's piece would take it up (AU-12).
Nothing here quotes the film's score (G-02).
"""
from sound import nn, render

# The music box's figures, in semitones over the chord's root: six eighths for 3/4, eight for 4/4.
FIG = {
    3: {"m": [0, 7, 12, 15, 12, 7], "M": [0, 7, 12, 16, 12, 7], "s": [0, 7, 12, 17, 12, 7]},
    4: {"m": [0, 7, 12, 15, 19, 15, 12, 7], "M": [0, 7, 12, 16, 19, 16, 12, 7], "s": [0, 7, 12, 17, 19, 17, 12, 7]},
}
# chord name -> (arp root, quality, bass)
CH = {
    "Dm": ("D4", "m", "D2"), "Bb": ("Bb3", "M", "Bb1"), "Gm": ("G3", "m", "G1"), "A": ("A3", "M", "A1"),
    "F": ("F3", "M", "F1"), "C": ("C4", "M", "C2"), "Am": ("A3", "m", "A1"), "G": ("G3", "M", "G1"),
    "E": ("E3", "M", "E1"), "Eb": ("Eb4", "M", "Eb2"), "Cm": ("C4", "m", "C2"), "D": ("D4", "M", "D2"),
    "Asus": ("A3", "s", "A1"), "Esus": ("E3", "s", "E1"),
}


def arrange(bpm, meter, chords, lead=(), box=(), arp_from=0, arp_vol=0.16, tick=True, arp=True):
    """chords: one per bar. lead / box: (note name or None for a rest, beats), the fiddle and a music-box melody."""
    beat = 60 / bpm
    bar = meter * beat
    ev = []
    for b, name in enumerate(chords):
        root, q, bass = CH[name]
        t0 = b * bar
        if arp and b >= arp_from:
            for k, step in enumerate(FIG[meter][q]):
                ev.append(("arp", t0 + k * beat / 2, beat / 2, nn(root) + step, arp_vol + 0.04 * (k == 0)))
        ev.append(("bass", t0, bar * 0.92, nn(bass), 0.24))
        if tick:
            for k in range(meter):
                ev.append(("tick", t0 + k * beat, 0, 11025 if k % 2 == 0 else 6300, 0.045))
    for voice, line, vol in (("lead", lead, 0.2), ("arp", box, 0.24)):
        t = 0.0
        for note, beats in line:
            if note:
                ev.append((voice, t, beats * beat * (0.98 if voice == "lead" else 0.5), nn(note), vol))
            t += beats * beat
    return ev, len(chords) * bar + 3.0


def sketch_1():
    """Low Water. D minor, 3/4, 60 a minute: a slow waltz that climbs a sixth and walks back down."""
    chords = ["Dm", "Bb", "Gm", "A", "Dm", "F", "Gm", "A",
              "Dm", "Bb", "Gm", "A", "Dm", "Gm", "A", "Dm"]
    theme = [("A4", 1), ("D5", 2), ("F5", 2), ("E5", 1), ("D5", 1), ("Bb4", 2), ("A4", 3),
             ("A4", 1), ("D5", 1), ("F5", 1), ("A5", 2), ("G5", 1), ("F5", 1), ("E5", 1), ("D5", 1), ("C#5", 3)]
    answer = [("A4", 1), ("D5", 2), ("F5", 2), ("E5", 1), ("D5", 1), ("G5", 2), ("E5", 3),
              ("F5", 2), ("E5", 1), ("D5", 1), ("Bb4", 2), ("A4", 1), ("C#5", 1), ("E5", 1), ("D5", 3)]
    return arrange(60, 3, chords, lead=theme + answer)


def sketch_2():
    """Thin Ice. A minor, 4/4, 54 a minute: a hymn of long sighing notes, falling a step at a time."""
    chords = ["Am", "F", "C", "G", "Am", "F", "Esus", "E",
              "Am", "F", "C", "G", "Am", "F", "E", "Am"]
    theme = [("E5", 3), ("D5", 1), ("C5", 2), ("A4", 2), ("G4", 3), ("C5", 1), ("B4", 4),
             ("E5", 3), ("F5", 1), ("E5", 2), ("C5", 2), ("B4", 2), ("A4", 1), ("B4", 1), ("G#4", 4)]
    # the variation: the same falling line from higher up, ending home
    var = [("A5", 3), ("G5", 1), ("E5", 2), ("C5", 2), ("D5", 3), ("E5", 1), ("D5", 4),
           ("C5", 2), ("E5", 2), ("A4", 2), ("C5", 2), ("B4", 2), ("G#4", 2), ("A4", 4)]
    return arrange(54, 4, chords, lead=theme + var, arp_vol=0.14)


def sketch_3():
    """The Long Ride Home. G minor, 3/4, 66 a minute: a music-box lullaby on its own, then the fiddle takes it."""
    chords = ["Gm", "Eb", "Bb", "F", "Gm", "Cm", "D", "Gm",
              "Gm", "Eb", "Bb", "F", "Gm", "Cm", "D", "Gm"]
    tune = [("D5", 1), ("G5", 1), ("Bb5", 1), ("G5", 2), ("Eb5", 1), ("F5", 1), ("D5", 1), ("F5", 1), ("C5", 3),
            ("D5", 1), ("G5", 1), ("Bb5", 1), ("C6", 2), ("Bb5", 1), ("A5", 1), ("F#5", 1), ("A5", 1), ("G5", 3)]
    low = [(n[:-1] + str(int(n[-1]) - 1) if n else None, b) for n, b in tune]  # the fiddle, an octave down
    ev, length = arrange(66, 3, chords, box=tune + [(None, 24)], arp_from=8, arp_vol=0.12)
    ev2, _ = arrange(66, 3, chords, lead=[(None, 24)] + low, arp=False, tick=False)
    ev += [e for e in ev2 if e[0] == "lead"]
    return ev, length


SKETCHES = [
    ("1", "Low Water", "D minor, a slow waltz (3/4, 60 a minute). The fiddle states the theme over the music box; "
     "the second half answers it and settles home.", sketch_1),
    ("2", "Thin Ice", "A minor, a hymn (4/4, 54 a minute). Long sighing notes that fall a step at a time; the "
     "variation starts higher and falls further.", sketch_2),
    ("3", "The Long Ride Home", "G minor, a lullaby (3/4, 66 a minute). The music box plays the tune alone, then the "
     "fiddle takes it an octave lower while the music box rocks underneath.", sketch_3),
]


def render_all():
    out = []
    for key, name, note, fn in SKETCHES:
        ev, length = fn()
        out.append((key, name, note, render(ev, length)))
    return out
