import { site } from '../site.config.js'

/**
 * Ambient sound — off by default, started only by the visitor's tap.
 *
 * If site.audio.src points to a licensed nadaswaram/veena recording it is
 * looped. Otherwise a small royalty-free score is synthesised live:
 *   • a tanpura drone (Pa – Sa – Sa – low Sa), Karplus–Strong plucked
 *   • unhurried veena phrases in raga Mohanam (S R2 G3 P D2), with
 *     gamaka slides between notes
 *   • a soft bell when the visitor rings the temple bells
 * Everything runs through a generated hall reverb.
 */

let ctx = null
let master = null
let bus = null // dry + reverb send
let running = false
let timers = []
let fileEl = null
let veenaBuf = null
let tanpuraBufs = null
let lastNote = 0
const activeNotes = new Set()

const SA = 138.59 // C#3 — a common shruti for male voices / nadaswaram

function makeContext() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0

  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = -18
  comp.ratio.value = 3
  master.connect(comp).connect(ctx.destination)

  bus = ctx.createGain()
  const dry = ctx.createGain()
  dry.gain.value = 0.72
  const wet = ctx.createGain()
  wet.gain.value = 0.5
  const verb = ctx.createConvolver()
  verb.buffer = impulse(3.4, 2.6)
  bus.connect(dry).connect(master)
  bus.connect(verb).connect(wet).connect(master)
  return ctx
}

/** Exponentially decaying stereo noise — a cheap, warm hall. */
function impulse(seconds, decay) {
  const sr = ctx.sampleRate
  const n = Math.floor(sr * seconds)
  const buf = ctx.createBuffer(2, n, sr)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    let lp = 0
    for (let i = 0; i < n; i++) {
      const t = i / n
      lp = lp * 0.6 + (Math.random() * 2 - 1) * 0.4 // darken the tail
      d[i] = lp * Math.pow(1 - t, decay) * (i < sr * 0.012 ? i / (sr * 0.012) : 1)
    }
  }
  return buf
}

/**
 * Karplus–Strong pluck rendered to a buffer.
 * decayPerPeriod ≈ 0.99 gives a long, tanpura-like sustain.
 */
function pluck(freq, seconds, { decayPerPeriod = 0.994, soften = 2, buzz = 0 } = {}) {
  const sr = ctx.sampleRate
  const n = Math.floor(sr * seconds)
  const buf = ctx.createBuffer(1, n, sr)
  const out = buf.getChannelData(0)
  const period = Math.max(2, Math.round(sr / freq))
  const ring = new Float32Array(period)
  for (let i = 0; i < period; i++) ring[i] = Math.random() * 2 - 1
  // pre-soften the excitation (finger/plectrum, not a hard pick)
  for (let s = 0; s < soften; s++) {
    for (let i = 0; i < period; i++) ring[i] = 0.5 * (ring[i] + ring[(i + 1) % period])
  }
  // Remove the string's initial DC offset so low notes don't drift off centre.
  const mean = ring.reduce((sum, x) => sum + x, 0) / period
  for (let i = 0; i < period; i++) ring[i] -= mean
  let idx = 0
  let peak = 0
  for (let i = 0; i < n; i++) {
    const a = ring[idx]
    const b = ring[(idx + 1) % period]
    // Only the damped string feeds back. Amplifying every pass with the
    // jawari effect would overflow the buffer and silence the whole mix.
    ring[idx] = decayPerPeriod * 0.5 * (a + b)
    out[i] = a + buzz * a * Math.abs(a)
    peak = Math.max(peak, Math.abs(out[i]))
    idx = (idx + 1) % period
  }
  const g = 0.9 / (peak || 1)
  const fadeIn = Math.floor(sr * 0.004)
  for (let i = 0; i < n; i++) out[i] *= g * (i < fadeIn ? i / fadeIn : 1)
  return buf
}

function play(buffer, { when = 0, gain = 0.3, rate = 1, glideFrom = null, glideTime = 0.12, pan = 0, dest = bus } = {}) {
  const src = ctx.createBufferSource()
  src.buffer = buffer
  const t = ctx.currentTime + when
  if (glideFrom) {
    src.playbackRate.setValueAtTime(glideFrom, t)
    src.playbackRate.exponentialRampToValueAtTime(rate, t + glideTime)
  } else {
    src.playbackRate.setValueAtTime(rate, t)
  }
  const g = ctx.createGain()
  g.gain.value = gain
  let node = src.connect(g)
  if (ctx.createStereoPanner) {
    const p = ctx.createStereoPanner()
    p.pan.value = pan
    node = node.connect(p)
  }
  node.connect(dest)
  activeNotes.add(src)
  src.onended = () => activeNotes.delete(src)
  src.start(t)
  return src
}

function buildScore() {
  if (!tanpuraBufs) {
    tanpuraBufs = {
      pa: pluck(SA * 0.75, 7.5, { decayPerPeriod: 0.9965, buzz: 0.35 }),
      sa: pluck(SA, 7.5, { decayPerPeriod: 0.9972, buzz: 0.35 }),
      sa2: pluck(SA * 1.0018, 7.5, { decayPerPeriod: 0.9972, buzz: 0.3 }),
      low: pluck(SA * 0.5, 8, { decayPerPeriod: 0.998, buzz: 0.4 }),
    }
  }
  // one veena string at Sa (an octave up); other notes are playback-rate shifts
  if (!veenaBuf) veenaBuf = pluck(SA * 2, 4.2, { decayPerPeriod: 0.9955, soften: 3 })
}

