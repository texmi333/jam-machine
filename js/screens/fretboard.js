// Fretboard screen.
// Explore: tap any fret to see and hear its note. Note names can be shown
//          on every fret, or hidden so you can test yourself.
// Quiz:    "Find every ___". Pick a note (or Random) and tap every place it
//          appears on frets 0 to 12.

import {
  NOTE_NAMES, STRINGS, MAX_FRET, fretToNote, fretToMidi, findNote, describePosition,
} from '../music.js';
import { createFretboard } from '../fretboard-view.js';
import { playBassNote } from '../sound.js';
import { load, save } from '../storage.js';
import { renderTips } from '../tips-view.js';

export const title = 'Fretboard';

export function mount(root, tools) {
  const state = {
    mode: load('fretboard.mode', 'explore') === 'quiz' ? 'quiz' : 'explore',
    showNames: load('fretboard.showNames', true) !== false,
    tapped: null,                // explore: { string, fret }
    quiz: null,                  // { target, spots, found:Set, wrong }
    picking: true,               // quiz: choosing the note
    lastTarget: null,
  };
  const wrongTimers = new Map(); // "s:f" -> timeout

  tools.innerHTML = `
    <div class="seg" role="group" aria-label="Mode">
      <button type="button" data-mode="explore">Explore</button>
      <button type="button" data-mode="quiz">Quiz</button>
    </div>
    <button type="button" class="toggle" data-names aria-pressed="true">Note names</button>
  `;
  root.innerHTML = `
    <div class="status" aria-live="polite"></div>
    <div class="board-slot"></div>
    <p class="portrait-hint">Swipe the board sideways, or turn your phone, to see all 12 frets.</p>
    <section class="tips-slot"></section>
  `;
  const statusEl = root.querySelector('.status');
  const namesBtn = tools.querySelector('[data-names]');
  const modeBtns = tools.querySelectorAll('[data-mode]');

  const board = createFretboard({ onTap });
  root.querySelector('.board-slot').append(board.el);
  renderTips(root.querySelector('.tips-slot'), 'fretboard');

  modeBtns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  namesBtn.addEventListener('click', () => {
    state.showNames = !state.showNames;
    save('fretboard.showNames', state.showNames);
    render();
  });

  function setMode(mode) {
    if (mode === state.mode) return;
    state.mode = mode;
    save('fretboard.mode', mode);
    state.tapped = null;
    if (mode === 'quiz' && !state.quiz) state.picking = true;
    render();
  }

  function startQuiz(name) {
    if (name === 'random') {
      const choices = NOTE_NAMES.filter((n) => n !== state.lastTarget);
      name = choices[Math.floor(Math.random() * choices.length)];
    }
    state.lastTarget = name;
    state.quiz = { target: name, spots: findNote(name), found: new Set(), wrong: 0 };
    state.picking = false;
    clearWrongs();
    render();
  }

  function onTap(s, f) {
    playBassNote(fretToMidi(s, f));
    if (state.mode === 'explore') {
      state.tapped = { string: s, fret: f };
      render();
      return;
    }
    const q = state.quiz;
    if (!q || state.picking) return;
    const key = s + ':' + f;
    if (fretToNote(s, f) === q.target) {
      q.found.add(key);
    } else {
      q.wrong++;
      clearTimeout(wrongTimers.get(key));
      wrongTimers.set(key, setTimeout(() => { wrongTimers.delete(key); render(); }, 1400));
    }
    render();
  }

  function clearWrongs() {
    for (const t of wrongTimers.values()) clearTimeout(t);
    wrongTimers.clear();
  }

  function render() {
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)));
    namesBtn.hidden = state.mode !== 'explore';
    namesBtn.setAttribute('aria-pressed', String(state.showNames));
    namesBtn.textContent = 'Note names: ' + (state.showNames ? 'on' : 'off');
    board.clear();
    if (state.mode === 'explore') renderExplore();
    else renderQuiz();
  }

  function renderExplore() {
    if (state.showNames) {
      for (let s = 0; s < STRINGS.length; s++) {
        for (let f = 0; f <= MAX_FRET; f++) board.mark(s, f, { label: fretToNote(s, f), kind: 'names' });
      }
    }
    const t = state.tapped;
    if (t) {
      const name = fretToNote(t.string, t.fret);
      board.mark(t.string, t.fret, { label: name, kind: 'tapped' });
      statusEl.innerHTML = `<span class="big-note">${name}</span>
        <span class="status-text">${describePosition(t.string, t.fret)}</span>`;
    } else {
      statusEl.innerHTML = `<span class="status-text">Tap any fret to see and hear its note.</span>`;
    }
  }

  function renderQuiz() {
    if (state.picking || !state.quiz) {
      statusEl.innerHTML = `<span class="status-text">Find every…</span>
        <div class="picker">
          ${NOTE_NAMES.map((n) => `<button type="button" data-pick="${n}">${n}</button>`).join('')}
          <button type="button" data-pick="random" class="wide">Random</button>
        </div>`;
      statusEl.querySelectorAll('[data-pick]').forEach((b) =>
        b.addEventListener('click', () => startQuiz(b.dataset.pick)));
      return;
    }
    const q = state.quiz;
    for (const p of q.spots) {
      if (q.found.has(p.string + ':' + p.fret)) board.mark(p.string, p.fret, { label: q.target, kind: 'found' });
    }
    for (const key of wrongTimers.keys()) {
      const [s, f] = key.split(':').map(Number);
      board.mark(s, f, { label: fretToNote(s, f), kind: 'wrong' });
    }
    const total = q.spots.length;
    const done = q.found.size === total;
    const wrongText = q.wrong ? ` · ${q.wrong} wrong` : '';
    statusEl.innerHTML = done
      ? `<span class="big-note">${q.target}</span>
         <span class="status-text"><strong>All ${total} found!</strong>${wrongText}</span>
         <button type="button" class="action primary" data-new>Next note</button>`
      : `<span class="status-text">Find every</span>
         <span class="big-note">${q.target}</span>
         <span class="status-text">${q.found.size} of ${total} found${wrongText}</span>
         <button type="button" class="action" data-new>New note</button>`;
    statusEl.querySelector('[data-new]').addEventListener('click', () => {
      state.picking = true;
      render();
    });
  }

  render();
  return () => clearWrongs();
}
