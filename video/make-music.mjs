// Composes the tour's background music: an original, upbeat tech piece (118 BPM, A minor) synthesized
// from scratch, so it carries no licence. Supersaw pads pumped by the kick, a sixteenth-note pluck
// arpeggio with a stereo echo, a punchy sub bass, light four-on-the-floor kick, off-beat hats, a soft
// clap, a glassy lead motif in the middle and white-noise risers into each section; fades in and out.
// node video/make-music.mjs <out.wav> [seconds]   (then mux with ffmpeg; see README)
import { writeFileSync } from 'node:fs'

const out = process.argv[2] ?? 'music.wav'
const LENGTH = Number(process.argv[3] ?? 180)
const RATE = 44100
const N = Math.ceil(LENGTH * RATE)
const L = new Float32Array(N)
const R = new Float32Array(N)

const BPM = 118
const BEAT = 60 / BPM
const BAR = BEAT * 4
const BARS = Math.ceil(LENGTH / BAR)
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)

// Am9 – Fmaj7 – C(add9) – G6: one chord a bar, bright minor.
const CHORDS = [
  { root: 33, pad: [57, 60, 64, 67, 71] },
  { root: 29, pad: [57, 60, 64, 65, 69] },
  { root: 36, pad: [55, 60, 62, 64, 67] },
  { root: 31, pad: [55, 59, 62, 64, 67] }
]
const chordAt = (bar) => CHORDS[bar % CHORDS.length]

// Sections (bars): intro 0–7 pads and arp; build 8–15 adds bass and hats; drop 16–47 full with lead;
// break 48–55 pads, arp and lead only; second drop 56 to the last 8; outro drops the drums.
const outro = BARS - 8
const inBreak = (b) => b >= 48 && b < 56
const has = {
  arp: (b) => b >= 2,
  bass: (b) => b >= 8 && !inBreak(b) && b < outro + 4,
  kick: (b) => b >= 8 && !inBreak(b) && b < outro,
  hat: (b) => b >= 12 && !inBreak(b) && b < outro,
  clap: (b) => b >= 16 && !inBreak(b) && b < outro,
  lead: (b) => (b >= 24 && b < 48) || (b >= 64 && b < outro),
  riser: (b) => b === 14 || b === 54 || b === 62
}
const sectionStarts = [16, 56]

function add(buffer, start, samples, gain) {
  const s = Math.floor(start * RATE)
  for (let i = 0; i < samples.length && s + i < N; i++) if (s + i >= 0) buffer[s + i] += samples[i] * gain
}
function addStereo(start, samples, gain, pan = 0) {
  add(L, start, samples, gain * Math.cos(((pan + 1) * Math.PI) / 4))
  add(R, start, samples, gain * Math.sin(((pan + 1) * Math.PI) / 4))
}

let seed = 11
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1

// A band-limited saw from a few harmonics, softened with a one-pole low-pass.
function saw(freq, t, harmonics = 9) {
  let x = 0
  for (let k = 1; k <= harmonics; k++) x += Math.sin(2 * Math.PI * freq * k * t) / k
  return x
}

function supersaw(freq, seconds) {
  const len = Math.floor((seconds + 0.5) * RATE)
  const v = new Float32Array(len)
  const detunes = [-14, -6, 0, 6, 14]
  let lp = 0
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const env = Math.min(1, t / 0.25) * (t > seconds ? Math.exp(-(t - seconds) / 0.18) : 1)
    let x = 0
    for (const d of detunes) x += saw(freq * 2 ** (d / 1200), t + d * 0.001, 12)
    lp += 0.32 * (x - lp)
    v[i] = lp * env * 0.16
  }
  return v
}

function pluck(freq) {
  const len = Math.floor(0.6 * RATE)
  const v = new Float32Array(len)
  let lp = 0
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const cutoff = 0.12 + 0.6 * Math.exp(-t / 0.06)
    const raw = saw(freq, t, 10) + 0.5 * Math.sin(2 * Math.PI * freq * 2 * t)
    lp += cutoff * (raw - lp)
    v[i] = lp * Math.min(1, t / 0.002) * Math.exp(-t / 0.16)
  }
  return v
}

