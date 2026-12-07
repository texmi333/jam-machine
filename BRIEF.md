Hi Claude Code. I want you to build version 1 of Jam Machine, a personal bass-practice app for my Google Pixel. I'm not a coder. Explain each step in plain words, and when you need me to do something (tap a setting, test on my phone), give me numbered steps.

(I pasted an earlier version of this brief into another session before the repo existed. Ignore anything from that session.)

ABOUT ME
- Self-taught on a 4-string bass in standard tuning (E A D G, low to high). I read tab, but I know no theory and can't find notes by ear yet.
- I mostly play rock, plus some blues and heavy. My goal: when a friend starts playing guitar in a jam, I find the root and play a bass line that fits, without being told which fret and string to start on.
- I practise 5 to 30 minutes a day with headphones plugged into my amp. My phone sits on a shelf about an arm's length away.
- I have a TC Electronic Ditto+ looper (a mono pedal) that loads WAV backing tracks over USB. I have no drum machine, so backing tracks need drums.
- Explain music things in frets and strings first, and theory words second.

GITHUB SETUP (already done by me)
- The repo is YOUR-USERNAME/jam-machine on my personal GitHub account. It's public and has a README.
- The Claude GitHub App is installed on this repo only.
- GitHub Pages is turned on: deploy from a branch, main, / (root). The address should be https://YOUR-USERNAME.github.io/jam-machine/
- Work only in this repo. Never touch, read or suggest changes to any other repo or GitHub organization. My GitHub account is also used for my day job, and this project must stay separate from that.
- I'm new to GitHub. Merging a pull request is how I approve a milestone, so nothing goes live until I merge. At the end of each milestone, walk me through it step by step: create the pull request, merge it on GitHub, and check that the live app updated on my phone. If anything needs a GitHub setting changed, tell me exactly where to tap.

HOW WE WORK
- Build in the milestones below, one at a time.
- At the end of each milestone, STOP. Tell me in plain words what you built, give me the checklist to test on my phone, and wait for my approval (the merge) before starting the next one.
- Don't add features beyond the current milestone. If you have ideas, put them in a LATER.md file.
- Keep a short PROGRESS.md in plain language: what's done, what's next, and anything I need to do. Future sessions will read it to catch up.
- If something is risky or you're unsure, tell me before building it, not after.

PLATFORM
- An installable web app (PWA). It installs to my Pixel home screen, works fully offline after the first visit, and has no accounts, no server and no microphone or listening features.
- Prefer plain HTML, CSS and JavaScript with no build step, unless you can explain in plain words why something else is worth it.
- Hosted on GitHub Pages from main (set up above). When a new version is live, the app shows a small "Update ready, tap to reload" note.
- Save settings, the pedal list (see milestone 6) and the last-used choices on the phone (local storage). Wrap storage in error handling so the app still works if storage fails.
- Sound: generate everything in the browser with the Web Audio API. Use plucked-string synthesis (Karplus-Strong) for guitar and synthesized drums. No sample libraries.
- I don't yet know whether I can hear the phone while wearing amp headphones (I'm checking whether my amp has an aux-in). Until I confirm, every screen must work silently. Anything with a beat shows a big visual pulse. Anything I'd need to hear can also be exported to the Ditto.

DESIGN
Calm, clean, minimal. Dark by default, with big type and big touch targets readable from a shelf at arm's length. Use few colours: the root gets one colour and the "safe notes" another, and the root is also labelled "R" so colour isn't the only cue. No game features, mascots or decoration yet.

FRETBOARD CONVENTIONS (used everywhere)
- 4 strings, frets 0 to 12, drawn like tab: G string on top, E string on the bottom.
- Fret markers at 3, 5, 7, 9 and 12, like on my bass.
- Note names use what guitarists say: F#, Bb, Eb, C#, G#, and so on.
- Designed for landscape (phone on a shelf), and still usable in portrait.

TIPS INSTEAD OF A LESSONS SCREEN
Each screen can show a few short tip cards: one idea per card, in fret-and-string terms. Keep all tip text in one easy-to-edit file so I can change the wording myself.

MILESTONES

Milestone 1: App shell
- First, check whether the Pages site is live and tell me the address. If you can't check it yourself, tell me what I should see.
- Home screen with tiles for the screens to come (unbuilt ones greyed out).
- Offline support and the update note.
- After I merge, walk me through installing the app on my Pixel.
Acceptance checks (on my phone):
[ ] I open the link in Chrome, tap Install, and Jam Machine appears on my home screen with its own icon.
[ ] With airplane mode on, the app still opens.
[ ] After I merge a small change, the app shows "Update ready" and the change appears when I tap it.
[ ] I can read the home screen from an arm's length away.

Milestone 2: Shared music logic and the fretboard
- One small module, used by every screen, for: note names, frets to notes, intervals, major and minor keys, the minor and major pentatonic, root–fifth–octave, and the chord progressions for each style.
- Write automated tests for this module so we can both trust it (for example: A string fret 5 is D; E string fret 3 is G; A minor pentatonic is A C D E G). Tell me in plain words what the tests check.
- Fretboard screen: tap any fret to see its note name and hear it in bass range. A "Find every ___" quiz: the app names a note and I tap every place it appears on frets 0 to 12. Tips: string names, one fret = one step, the 12th fret is the same note an octave up, sharps and flats are one fret up or down.
Acceptance checks:
[ ] Tapping E string fret 5 shows A. Tapping A string fret 0 also shows A.
[ ] The board looks like my tab: G string on top, E string on the bottom, with dots at 3, 5, 7, 9 and 12.
[ ] The "Find every A" quiz marks right and wrong taps and tells me when I've found them all.
[ ] I can toggle note names on and off to test myself.

