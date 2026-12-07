# Jam Machine: progress

Live app: https://texmi333.github.io/jam-machine/

**Source of truth:** BRIEF.md (the full original brief) plus this file.
Future sessions: read both before doing anything.

## Done
- **Milestone 1: App shell** (merged; installed on the Pixel)
  - Phone checks passed: installs with its icon, opens full-screen,
    opens offline, readable from the shelf.
  - Update note checked with v1.0.1: approved.
  - Home screen with five tiles, all greyed out until their milestone is built.
  - Installs to the home screen with its own icon, and opens offline.
  - Shows "Update ready, tap to reload" when a new version is live.

- **Milestone 2: Music logic and the Fretboard** (v1.1.0, waiting for your merge and phone checks)
  - `js/music.js`: note names, frets to notes, intervals, keys, pentatonics,
    root–fifth–octave, chords, and progressions for rock, blues and heavy.
  - 50 automated tests in `tests/music.tests.js`. Run them on a computer with
    `npm test`, or open tests.html on the live site.
  - Fretboard screen: tap a fret to see and hear it, note names on/off,
    and the "Find every ___" quiz. Tips come from `js/tips.js`.

## Next
- Milestone 3: Sound check (guitar and drum sound engine, one demo per style).

## Plan changes agreed since the brief
- After Milestone 3, the **Sound check** tile goes away. Its style demos
  move inside **Backing tracks** (Milestone 4).

## What you need to do
1. Merge the Milestone 2 pull request and run its phone checks.
2. Still open: does your amp have an aux-in? Until we know, every screen
   works silently with visual cues.

## Notes for future sessions
- Plain HTML, CSS and JavaScript. No build step. GitHub Pages serves `main` as-is.
- **Every release:** bump the number in `version.js`. Phones only notice an
  update when that file (or `sw.js`) changes.
- **Every new file** the app needs must be added to the `FILES` list in `sw.js`,
  or it won't work offline.
- The owner is not a coder: explain in plain words, music in frets and strings first.
- Work only in texmi333/jam-machine. Never touch another repo or organization.
- Ideas outside the current milestone go in LATER.md.
- Tests: `npm test` (Node, no packages to install). Run before every pull request.
- Every tool screen is a module in `js/screens/` with `title` and
  `mount(body, tools)`, listed in `SCREENS` in `js/app.js`.
- Tip wording lives only in `js/tips.js`.
