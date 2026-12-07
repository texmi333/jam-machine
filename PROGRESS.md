# Jam Machine: progress

Live app: https://texmi333.github.io/jam-machine/

**Source of truth:** BRIEF.md (the full original brief) plus this file.
Future sessions: read both before doing anything.

## Done
- **Milestone 1: App shell** (merged; installed on the Pixel)
  - Phone checks passed: installs with its icon, opens full-screen,
    opens offline, readable from the shelf.
  - Last check: the "Update ready" note, tested with the v1.0.1 pull request.
  - Home screen with five tiles, all greyed out until their milestone is built.
  - Installs to the home screen with its own icon, and opens offline.
  - Shows "Update ready, tap to reload" when a new version is live.

## Next
- Milestone 2: shared music logic (with automated tests) and the Fretboard screen.

## Plan changes agreed since the brief
- After Milestone 3, the **Sound check** tile goes away. Its style demos
  move inside **Backing tracks** (Milestone 4).

## What you need to do
1. Merge the v1.0.1 pull request and check that "Update ready" appears.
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
