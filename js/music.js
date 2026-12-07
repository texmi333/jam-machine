// Jam Machine: shared music logic.
// Every screen uses this file. It has no sound and no screen code,
// only music facts, so it can be tested on its own (see tests/).
//
// Notes are numbered 0 to 11 starting from C ("pitch classes"):
//   C=0 C#=1 D=2 Eb=3 E=4 F=5 F#=6 G=7 G#=8 A=9 Bb=10 B=11
// One fret = one step = +1.

// ---------- Note names ----------

// The names guitarists say. One name per note, used everywhere.
export const NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];

// Other spellings we accept as input (e.g. "Db" means C#).
const ALIASES = {
  'B#': 0, 'Db': 1, 'D#': 3, 'Fb': 4, 'E#': 5, 'Gb': 6, 'Ab': 8, 'A#': 10, 'Cb': 11,
};

/** Wrap any whole number into 0..11. */
export function pc(n) {
  return ((n % 12) + 12) % 12;
}

/** Name of a note number, e.g. noteName(9) -> "A". */
export function noteName(n) {
  return NOTE_NAMES[pc(n)];
}

/** Number of a note name, e.g. noteIndex("A") -> 9, noteIndex("Ab") -> 8. */
export function noteIndex(name) {
  const i = NOTE_NAMES.indexOf(name);
  if (i >= 0) return i;
  if (name in ALIASES) return ALIASES[name];
  throw new Error('Unknown note name: ' + name);
}

// ---------- The bass ----------

// 4 strings, standard tuning, low to high. `midi` is the open string's pitch
// (MIDI number, the real sounding bass pitch: E1 = 28).
export const STRINGS = [
  { name: 'E', midi: 28 },
  { name: 'A', midi: 33 },
  { name: 'D', midi: 38 },
  { name: 'G', midi: 43 },
];
export const E = 0, A = 1, D = 2, G = 3; // string numbers
export const MAX_FRET = 12;
export const FRET_MARKERS = [3, 5, 7, 9, 12]; // 12 is the double dot

/** The pitch (MIDI number) of a string and fret. */
export function fretToMidi(string, fret) {
  return STRINGS[string].midi + fret;
}

/** The note name at a string and fret, e.g. fretToNote(A, 5) -> "D". */
export function fretToNote(string, fret) {
  return noteName(fretToMidi(string, fret));
}

/** Plain words for a position, e.g. "E string, fret 5" or "A string, open". */
export function describePosition(string, fret) {
  return STRINGS[string].name + ' string, ' + (fret === 0 ? 'open' : 'fret ' + fret);
}

/**
 * Every place a note appears on the board, frets 0..maxFret.
 * Returns [{ string, fret }], low string first, then by fret.
 */
export function findNote(name, maxFret = MAX_FRET) {
  const target = noteIndex(name);
  const out = [];
  for (let s = 0; s < STRINGS.length; s++) {
    for (let f = 0; f <= maxFret; f++) {
      if (pc(fretToMidi(s, f)) === target) out.push({ string: s, fret: f });
    }
  }
  return out;
}

// ---------- Intervals ----------
// The distance between two notes, counted in frets on one string.

export const INTERVAL_NAMES = [
  'root', 'minor second', 'major second', 'minor third', 'major third', 'fourth',
  'tritone', 'fifth', 'minor sixth', 'major sixth', 'minor seventh', 'major seventh',
];

/** How many frets up from note `from` to note `to` (0..11). */
export function interval(from, to) {
  return pc(noteIndex(to) - noteIndex(from));
}

/** Name of a distance in frets, e.g. intervalName(7) -> "fifth", 12 -> "octave". */
export function intervalName(frets) {
  if (frets === 12) return 'octave';
  return INTERVAL_NAMES[pc(frets)];
}

// ---------- Keys and scales ----------

// Steps (in frets) from the root for each scale.
export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10], // natural minor
  'major pentatonic': [0, 2, 4, 7, 9],
  'minor pentatonic': [0, 3, 5, 7, 10],
};

/** Note names of a scale, e.g. scale("A", "minor pentatonic") -> A C D E G. */
export function scale(root, type) {
  const steps = SCALES[type];
  if (!steps) throw new Error('Unknown scale: ' + type);
  const r = noteIndex(root);
  return steps.map((s) => noteName(r + s));
}

/** The 7 notes of a major or minor key. */
export function keyNotes(root, mode) {
  return scale(root, mode);
}

/** The pentatonic for a key: minor key -> minor pentatonic, major -> major. */
export function pentatonic(root, mode) {
  return scale(root, mode + ' pentatonic');
}

// Key choices for menus: E, A, D, G first (the open strings), then the rest.
export const KEY_CHOICES = ['E', 'A', 'D', 'G', 'C', 'F', 'B', 'Bb', 'Eb', 'G#', 'C#', 'F#'];

// ---------- Root–fifth–octave ----------

/**
 * The root–fifth–octave shape from a root at (string, fret):
 *   fifth  = next string up, 2 frets higher
 *   octave = two strings up, 2 frets higher
 * Only fits with the root on the E or A string. Otherwise returns null.
 */
export function rootFifthOctave(string, fret) {
  if (string + 2 >= STRINGS.length) return null;
  return {
    root: { string, fret },
    fifth: { string: string + 1, fret: fret + 2 },
    octave: { string: string + 2, fret: fret + 2 },
  };
}

// ---------- Chords ----------

// Steps from the chord's root for each chord type.
export const CHORD_TYPES = {
  major: { steps: [0, 4, 7], suffix: '' },
  minor: { steps: [0, 3, 7], suffix: 'm' },
  power: { steps: [0, 7], suffix: '5' },       // no third: heavy
  dom7: { steps: [0, 4, 7, 10], suffix: '7' }, // blues
  min7: { steps: [0, 3, 7, 10], suffix: 'm7' },
};

