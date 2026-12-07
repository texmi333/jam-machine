// Automated checks for js/music.js.
// Each test is one plain-words fact about the bass and music.
// Run on a computer:  node tests/run.js
// Run on the phone:   open tests.html on the live site.

import * as M from '../js/music.js';

const { E, A, D, G } = M;

export const tests = [];
function test(name, fn) { tests.push({ name, fn }); }

function eq(actual, expected) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a !== e) throw new Error('expected ' + e + ' but got ' + a);
}

// ---------- Note names ----------

test('The 12 notes, in fret order from C', () => {
  eq(M.NOTE_NAMES.join(' '), 'C C# D Eb E F F# G G# A Bb B');
});

test('Other spellings mean the same note (Db = C#, A# = Bb, Ab = G#)', () => {
  eq(M.noteName(M.noteIndex('Db')), 'C#');
  eq(M.noteName(M.noteIndex('A#')), 'Bb');
  eq(M.noteName(M.noteIndex('Ab')), 'G#');
  eq(M.noteName(M.noteIndex('Gb')), 'F#');
  eq(M.noteName(M.noteIndex('D#')), 'Eb');
});

test('Going up 12 frets comes back to the same note name', () => {
  for (let n = 0; n < 12; n++) eq(M.noteName(n + 12), M.noteName(n));
});

// ---------- Frets to notes ----------

test('Open strings are E A D G', () => {
  eq([E, A, D, G].map((s) => M.fretToNote(s, 0)), ['E', 'A', 'D', 'G']);
});

test('A string fret 5 is D', () => eq(M.fretToNote(A, 5), 'D'));
test('E string fret 3 is G', () => eq(M.fretToNote(E, 3), 'G'));
test('E string fret 5 is A (same as the open A string)', () => {
  eq(M.fretToNote(E, 5), 'A');
  eq(M.fretToNote(A, 0), 'A');
});
test('D string fret 7 is A', () => eq(M.fretToNote(D, 7), 'A'));
test('G string fret 2 is A', () => eq(M.fretToNote(G, 2), 'A'));
test('E string fret 1 is F, fret 2 is F#', () => {
  eq(M.fretToNote(E, 1), 'F');
  eq(M.fretToNote(E, 2), 'F#');
});
test('A string fret 1 is Bb', () => eq(M.fretToNote(A, 1), 'Bb'));

test('The 12th fret is the same note as the open string, one octave up', () => {
  for (const s of [E, A, D, G]) {
    eq(M.fretToNote(s, 12), M.fretToNote(s, 0));
    eq(M.fretToMidi(s, 12) - M.fretToMidi(s, 0), 12);
  }
});

test('Each string\'s fret 5 matches the next string up, open (the tuning trick)', () => {
  eq(M.fretToMidi(E, 5), M.fretToMidi(A, 0));
  eq(M.fretToMidi(A, 5), M.fretToMidi(D, 0));
  eq(M.fretToMidi(D, 5), M.fretToMidi(G, 0));
});

test('The open E string sounds at real bass pitch (E1, about 41 Hz)', () => {
  eq(M.fretToMidi(E, 0), 28);
});

test('Positions in plain words', () => {
  eq(M.describePosition(A, 0), 'A string, open');
  eq(M.describePosition(E, 5), 'E string, fret 5');
});

// ---------- Find every note ----------

test('Every A on frets 0–12: E5, A0, A12, D7, G2', () => {
  eq(M.findNote('A'), [
    { string: E, fret: 5 },
    { string: A, fret: 0 }, { string: A, fret: 12 },
    { string: D, fret: 7 },
    { string: G, fret: 2 },
  ]);
});

test('Every E on frets 0–12: E0, E12, A7, D2, G9', () => {
  eq(M.findNote('E'), [
    { string: E, fret: 0 }, { string: E, fret: 12 },
    { string: A, fret: 7 },
    { string: D, fret: 2 },
    { string: G, fret: 9 },
  ]);
});

