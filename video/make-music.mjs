// Composes the tour's background music: an original, calm product-intro piece (96 BPM, D major)
// synthesized from scratch, so it carries no licence. Soft pads, a piano-like arpeggio with a
// ping-pong echo, warm bass, light kick and hats, and a bell motif in the middle; it fades in and out.
// node video/make-music.mjs <out.wav> [seconds]   (then add-music.sh-style ffmpeg muxing; see README)
import { writeFileSync } from 'node:fs'

const out = process.argv[2] ?? 'music.wav'
const LENGTH = Number(process.argv[3] ?? 141)
const RATE = 44100
const N = Math.ceil(LENGTH * RATE)
const L = new Float32Array(N)
const R = new Float32Array(N)

const BPM = 96
const BEAT = 60 / BPM
const BAR = BEAT * 4
const BARS = Math.ceil(LENGTH / BAR)
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)

// Dmaj9 – Bm9 – Gmaj7(#11 colour) – A6sus: one chord a bar.
const CHORDS = [
  { root: 38, pad: [62, 66, 69, 73, 76] },
  { root: 35, pad: [62, 66, 69, 71, 73] },
  { root: 31, pad: [59, 62, 66, 67, 71] },
  { root: 33, pad: [61, 64, 66, 69, 71] }
]
const chordAt = (bar) => CHORDS[bar % CHORDS.length]

// Section levels by bar: pads throughout; arpeggio from bar 2; bass and kick from 6; hats from 8;
// bell from 16 to 40; a lighter breakdown at 40–44; drums leave for the last 4 bars.
const has = {
  arp: (b) => b >= 2,
  bass: (b) => b >= 6,
  kick: (b) => b >= 6 && b < BARS - 4 && !(b >= 40 && b < 44),
  hat: (b) => b >= 8 && b < BARS - 4,
  bell: (b) => b >= 16 && b < 40
}

function add(buffer, start, samples, gain) {
  const s = Math.floor(start * RATE)
  for (let i = 0; i < samples.length && s + i < N; i++) if (s + i >= 0) buffer[s + i] += samples[i] * gain
}
function addStereo(start, samples, gain, pan = 0) {
  add(L, start, samples, gain * Math.cos(((pan + 1) * Math.PI) / 4))
  add(R, start, samples, gain * Math.sin(((pan + 1) * Math.PI) / 4))
}

// A warm pad voice: a few soft harmonics, slightly detuned, slow attack and release.
function padVoice(freq, seconds, detune) {
  const len = Math.floor((seconds + 1.6) * RATE)
  const v = new Float32Array(len)
  const f = freq * 2 ** (detune / 1200)
  const amps = [1, 0.45, 0.22, 0.12, 0.06]
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const env = Math.min(1, t / 1.1) * (t > seconds ? Math.exp(-(t - seconds) / 0.55) : 1)
    let x = 0
    for (let k = 0; k < amps.length; k++) x += amps[k] * Math.sin(2 * Math.PI * f * (k + 1) * t + k)
    v[i] = x * env * (1 + 0.08 * Math.sin(2 * Math.PI * 0.2 * t))
  }
  return v
}

// A piano-like pluck: bright attack, fast-then-slow decay.
function pluck(freq, decay = 0.9) {
  const len = Math.floor(decay * 2.6 * RATE)
  const v = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const env = Math.min(1, t / 0.004) * (0.6 * Math.exp(-t / (decay * 0.18)) + 0.4 * Math.exp(-t / decay))
    v[i] =
      env *
      (Math.sin(2 * Math.PI * freq * t) +
        0.35 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t / 0.25) +
        0.12 * Math.sin(2 * Math.PI * freq * 3 * t) * Math.exp(-t / 0.12))
  }
  return v
}

function bell(freq) {
  const len = Math.floor(3.2 * RATE)
  const v = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const env = Math.min(1, t / 0.006) * Math.exp(-t / 1.1)
    v[i] = env * (Math.sin(2 * Math.PI * freq * t) + 0.3 * Math.sin(2 * Math.PI * freq * 2.76 * t) * Math.exp(-t / 0.4))
  }
  return v
}

function bassNote(freq, seconds) {
  const len = Math.floor((seconds + 0.3) * RATE)
  const v = new Float32Array(len)
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    const env = Math.min(1, t / 0.012) * (t > seconds ? Math.exp(-(t - seconds) / 0.08) : Math.exp(-t / 2.2))
    v[i] = env * (Math.sin(2 * Math.PI * freq * t) + 0.25 * Math.sin(2 * Math.PI * freq * 2 * t))
  }
  return v
}