/** A chord: { root, type, name, notes }, e.g. chord("A", "minor").name -> "Am". */
export function chord(root, type) {
  const t = CHORD_TYPES[type];
  if (!t) throw new Error('Unknown chord type: ' + type);
  const r = noteIndex(root);
  const rootName = noteName(r);
  return {
    root: rootName,
    type,
    name: rootName + t.suffix,
    notes: t.steps.map((s) => noteName(r + s)),
  };
}

// ---------- Chord progressions ----------
// Chords are written as steps from the key's root ("Roman numerals"):
//   I=0  bII=1  II=2  bIII=3  III=4  IV=5  V=7  bVI=8  VI=9  bVII=10  VII=11
// UPPER case = major chord, lower case = minor chord.
// A "5" ending = power chord, "7" = blues seventh chord, "m7" = minor seventh.

const NUMERALS = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };

/** Turn one numeral like "bVII", "iv", "V7" or "i5" into a chord in a key. */
export function numeralToChord(keyRoot, numeral) {
  const m = /^([b#]?)([IViv]+)(5|7|m7)?$/.exec(numeral);
  if (!m) throw new Error('Bad numeral: ' + numeral);
  const [, accidental, roman, ending] = m;
  const upper = roman.toUpperCase();
  if (!(upper in NUMERALS)) throw new Error('Bad numeral: ' + numeral);
  let step = NUMERALS[upper];
  if (accidental === 'b') step -= 1;
  if (accidental === '#') step += 1;
  const isMinor = roman === roman.toLowerCase();
  let type;
  if (ending === '5') type = 'power';
  else if (ending === '7') type = 'dom7';
  else if (ending === 'm7') type = 'min7';
  else type = isMinor ? 'minor' : 'major';
  return chord(noteName(noteIndex(keyRoot) + step), type);
}

// One entry per bar. A progression can be 4, 8 or 12 bars long.
// Grouped by style, then by key type (major or minor).
export const PROGRESSIONS = {
  rock: {
    major: [
      { name: 'I–IV–V–IV', bars: ['I', 'IV', 'V', 'IV'] },
      { name: 'I–V–vi–IV', bars: ['I', 'V', 'vi', 'IV'] },
      { name: 'I–bVII–IV–I', bars: ['I', 'bVII', 'IV', 'I'] },
      { name: 'I–IV', bars: ['I', 'I', 'IV', 'IV'] },
    ],
    minor: [
      { name: 'i–bVII–bVI–bVII', bars: ['i', 'bVII', 'bVI', 'bVII'] },
      { name: 'i–bVI–bIII–bVII', bars: ['i', 'bVI', 'bIII', 'bVII'] },
      { name: 'i–iv–bVII–i', bars: ['i', 'iv', 'bVII', 'i'] },
      { name: 'i–bVII', bars: ['i', 'i', 'bVII', 'bVII'] },
    ],
  },
  blues: {
    major: [
      { name: 'Quick blues (4 bars)', bars: ['I7', 'IV7', 'I7', 'V7'] },
      { name: '8-bar blues', bars: ['I7', 'V7', 'IV7', 'IV7', 'I7', 'V7', 'I7', 'V7'] },
      { name: '12-bar blues', bars: ['I7', 'I7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'] },
      { name: '12-bar quick change', bars: ['I7', 'IV7', 'I7', 'I7', 'IV7', 'IV7', 'I7', 'I7', 'V7', 'IV7', 'I7', 'V7'] },
    ],
    minor: [
      { name: 'Minor blues (4 bars)', bars: ['i', 'iv', 'i', 'V7'] },
      { name: 'Minor 8-bar blues', bars: ['i', 'i', 'iv', 'iv', 'i', 'V7', 'i', 'V7'] },
      { name: 'Minor 12-bar blues', bars: ['i', 'i', 'i', 'i', 'iv', 'iv', 'i', 'i', 'bVI', 'V7', 'i', 'V7'] },
    ],
  },
  heavy: {
    major: [
      { name: 'I–bVII–IV–I', bars: ['I5', 'bVII5', 'IV5', 'I5'] },
      { name: 'I–IV–V–IV', bars: ['I5', 'IV5', 'V5', 'IV5'] },
      { name: 'I–bIII–IV', bars: ['I5', 'I5', 'bIII5', 'IV5'] },
    ],
    minor: [
      { name: 'i–bVI–bVII–i', bars: ['i5', 'bVI5', 'bVII5', 'i5'] },
      { name: 'i–bII', bars: ['i5', 'i5', 'bII5', 'i5'] },
      { name: 'i–bIII–bVII–bVI', bars: ['i5', 'bIII5', 'bVII5', 'bVI5'] },
      { name: 'i–iv–bVI–bVII', bars: ['i5', 'iv5', 'bVI5', 'bVII5'] },
    ],
  },
};

export const STYLES = ['rock', 'blues', 'heavy'];

/**
 * The chords of a progression in a key, one per bar, stretched to `length`
 * bars by repeating it (a 4-bar progression played for 8 bars repeats twice).
 * Returns null if it doesn't divide evenly (e.g. a 12-bar blues in 8 bars).
 */
export function progressionChords(keyRoot, progression, length = progression.bars.length) {
  const n = progression.bars.length;
  if (length % n !== 0) return null;
  const out = [];
  for (let i = 0; i < length; i++) out.push(numeralToChord(keyRoot, progression.bars[i % n]));
  return out;
}

/** The progressions of a style and key type that fit a length in bars. */
export function progressionsFor(style, mode, length) {
  return PROGRESSIONS[style][mode].filter((p) => length % p.bars.length === 0);
}
