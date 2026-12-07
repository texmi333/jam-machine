// Draws the bass fretboard, like tab: G string on top, E string on the
// bottom, frets 0 to 12, dots at 3, 5, 7, 9 and a double dot at 12.
// Every screen that shows a fretboard uses this.

import { STRINGS, MAX_FRET, FRET_MARKERS, describePosition } from './music.js';

/**
 * createFretboard({ onTap(string, fret) }) returns:
 *   el                      the board, ready to put on the page
 *   mark(string, fret, opt) show a dot: { label, kind } where kind is
 *                           'names' | 'tapped' | 'found' | 'wrong' | 'root' | 'safe'
 *   unmark(string, fret)    remove a dot
 *   clear()                 remove all dots
 */
export function createFretboard({ onTap } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'board-wrap';
  const board = document.createElement('div');
  board.className = 'board';
  board.style.gridTemplateColumns = `2.2rem repeat(${MAX_FRET + 1}, minmax(var(--cell-min), 1fr))`;
  wrap.append(board);

  const cells = []; // cells[string][fret]

  // Inlay dots, drawn under the strings.
  for (const f of FRET_MARKERS) {
    const rows = f === 12 ? ['1 / 3', '3 / 5'] : ['2 / 4'];
    for (const r of rows) {
      const dot = document.createElement('div');
      dot.className = 'inlay';
      dot.style.gridColumn = String(f + 2);
      dot.style.gridRow = r;
      board.append(dot);
    }
  }

  // One row per string, G (top) down to E (bottom).
  for (let s = STRINGS.length - 1; s >= 0; s--) {
    const row = STRINGS.length - s; // G -> 1, E -> 4
    cells[s] = [];
    const label = document.createElement('div');
    label.className = 'string-name';
    label.textContent = STRINGS[s].name;
    label.style.gridRow = String(row);
    label.style.gridColumn = '1';
    board.append(label);

    for (let f = 0; f <= MAX_FRET; f++) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'cell' + (f === 0 ? ' open' : '');
      cell.style.gridRow = String(row);
      cell.style.gridColumn = String(f + 2);
      cell.style.setProperty('--string-w', 2 + s * 1.2 + 'px'); // E is thickest
      cell.setAttribute('aria-label', describePosition(s, f));
      cell.addEventListener('click', () => onTap && onTap(s, f));
      board.append(cell);
      cells[s][f] = cell;
    }
  }

  // Fret numbers along the bottom, like the dots on the side of the neck.
  for (let f = 0; f <= MAX_FRET; f++) {
    const n = document.createElement('div');
    n.className = 'fret-num' + (FRET_MARKERS.includes(f) ? ' marked' : '');
    n.textContent = f === 0 ? 'open' : String(f);
    n.style.gridRow = '5';
    n.style.gridColumn = String(f + 2);
    board.append(n);
  }

  function mark(s, f, { label = '', kind = 'names' } = {}) {
    const cell = cells[s][f];
    let dot = cell.querySelector('.dot');
    if (!dot) {
      dot = document.createElement('span');
      cell.append(dot);
    }
    dot.className = 'dot ' + kind;
    dot.textContent = label;
  }

  function unmark(s, f) {
    const dot = cells[s][f].querySelector('.dot');
    if (dot) dot.remove();
  }

  function clear() {
    for (const row of cells) for (const cell of row) {
      const dot = cell.querySelector('.dot');
      if (dot) dot.remove();
    }
  }

  return { el: wrap, mark, unmark, clear };
}