Milestone 3: Sound check (a listening gate before building on the sound)
- Build the guitar and drum sound engine, with a demo button for each style.
- Rock and blues use fuller chords, so I can hear major vs minor. Heavy uses palm-muted power chords.
- Drums: a simple kick, snare and hi-hat pattern per style.
- Before I approve, tell me plainly what would make it sound better and what that would cost. If the synthesized guitar isn't good enough to jam over, we decide what to do here, before going further.
Acceptance checks:
[ ] Through my headphones, each style sounds like something I'd want to jam over, not a toy.
[ ] In rock and blues, a major and a minor chord on the same root sound clearly different.
[ ] Heavy sounds tight and chuggy.
[ ] Nothing distorts or clips at full phone volume.

Milestone 4: Backing-track maker with Ditto-ready WAV export (the most important part)
- Choose: key (all 12; E, A, D and G listed first), major or minor, style (rock, blues, heavy), tempo (60 to 180 BPM) and length (4 or 8 bars; blues also offers a 12-bar). A handful of common progressions per style. The screen shows the chord changes and the root of each chord on the fretboard.
- Plays in the app on a seamless loop, with a big visual beat.
- Export: WAV, 44.1 kHz, 16-bit, mono, PCM. Share it through the Android share sheet, with "save to Downloads" as a fallback. File names like JM-Am-rock-90.wav.
- Use the same rendered audio for in-app playback and export, so what I hear in the app is exactly what goes on the pedal.
- Seamless loop rules:
  - Work out the total loop length once: bars x beats x (60 / BPM) x 44100, rounded to a whole number of samples.
  - Place every note and drum hit at its exact time, rounded to the nearest sample, so nothing drifts.
  - Note and cymbal tails that run past the end wrap around and mix into the start.
  - No fade-in, no fade-out, no silence at either end. Peaks around -1 dBFS with no clipping.
- Write automated checks on the exported file: the header says PCM, 1 channel, 44100 Hz, 16-bit, and the sample count exactly matches the loop length.
- If my Ditto tests show it needs stereo, add a stereo option with the same signal on both channels.
Acceptance checks:
[ ] I make a loop (for example A minor, rock, 90 BPM, 4 bars) and it plays in the app with no gap or click where it repeats.
[ ] The chord changes and roots shown on screen match what I hear.
[ ] I export it, copy it to a Ditto+ slot (from the Pixel, or from a computer as a fallback), and it plays through my amp.
[ ] On the pedal, it loops for 2 minutes with no click, gap or hiccup at the seam.
[ ] On the pedal, it's about as loud as my bass, not much quieter and not distorted.
This milestone isn't done until I've confirmed the pedal checks.

Milestone 5: Jam card
- For when my guitarist calls out a key. Two taps: pick the root, then major or minor.
- It shows:
  - every root position on the E and A strings within frets 0 to 12, plus a plain "start here" line (for example: "A string, open" or "E string, fret 5")
  - the root–fifth–octave shape from the nearest root
  - the pentatonic box (minor or major)
- Each layer can be turned on and off. The card remembers the last key. Tips: the root–fifth–octave shape slides to any key; minor third = 3 frets above the root, major third = 4.
Acceptance checks:
[ ] From the home screen, I get to "A minor" in two taps.
[ ] It shows A at E string fret 5 and on the open A string, and the shape and box line up with them.
[ ] It reads clearly from the shelf mid-jam.
[ ] It reopens on the last key I used.

Milestone 6: Mystery mode, Reveal and the pedal list
- Mystery mode hides the key. Three levels:
  1. Drone: one chord all the way through.
  2. Two chords.
  3. A full progression.
- In-app: the loop plays with the key hidden. I hunt for the root on my bass, then tap Reveal, which shows the root on the fretboard and plays it in bass range.
- For the pedal: "Make 5 mystery loops" exports a batch with neutral names (JM-014.wav and so on), in random keys, with nothing on screen giving them away. The Ditto renames files to "Track (X)", so the app keeps a pedal list: each loop's number, plus a box where I type the Ditto slot I put it in. Later, I pick a slot in the list and tap Reveal.
- Tip: how to hunt for the root (slide along the E string until a note stops clashing and feels like "home").
Acceptance checks:
[ ] In-app mystery loops don't show the key anywhere until I tap Reveal.
[ ] A batch of 5 exports with neutral names, and I can't tell which key is which.
[ ] After loading them onto the Ditto and noting the slots, Reveal shows the right key for each slot.
[ ] The Drone level is clearly easier than the full progression.

NOT IN VERSION 1 (put these in LATER.md and don't build them yet)
Technique drills (pinky, fingers, pick) are next after version 1. Also later: a "higher or lower" pitch drill, a lessons screen, the 5/15/30-minute session mixer, record-and-rate, progress tracking, a game layer, guitarist-speak translations, tuned-down guitar support, harder jams, slap, song ear-training and custom looks.

Start with milestone 1. First, tell me in plain words what you're about to do and anything you need from me.