test('Every note appears 4 or 5 times on frets 0–12, and finds are all correct', () => {
  for (const name of M.NOTE_NAMES) {
    const spots = M.findNote(name);
    if (spots.length < 4 || spots.length > 5) throw new Error(name + ' found ' + spots.length + ' times');
    for (const p of spots) eq(M.fretToNote(p.string, p.fret), name);
  }
});

// ---------- Intervals ----------

test('Intervals counted in frets: A to C is 3 (minor third), A to C# is 4 (major third)', () => {
  eq(M.interval('A', 'C'), 3);
  eq(M.intervalName(3), 'minor third');
  eq(M.interval('A', 'C#'), 4);
  eq(M.intervalName(4), 'major third');
});

test('A to E is 7 frets (a fifth); 12 frets is an octave', () => {
  eq(M.interval('A', 'E'), 7);
  eq(M.intervalName(7), 'fifth');
  eq(M.intervalName(12), 'octave');
});

test('Intervals wrap around: G to C is 5 frets up', () => eq(M.interval('G', 'C'), 5));

// ---------- Keys and scales ----------

test('C major is C D E F G A B', () => eq(M.keyNotes('C', 'major').join(' '), 'C D E F G A B'));
test('A minor is A B C D E F G', () => eq(M.keyNotes('A', 'minor').join(' '), 'A B C D E F G'));
test('G major has F#', () => eq(M.keyNotes('G', 'major').join(' '), 'G A B C D E F#'));
test('E minor is E F# G A B C D', () => eq(M.keyNotes('E', 'minor').join(' '), 'E F# G A B C D'));
test('F major has Bb', () => eq(M.keyNotes('F', 'major').join(' '), 'F G A Bb C D E'));

test('A minor pentatonic is A C D E G', () => eq(M.pentatonic('A', 'minor').join(' '), 'A C D E G'));
test('E minor pentatonic is E G A B D', () => eq(M.pentatonic('E', 'minor').join(' '), 'E G A B D'));
test('C major pentatonic is C D E G A', () => eq(M.pentatonic('C', 'major').join(' '), 'C D E G A'));
test('A major pentatonic is A B C# E F#', () => eq(M.pentatonic('A', 'major').join(' '), 'A B C# E F#'));

test('Minor and major pentatonic share notes: A minor = C major', () => {
  eq([...M.pentatonic('A', 'minor')].sort(), [...M.pentatonic('C', 'major')].sort());
});

test('Key menu lists all 12 keys once, with E A D G first', () => {
  eq(M.KEY_CHOICES.slice(0, 4), ['E', 'A', 'D', 'G']);
  eq([...M.KEY_CHOICES].sort(), [...M.NOTE_NAMES].sort());
});

// ---------- Root–fifth–octave ----------

test('Root–fifth–octave from E string fret 5 (A): E at A string 7, A at D string 7', () => {
  const s = M.rootFifthOctave(E, 5);
  eq(s, { root: { string: E, fret: 5 }, fifth: { string: A, fret: 7 }, octave: { string: D, fret: 7 } });
  eq(M.fretToNote(s.fifth.string, s.fifth.fret), 'E');
  eq(M.fretToNote(s.octave.string, s.octave.fret), 'A');
});

test('Root–fifth–octave from the open A string: E at D2, A at G2', () => {
  const s = M.rootFifthOctave(A, 0);
  eq(M.fretToNote(s.fifth.string, s.fifth.fret), 'E');
  eq(M.fretToNote(s.octave.string, s.octave.fret), 'A');
});

test('Root–fifth–octave works from any fret on the E and A strings', () => {
  for (const s of [E, A]) {
    for (let f = 0; f <= 10; f++) {
      const shape = M.rootFifthOctave(s, f);
      const root = M.fretToMidi(s, f);
      eq(M.fretToMidi(shape.fifth.string, shape.fifth.fret) - root, 7);
      eq(M.fretToMidi(shape.octave.string, shape.octave.fret) - root, 12);
    }
  }
});

test('Root–fifth–octave doesn\'t fit with the root on the D or G string', () => {
  eq(M.rootFifthOctave(D, 5), null);
  eq(M.rootFifthOctave(G, 5), null);
});

// ---------- Chords ----------