function kick() {
  const len = Math.floor(0.45 * RATE)
  const v = new Float32Array(len)
  let phase = 0
  for (let i = 0; i < len; i++) {
    const t = i / RATE
    phase += (2 * Math.PI * (55 + 70 * Math.exp(-t / 0.035))) / RATE
    v[i] = Math.sin(phase) * Math.exp(-t / 0.16)
  }
  return v
}

let seed = 7
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1
function hat(open) {
  const len = Math.floor((open ? 0.22 : 0.07) * RATE)
  const v = new Float32Array(len)
  let prev = 0
  for (let i = 0; i < len; i++) {
    const n = noise()
    const high = n - prev // a simple high-pass: only the fizz of the noise
    prev = n
    v[i] = high * Math.exp(-(i / RATE) / (open ? 0.07 : 0.018))
  }
  return v
}

// Arrangement.
const kickSample = kick()
for (let b = 0; b < BARS; b++) {
  const start = b * BAR
  const chord = chordAt(b)
  chord.pad.forEach((note, i) => {
    addStereo(start, padVoice(hz(note), BAR, -6), 0.018, -0.5 + i * 0.05)
    addStereo(start, padVoice(hz(note), BAR, 6), 0.018, 0.5 - i * 0.05)
  })
  if (has.arp(b)) {
    // Up through the chord over two octaves, eighth notes, gently accented on beats.
    const tones = [...chord.pad.slice(0, 4), ...chord.pad.slice(0, 4).map((n) => n + 12)]
    const pattern = [0, 2, 4, 6, 7, 5, 3, 1]
    pattern.forEach((idx, step) => {
      const at = start + (step * BEAT) / 2
      const gain = (step % 2 === 0 ? 0.07 : 0.05) * Math.min(1, (b - 1) / 3)
      const note = pluck(hz(tones[idx]))
      addStereo(at, note, gain, step % 2 === 0 ? -0.25 : 0.25)
      // Ping-pong echo, three-sixteenths later.
      addStereo(at + BEAT * 0.75, note, gain * 0.32, step % 2 === 0 ? 0.7 : -0.7)
      addStereo(at + BEAT * 1.5, note, gain * 0.12, step % 2 === 0 ? -0.7 : 0.7)
    })
  }
  if (has.bass(b)) {
    addStereo(start, bassNote(hz(chord.root), BEAT * 1.8), 0.085, 0)
    addStereo(start + BEAT * 2.5, bassNote(hz(chord.root + 12), BEAT * 0.4), 0.06, 0)
    addStereo(start + BEAT * 3, bassNote(hz(chord.root + 7), BEAT * 0.9), 0.065, 0)
  }
  if (has.kick(b)) {
    addStereo(start, kickSample, 0.2, 0)
    addStereo(start + BEAT * 2, kickSample, 0.16, 0)
    if (b % 4 === 3) addStereo(start + BEAT * 3.5, kickSample, 0.16, 0)
  }
  if (has.hat(b)) {
    for (let step = 0; step < 8; step++) {
      const open = step === 7 && b % 2 === 1
      addStereo(start + (step * BEAT) / 2, hat(open), step % 2 ? 0.05 : 0.025, 0.35)
    }
  }
  if (has.bell(b) && b % 2 === 0) {
    // A slow four-note motif over every other bar.
    const motif = b % 8 < 4 ? [81, 78, 76, 78] : [81, 83, 81, 76]
    motif.forEach((note, i) => addStereo(start + i * BEAT * 1.5, bell(hz(note)), 0.045, i % 2 ? 0.3 : -0.3))
  }
}

// Master: fade in over 3 s and out over the last 6 s, gentle saturation, peak at -1 dBFS.
let peak = 0
for (let i = 0; i < N; i++) {
  const t = i / RATE
  const fade = Math.min(1, t / 3) * Math.min(1, (LENGTH - t) / 6)
  L[i] = Math.tanh(L[i] * fade * 1.4)
  R[i] = Math.tanh(R[i] * fade * 1.4)
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]))
}
const scale = (10 ** (-1 / 20)) / (peak || 1)
const data = Buffer.alloc(N * 4)
for (let i = 0; i < N; i++) {
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * scale)) * 32767), i * 4)
  data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * scale)) * 32767), i * 4 + 2)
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
header.writeUInt32LE(36, 36)
header.write('data', 36)
header.writeUInt32LE(data.length, 40)
writeFileSync(out, Buffer.concat([header, data]))
console.log(`wrote ${out}: ${LENGTH}s, ${BARS} bars at ${BPM} BPM`)