// Mohanam in semitones above Sa: S R2 G3 P D2 S' R2' G3'
const MOHANAM = [0, 2, 4, 7, 9, 12, 14, 16]

function tanpuraCycle() {
  if (!running) return
  const { pa, sa, sa2, low } = tanpuraBufs
  const g = 0.32
  play(pa, { when: 0.02, gain: g, pan: -0.25 })
  play(sa, { when: 1.05, gain: g * 0.95, pan: -0.05 })
  play(sa2, { when: 2.1, gain: g * 0.95, pan: 0.08 })
  play(low, { when: 3.15, gain: g * 1.25, pan: 0.25 })
  timers.push(setTimeout(tanpuraCycle, 4600))
}

function veenaPhrase() {
  if (!running) return
  const len = 3 + Math.floor(Math.random() * 5)
  let deg = lastNote
  let t = 0.05
  for (let i = 0; i < len; i++) {
    const step = Math.random() < 0.7 ? (Math.random() < 0.5 ? -1 : 1) : (Math.random() < 0.5 ? -2 : 2)
    const prev = deg
    deg = Math.max(0, Math.min(MOHANAM.length - 1, deg + step))
    const semis = MOHANAM[deg]
    const rate = Math.pow(2, semis / 12)
    // gamaka: slide into some notes from the neighbour below/above
    const slide = Math.random() < 0.45 && prev !== deg
    play(veenaBuf, {
      when: t,
      gain: 0.4 + Math.random() * 0.1,
      rate,
      glideFrom: slide ? Math.pow(2, MOHANAM[prev] / 12) : null,
      glideTime: 0.09 + Math.random() * 0.1,
      pan: (Math.random() - 0.5) * 0.4,
    })
    t += 0.38 + Math.random() * 0.55 + (i === len - 1 ? 0.6 : 0)
  }
  lastNote = deg === MOHANAM.length - 1 ? 4 : deg
  // breathe between phrases
  timers.push(setTimeout(veenaPhrase, (t + 3.5 + Math.random() * 5) * 1000))
}

function onVisibility() {
  if (!ctx) return
  if (document.hidden) ctx.suspend()
  else if (running) ctx.resume()
}

export async function startSound() {
  if (running) return true
  if (!ctx && !makeContext()) return false
  await ctx.resume()
  if (running || ctx.state !== 'running') return running
  running = true
  const vol = site.audio.volume ?? 0.55
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
  master.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.25)

  if (site.audio.src) {
    if (!fileEl) {
      fileEl = new Audio(site.audio.src)
      fileEl.loop = true
      fileEl.crossOrigin = 'anonymous'
      ctx.createMediaElementSource(fileEl).connect(bus)
    }
    try {
      await fileEl.play()
      document.addEventListener('visibilitychange', onVisibility)
      return true
    } catch {
      // Use the built-in instruments if the optional recording cannot play.
    }
  }
  buildScore()
  tanpuraCycle()
  veenaPhrase()
  document.addEventListener('visibilitychange', onVisibility)
  return true
}

export function stopSound() {
  if (!running) return
  running = false
  timers.forEach(clearTimeout)
  timers = []
  const t = ctx.currentTime
  master.gain.cancelScheduledValues(t)
  master.gain.setValueAtTime(master.gain.value, t)
  const fadeEnd = t + 0.15
  master.gain.linearRampToValueAtTime(0, fadeEnd)
  // Cancel future plucks too, so switching back on cannot stack two scores.
  for (const note of activeNotes) note.stop(fadeEnd)
  activeNotes.clear()
  setTimeout(() => {
    if (!running) {
      fileEl?.pause()
      ctx?.suspend()
    }
  }, 200)
  document.removeEventListener('visibilitychange', onVisibility)
}

/** A small temple bell — inharmonic partials, long ring. */
export function ringBell(strength = 1) {
  if (!running || !ctx) return
  const now = ctx.currentTime
  if (now - (ringBell.last || 0) < 0.12) return
  ringBell.last = now
  const f0 = 980 + Math.random() * 360
  const partials = [1, 2.71, 5.1, 8.37]
  const out = ctx.createGain()
  out.gain.value = 0.07 * Math.min(1, strength)
  out.connect(bus)
  partials.forEach((r, i) => {
    const o = ctx.createOscillator()
    o.type = 'sine'
    o.frequency.value = f0 * r * (1 + (Math.random() - 0.5) * 0.004)
    const g = ctx.createGain()
    const dur = 2.6 / (1 + i * 0.8)
    g.gain.setValueAtTime(0.0001, now)
    g.gain.exponentialRampToValueAtTime(1 / (1 + i), now + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    o.connect(g).connect(out)
    o.start(now)
    o.stop(now + dur + 0.05)
  })
}

export const isSoundRunning = () => running