function lead(freq, seconds) {
  const len = Math.floor((seconds + 0.6) * RATE)
  const v = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const env = Math.min(1, t / 0.01) * (t > seconds ? Math.exp(-(t - seconds) / 0.25) : Math.exp(-t / 1.4))
    const vib = 1 + 0.004 * Math.sin(2 * Math.PI * 5.5 * t) * Math.min(1, t / 0.3)
    v[i] =
      env *
      (Math.sin(2 * Math.PI * freq * vib * t) +
        0.5 * Math.sin(2 * Math.PI * freq * 2 * vib * t) +
        0.25 * Math.sin(2 * Math.PI * freq * 3.01 * t) * Math.exp(-t / 0.3))
  }
  return v
}

function bassNote(freq, seconds) {
  const len = Math.floor((seconds + 0.05) * RATE)
  const v = new Float32Array(len)
  let lp = 0
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const env = Math.min(1, t / 0.006) * (t > seconds ? Math.exp(-(t - seconds) / 0.02) : 1)
    const raw = Math.sin(2 * Math.PI * freq * t) + 0.35 * saw(freq * 2, t, 4)
    lp += 0.08 * (raw - lp)
    v[i] = (0.75 * Math.sin(2 * Math.PI * freq * t) + 0.6 * lp) * env
  }
  return v
}

function kick() {
  const len = Math.floor(0.35 * RATE)
  const v = new Float32Array(len)
  let phase = 0
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    phase += (2 * Math.PI * (50 + 110 * Math.exp(-t / 0.03))) / RATE
    v[i] = Math.tanh(1.6 * Math.sin(phase) * Math.exp(-t / 0.12)) + 0.3 * noise() * Math.exp(-t / 0.003)
  }
  return v
}

function hat(open) {
  const len = Math.floor((open ? 0.18 : 0.05) * RATE)
  const v = new Float32Array(len)
  let prev = 0
  for (let i = 0; i < len; i++) {
    const n = noise()
    v[i] = (n - prev) * 1.4 * Math.exp(-(i / RATE) / (open ? 0.06 : 0.014))
    prev = n
  }
  return v
}

function clap() {
  const len = Math.floor(0.25 * RATE)
  const v = new Float32Array(len)
  let bp = 0
  let prev = 0
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const bursts = [0, 0.01, 0.02].reduce((a, o) => a + (t >= o ? Math.exp(-(t - o) / 0.008) : 0), 0)
    const n = noise()
    bp += 0.35 * (n - prev - bp)
    prev = n
    v[i] = bp * (0.6 * bursts + Math.exp(-t / 0.07))
  }
  return v
}

function riser(seconds) {
  const len = Math.floor(seconds * RATE)
  const v = new Float32Array(len)
  let lp = 0
  for (let i = 0; i < len; i++) {
    const k = i / len
    lp += (0.02 + 0.5 * k * k) * (noise() - lp)
    v[i] = lp * k * k
  }
  return v
}

// The kick ducks everything else: a gain curve per beat.
const duck = new Float32Array(N).fill(1)
for (let b = 0; b < BARS; b++) {
  if (!has.kick(b)) continue
  for (let beat = 0; beat < 4; beat++) {
    const s = Math.floor((b * BAR + beat * BEAT) * RATE)
    const len = Math.floor(BEAT * RATE)
    for (let i = 0; i < len && s + i < N; i++) duck[s + i] = Math.min(duck[s + i], 1 - 0.55 * Math.exp(-(i / RATE) / 0.11))
  }
}

const music = { L: new Float32Array(N), R: new Float32Array(N) }
const drums = { L, R }
function addMusic(start, samples, gain, pan = 0) {
  add(music.L, start, samples, gain * Math.cos(((pan + 1) * Math.PI) / 4))
  add(music.R, start, samples, gain * Math.sin(((pan + 1) * Math.PI) / 4))
}

// A rising motif over two bars, answered a step lower.
const MOTIF = [
  [0, 76, 0.5], [0.5, 79, 0.5], [1, 81, 1], [2.5, 79, 0.5], [3, 76, 1],
  [4, 74, 0.5], [4.5, 76, 0.5], [5, 79, 1.5], [7, 72, 1]
]