test('A minor chord is A C E; A major is A C# E (only the middle note moves, 1 fret)', () => {
  eq(M.chord('A', 'minor'), { root: 'A', type: 'minor', name: 'Am', notes: ['A', 'C', 'E'] });
  eq(M.chord('A', 'major').notes, ['A', 'C#', 'E']);
});

test('E power chord (E5) is just E and B, with no third', () => {
  eq(M.chord('E', 'power').name, 'E5');
  eq(M.chord('E', 'power').notes, ['E', 'B']);
});

test('A7 (blues chord) is A C# E G', () => eq(M.chord('A', 'dom7').notes, ['A', 'C#', 'E', 'G']));

// ---------- Progressions ----------

const names = (chords) => chords.map((c) => c.name).join(' ');
const find = (style, mode, name) => M.PROGRESSIONS[style][mode].find((p) => p.name === name);

test('Rock I–IV–V–IV in E: E A B A', () => {
  eq(names(M.progressionChords('E', find('rock', 'major', 'I–IV–V–IV'))), 'E A B A');
});

test('Rock i–bVII–bVI–bVII in A minor: Am G F G', () => {
  eq(names(M.progressionChords('A', find('rock', 'minor', 'i–bVII–bVI–bVII'))), 'Am G F G');
});

test('Rock I–V–vi–IV in G: G D Em C', () => {
  eq(names(M.progressionChords('G', find('rock', 'major', 'I–V–vi–IV'))), 'G D Em C');
});

test('12-bar blues in A: A7 ×4, D7 ×2, A7 ×2, E7 D7 A7 E7', () => {
  eq(names(M.progressionChords('A', find('blues', 'major', '12-bar blues'))),
    'A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7');
});

test('Heavy i–bVI–bVII–i in E minor: E5 C5 D5 E5', () => {
  eq(names(M.progressionChords('E', find('heavy', 'minor', 'i–bVI–bVII–i'))), 'E5 C5 D5 E5');
});

test('A 4-bar progression played for 8 bars repeats twice', () => {
  eq(names(M.progressionChords('A', find('rock', 'major', 'I–IV–V–IV'), 8)), 'A D E D A D E D');
});

test('A 12-bar blues doesn\'t fit in 8 bars', () => {
  eq(M.progressionChords('A', find('blues', 'major', '12-bar blues'), 8), null);
});

test('Every progression starts on the key\'s root chord, in all 12 keys', () => {
  for (const style of M.STYLES) {
    for (const mode of ['major', 'minor']) {
      for (const p of M.PROGRESSIONS[style][mode]) {
        for (const key of M.KEY_CHOICES) {
          const chords = M.progressionChords(key, p);
          eq(chords[0].root, M.noteName(M.noteIndex(key)));
        }
      }
    }
  }
});

test('Heavy uses only power chords; rock and blues never do', () => {
  for (const style of M.STYLES) {
    for (const mode of ['major', 'minor']) {
      for (const p of M.PROGRESSIONS[style][mode]) {
        for (const c of M.progressionChords('E', p)) {
          if ((style === 'heavy') !== (c.type === 'power')) {
            throw new Error(style + ' ' + p.name + ' has ' + c.name);
          }
        }
      }
    }
  }
});

test('In rock and blues, a minor key\'s first chord is minor and a major key\'s is major', () => {
  for (const style of ['rock', 'blues']) {
    for (const p of M.PROGRESSIONS[style].minor) eq(M.progressionChords('A', p)[0].notes[1], 'C');
    for (const p of M.PROGRESSIONS[style].major) eq(M.progressionChords('A', p)[0].notes[1], 'C#');
  }
});

test('Each style has progressions for 4 and 8 bars; blues also has 12', () => {
  for (const style of M.STYLES) {
    for (const mode of ['major', 'minor']) {
      for (const len of [4, 8]) {
        if (M.progressionsFor(style, mode, len).length === 0) throw new Error(style + ' ' + mode + ' ' + len);
      }
    }
  }
  for (const mode of ['major', 'minor']) {
    if (!M.progressionsFor('blues', mode, 12).some((p) => p.bars.length === 12)) throw new Error('blues 12 ' + mode);
  }
});
