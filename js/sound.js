// Jam Machine: sound.
// For now, one thing: play a single bass note, made with plucked-string
// synthesis (Karplus-Strong): a short burst of noise fed round a loop
// whose length sets the pitch. No recordings are used.
//
// The sound starts on the first tap (phones only allow sound after a tap).

let ctx = null;
const cache = new Map(); // midi number -> rendered AudioBuffer

function context() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Render a plucked bass note into an array of samples (-1..1).
 * Pure maths, no Web Audio, so milestone 4 can reuse it for exported WAVs.
 */
export function renderBassPluck(midi, sampleRate, seconds = 1.8) {
  const freq = midiToHz(midi);
  const total = Math.round(seconds * sampleRate);
  const out = new Float32Array(total);
  // The averaging step below adds half a sample of delay, so subtract it.
  const period = Math.max(2, Math.round(sampleRate / freq - 0.5));

  // A soft "thumb" pluck: noise smoothed so it starts round, not bright.
  const buf = new Float32Array(period);
  let smooth = 0;
  for (let i = 0; i < period; i++) {
    smooth += 0.35 * ((Math.random() * 2 - 1) - smooth);
    buf[i] = smooth;
  }
  // Remove any offset so the note sits centred.
  let mean = 0;
  for (let i = 0; i < period; i++) mean += buf[i];
  mean /= period;
  for (let i = 0; i < period; i++) buf[i] -= mean;

  const loss = 0.9985; // how quickly the string dies away
  let idx = 0;
  let peak = 0;
  for (let n = 0; n < total; n++) {
    const next = (idx + 1) % period;
    const v = buf[idx];
    buf[idx] = loss * 0.5 * (v + buf[next]);
    out[n] = v;
    if (Math.abs(v) > peak) peak = Math.abs(v);
    idx = next;
  }

  // Level it, then fade the last 0.25 s so the note ends without a click.
  const gain = peak > 0 ? 0.8 / peak : 0;
  const fade = Math.round(0.25 * sampleRate);
  for (let n = 0; n < total; n++) {
    const tail = n > total - fade ? (total - n) / fade : 1;
    out[n] *= gain * tail;
  }
  return out;
}

let lastVoice = null;

/** Play a bass note (MIDI number). Silently does nothing if sound isn't available. */
export function playBassNote(midi) {
  const ac = context();
  if (!ac) return;
  try {
    let buffer = cache.get(midi);
    if (!buffer) {
      const data = renderBassPluck(midi, ac.sampleRate);
      buffer = ac.createBuffer(1, data.length, ac.sampleRate);
      buffer.copyToChannel(data, 0);
      cache.set(midi, buffer);
    }
    // A new note stops the previous one, like fretting on one string.
    if (lastVoice) {
      lastVoice.gain.gain.setTargetAtTime(0, ac.currentTime, 0.02);
      lastVoice.src.stop(ac.currentTime + 0.2);
    }
    const src = ac.createBufferSource();
    const gain = ac.createGain();
    gain.gain.value = 0.9;
    src.buffer = buffer;
    src.connect(gain).connect(ac.destination);
    src.start();
    lastVoice = { src, gain };
  } catch {
    // No sound: the screen still works silently.
  }
}
