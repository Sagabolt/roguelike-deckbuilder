// WebAudio synth: soft forest pad plus card/combat sound effects. No assets.
let ctx = null;
let muted = false;
let padNodes = null;

export function setMuted(m) { muted = m; if (m) stopPad(); }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const filter = a.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination);
  src.start(t0);
}

export const sfx = {
  draw: () => noise(0.09, 0.05, 2400),
  play: () => { noise(0.12, 0.08, 1600); tone(520, 0.12, "triangle", 0.06, 760); },
  hit: () => { noise(0.16, 0.16, 500); tone(150, 0.18, "square", 0.07, 70); },
  hurt: () => { tone(220, 0.22, "sawtooth", 0.08, 110); noise(0.14, 0.1, 700); },
  block: () => tone(340, 0.14, "triangle", 0.1, 300),
  burn: () => noise(0.3, 0.09, 1100),
  heal: () => { tone(523, 0.2, "sine", 0.08); tone(784, 0.28, "sine", 0.08, null, 0.1); },
  coin: () => { tone(1180, 0.09, "square", 0.05); tone(1560, 0.16, "square", 0.05, null, 0.07); },
  die: () => tone(300, 0.5, "sawtooth", 0.07, 50),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, "triangle", 0.1, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, "triangle", 0.1, null, i * 0.17)),
  click: () => tone(700, 0.06, "triangle", 0.05),
  turn: () => tone(440, 0.12, "triangle", 0.07, 560),
};

export function startPad() {
  if (muted || padNodes) return;
  const a = ac(); if (!a) return;
  const g = a.createGain(); g.gain.value = 0.028; g.connect(a.destination);
  const oscs = [110, 164.8, 220].map((f) => {
    const o = a.createOscillator(); o.type = "sine"; o.frequency.value = f;
    o.connect(g); o.start(); return o;
  });
  const lfo = a.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = a.createGain(); lfoGain.gain.value = 0.012;
  lfo.connect(lfoGain).connect(g.gain); lfo.start();
  padNodes = { oscs, lfo, g };
}

function stopPad() {
  if (!padNodes) return;
  for (const o of padNodes.oscs) o.stop();
  padNodes.lfo.stop();
  padNodes.g.disconnect();
  padNodes = null;
}