const kickSample = kick()
const clapSample = clap()
const hatClosed = hat(false)
const hatOpen = hat(true)
for (let b = 0; b < BARS; b++) {
  const start = b * BAR
  const chord = chordAt(b)
  chord.pad.forEach((note, i) => addMusic(start, supersaw(hz(note), BAR), 0.05, -0.6 + i * 0.3))
  if (has.arp(b)) {
    const tones = [...chord.pad.slice(0, 4), ...chord.pad.slice(0, 4).map((n) => n + 12)]
    const pattern = [0, 2, 4, 6, 7, 6, 4, 2, 1, 3, 5, 7, 6, 4, 3, 1]
    pattern.forEach((idx, step) => {
      const at = start + (step * BEAT) / 4
      const gain = (step % 4 === 0 ? 0.11 : 0.075) * Math.min(1, (b - 1) / 4)
      const note = pluck(hz(tones[idx]))
      addMusic(at, note, gain, step % 2 === 0 ? -0.35 : 0.35)
      addMusic(at + BEAT * 0.75, note, gain * 0.3, step % 2 === 0 ? 0.7 : -0.7)
    })
  }
  if (has.bass(b)) {
    // Off-beat octave bass: rests on the kick, plays the eighths between.
    for (let e = 0; e < 8; e++) {
      if (e % 2 === 0) continue
      const midi = chord.root + 12 + (e === 7 ? 12 : 0)
      addMusic(start + (e * BEAT) / 2, bassNote(hz(midi), BEAT / 2 - 0.02), 0.32, 0)
    }
  }
  if (has.lead(b) && b % 2 === 0) {
    for (const [at, midi, len] of MOTIF) {
      const n = lead(hz(midi), len * BEAT * 0.9)
      addMusic(start + at * BEAT, n, 0.07, 0.1)
      addMusic(start + at * BEAT + BEAT * 0.75, n, 0.025, -0.6)
    }
  }
  if (has.riser(b)) addMusic(start, riser(BAR * 2), 0.1, 0)
  for (let beat = 0; beat < 4; beat++) {
    const at = start + beat * BEAT
    if (has.kick(b)) addStereo(at, kickSample, 0.55, 0)
    if (has.hat(b)) {
      addStereo(at + BEAT / 2, hatOpen, 0.15, 0.3)
      addStereo(at + BEAT / 4, hatClosed, 0.08, -0.3)
      addStereo(at + (3 * BEAT) / 4, hatClosed, 0.08, -0.3)
    }
    if (has.clap(b) && beat % 2 === 1) addStereo(at, clapSample, 0.22, 0)
  }
}
for (const s of sectionStarts) addStereo(s * BAR, hat(true), 0.2, 0)

// Mix: pumped music plus drums, a short stereo room, fades, a soft limiter.
const fadeIn = 2.5 * RATE
const fadeOut = 5 * RATE
const D1 = Math.floor(0.031 * RATE)
const D2 = Math.floor(0.047 * RATE)
const outL = new Float32Array(N)
const outR = new Float32Array(N)
for (let i = 0; i < N; i++) {
  let l = music.L[i] * duck[i] + drums.L[i]
  let r = music.R[i] * duck[i] + drums.R[i]
  if (i >= D1) r += 0.12 * (music.L[i - D1] * duck[i - D1])
  if (i >= D2) l += 0.12 * (music.R[i - D2] * duck[i - D2])
  const g = Math.min(1, i / fadeIn, (N - i) / fadeOut)
  outL[i] = Math.tanh(l * g * 1.1) * 0.85
  outR[i] = Math.tanh(r * g * 1.1) * 0.85
}

// 16-bit stereo WAV.
const data = Buffer.alloc(N * 4)
for (let i = 0; i < N; i++) {
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, outL[i])) * 32767), i * 4)
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, outR[i])) * 32767), i * 4 + 2)
}
const header = Buffer.alloc(44)
header.write('RIFF', 0)
header.writeUInt32LE(36 + data.length, 4)
header.write('WAVEfmt ', 8)
header.writeUInt32LE(16, 16)
header.writeUInt16LE(1, 20)
header.writeUInt16LE(2, 22)
header.writeUInt32LE(RATE, 24)
header.writeUInt32LE(RATE * 4, 28)
header.writeUInt16LE(4, 32)
header.writeUInt16LE(16, 34)
header.write('data', 36)
header.writeUInt32LE(data.length, 40)
writeFileSync(out, Buffer.concat([header, data]))
console.log(`wrote ${out}: ${LENGTH}s, ${BPM} BPM, ${BARS} bars`)
