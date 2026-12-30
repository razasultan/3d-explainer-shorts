// Sample-free, deterministic Foley. No file, network, browser or codec dependency.
export const RATE = 44100
const tau = 2 * Math.PI
const { sin, exp } = Math
function random(seed) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 2147483648 - 1
  }
}
// A band of acoustic energy with constant peak gain (biquad bandpass).
function band(hz, q = 0.8) {
  const w = (tau * Math.min(hz, 18000)) / RATE,
    a = sin(w) / (2 * q)
  const b = a / (1 + a),
    c = (2 * Math.cos(w)) / (1 + a),
    d = (1 - a) / (1 + a)
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0
  return (x) => {
    const y = b * (x - x2) + c * y1 - d * y2
    x2 = x1
    x1 = x
    y2 = y1
    y1 = y
    return y
  }
}
function number(x, min, max, field) {
  if (!Number.isFinite(x) || x < min || x > max)
    throw Error(field + ' must be between ' + min + ' and ' + max)
  return x
}
const ramp = (x) => Math.min(1, Math.max(0, x))
const ease = (x) => ramp(x) ** 2 * (3 - 2 * ramp(x))
const decay = (t, k) => exp(-t * k)
const profile = (duration, description, model, params = []) => ({ duration, description, model, params })

// Material modes are deliberately inharmonic. Attacks are a short contact
// transient followed by several differently damped structural vibrations.
const strike = (seconds, name, base, life, modes, contacts = [[0, 1, 1]]) =>
  profile(seconds, name, 'strike', [base, life, modes, contacts])
const metal = [1, 1.56, 2.77, 4.32, 6.42, 9.3]
const wood = [1, 1.92, 3.83, 6.14, 8.52]
const bed = (seconds, name, mode) => profile(seconds, name, 'bed', [mode])
const scatter = (seconds, name, density, base, life) =>
  profile(seconds, name, 'scatter', [density, base, life])
export const presets = Object.freeze({
  click: strike(0.115, 'Small mechanical contact', 1350, 0.014, wood, [
    [0, 1, 1],
    [0.023, 0.52, 0.71],
  ]),
  switch: strike(0.22, 'Toggle and housing rebound', 650, 0.022, wood, [
    [0, 0.7, 1.6],
    [0.067, 1, 0.85],
    [0.081, 0.32, 1.18],
  ]),
  latch: strike(0.42, 'Spring latch seating', 406, 0.059, metal, [
    [0, 0.64, 1.4],
    [0.056, 0.3, 2],
    [0.107, 1, 0.72],
  ]),
  lock: strike(0.66, 'Heavy locking pin with secondary catch', 248, 0.105, metal, [
    [0, 0.74, 1.7],
    [0.092, 1, 0.61],
    [0.143, 0.45, 1.23],
  ]),
  clang: strike(1.12, 'Resonant steel strike', 357, 0.295, metal),
  impact: strike(0.76, 'Heavy collision and loose hardware', 99, 0.124, metal, [
    [0, 1, 1],
    [0.014, 0.53, 3.23],
    [0.087, 0.16, 5.6],
  ]),
  thud: strike(0.43, 'Damped low impact', 73, 0.069, [1, 1.4, 2.34, 4.5]),
  knock: strike(0.33, 'Hollow wooden knock', 287, 0.056, wood),
  glass: strike(1.2, 'Thin glass contact', 1197, 0.32, [1, 2.35, 3.82, 5.02, 6.8]),
  step: strike(0.34, 'Heel and sole on a hard floor', 124, 0.043, wood, [
    [0, 0.92, 1],
    [0.088, 0.54, 1.74],
  ]),
  whoosh: profile(0.76, 'Air displaced by a passing object', 'air', ['pass']),
  whip: profile(0.31, 'Fast sweep with a sharp tip', 'air', ['whip']),
  hiss: profile(1.32, 'Compressed air venting', 'air', ['vent']),
  hydraulic: profile(1.7, 'Pressurized piston travel and stop', 'air', ['piston']),
  brake: profile(1.8, 'Steel friction building under load', 'air', ['brake']),
  scrape: profile(0.91, 'Rough surface sliding', 'air', ['scrape']),
  motor: bed(3.2, 'Electric drive and fan noise', 'motor'),
  turbine: bed(4.2, 'Rotating blades and intake roar', 'turbine'),
  engine: bed(4.2, 'Low combustion pulses', 'engine'),
  rail: bed(5, 'Rolling steel with paired wheel joints', 'rail'),
  wind: bed(5, 'Gusts of moving air', 'wind'),
  underwater: bed(5, 'Muffled turbulence and pressure', 'water'),
  surf: bed(6, 'Wave surge and receding foam', 'surf'),
  rumble: bed(4, 'Low structural vibration', 'rumble'),
  rain: scatter(4, 'Rain patter over a diffuse wash', 370, 2700, 0.009),
  bubbles: scatter(2, 'Irregular rising bubbles', 24, 540, 0.039),
  splash: scatter(1.4, 'Water impact with trailing drops', 203, 1080, 0.025),
  gravel: scatter(1.25, 'Small stones scattering', 105, 605, 0.016),
  crackle: scatter(3, 'Dry, uneven crackling', 58, 2020, 0.007),
})
export const hasPreset = (name) => Object.hasOwn(presets, name)
const controls = ['preset', 'duration', 'seed', 'pitch', 'rate', 'brightness', 'keys', 'loop']
function checkKeys(object, allowed) {
  if (!object || typeof object !== 'object' || Array.isArray(object))
    throw Error('Expected a sound recipe object')
  for (const field of Object.keys(object))
    if (!allowed.includes(field)) throw Error('Unknown effect field ' + field)
}
function automation(keys) {
  if (!Array.isArray(keys) || keys.length < 2 || keys[0]?.[0] !== 0 || keys.at(-1)?.[0] !== 1)
    throw Error('Keys must span 0 to 1')
  let last = -1
  for (const k of keys) {
    if (!Array.isArray(k) || k.length !== 3 || k[0] <= last)
      throw Error('Use increasing [fraction,gain,rate] keys')
    last = number(k[0], 0, 1, 'fraction')
    number(k[1], 0, 3, 'gain')
    number(k[2], 0.05, 3, 'rate')
  }
  let j = 0
  return (u) => {
    while (j < keys.length - 2 && u > keys[j + 1][0]) j++
    const a = keys[j],
      b = keys[j + 1],
      v = ease((u - a[0]) / (b[0] - a[0]))
    return [a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v]
  }
}
function strikeSound(buf, c, [base, life, modes, contacts]) {
  const { rng, pitch, rate, brightness } = c
  const hit = band(3400 * brightness, 0.68)
  for (const [delay, level, ratio] of contacts) {
    const start = Math.round((delay * RATE) / rate),
      freq = base * pitch * ratio
    for (let j = 0; j < modes.length; j++) {
      const f = freq * modes[j] * (1 + 0.003 * rng())
      if (f > 16900) continue
      const phase = rng() * 1.7
      const seconds = life / (1 + j * 0.29)
      const amp = level / (1 + (j * 0.58) / brightness)
      const end = Math.min(buf.length, start + Math.ceil(seconds * RATE * 9))
      for (let i = start; i < end; i++) {
        const t = (i - start) / RATE
        buf[i] += amp * decay(t, 1 / seconds) * sin(tau * f * t + phase)
      }
    }
    for (let i = start; i < Math.min(buf.length, start + RATE * 0.22); i++) {
      const t = (i - start) / RATE
      buf[i] +=
        level *
        (hit(rng()) * 1.35 * decay(t, 116) +
          0.52 * sin(tau * (freq * 0.54 * t + 0.9 * (1 - decay(t, 130)))) * decay(t, 47))
    }
  }
}
function scatterSound(buf, c, [density, base, life]) {
  const { rng, pitch, rate, brightness, preset } = c
  const water = preset === 'splash' || preset === 'bubbles'
  const wash = band((water ? 620 : 3900) * brightness)
  for (let i = 0; i < buf.length; i++) {
    const t = i / RATE,
      env = preset === 'splash' ? decay(t, 4.8) : 1
    if (preset === 'rain' || preset === 'splash') buf[i] += wash(rng()) * 0.16 * env
    if ((rng() + 1) * 0.5 > ((density * rate) / RATE) * (0.18 + 0.82 * env)) continue
    const f = Math.min(12500, base * pitch * 2 ** (rng() * 1.37)),
      len = life * (1 + 0.64 * rng())
    const level = (0.06 + 0.94 * ((rng() + 1) * 0.5) ** 3) * Math.sqrt(env)
    for (let j = 0; j < 7 * len * RATE && i + j < buf.length; j++) {
      const s = j / RATE,
        phase = tau * f * s
      const x = water ? sin(phase * (1 + (0.14 * s) / len)) : sin(phase) + 0.74 * rng()
      buf[i + j] += level * x * decay(s, 1 / len) * ramp(s * 3000)
    }
  }
}
function texture(buf, c, mode) {
  const { rng, pitch, brightness, rate } = c
  const ctrl = automation(
    c.keys ?? [
      [0, 1, 1],
      [1, 1, 1],
    ],
  )
  const bass = band(88 * pitch, 0.84),
    body = band(429 * pitch, 1.3),
    edge = band(2800 * brightness, 0.9)
  const whine = band(1550 * pitch, 6),
    low = band(170 * pitch, 2.2)
  let phase = 0,
    drift = 0,
    joint = 0
  for (let i = 0; i < buf.length; i++) {
    const t = i / RATE,
      u = i / (buf.length - 1)
    const [gain, r] = ctrl(u)
    const x = rng(),
      b = bass(x) * 9,
      m = body(x) * 5,
      h = edge(x) * 2
    drift += 0.00036 * (rng() - drift)
    phase += (r * rate * (1 + drift * 0.8)) / RATE
    const pulse = phase * pitch * tau
    const gust = 0.62 + 0.18 * sin(phase * 2.7) + 0.13 * sin(phase * 5.79) + drift * 4
    let y
    switch (mode) {
      case 'rail': {
        const distance = (phase * 2.27) % 1
        const kick = decay(distance, 37) + 0.76 * decay((distance + 0.79) % 1, 51)
        joint += 0.008 * (kick - joint)
        y = 0.64 * b + 0.31 * m + 0.088 * h + joint * (1.9 * m + 1.6 * b + 0.65 * h + 0.53 * sin(pulse * 116))
        break
      }
      case 'engine': {
        const stroke = (phase * 17.6) % 1
        y =
          0.38 * b +
          0.11 * m +
          (0.24 + decay(stroke, 6)) *
            (0.4 * b + 0.37 * m + 0.29 * sin(pulse * 70.4) + 0.11 * sin(pulse * 123.2))
        break
      }
      case 'motor':
        y =
          0.18 * b +
          0.25 * m +
          0.09 * h +
          0.14 * sin(112 * pulse) +
          0.08 * sin(337 * pulse) +
          0.047 * sin(907 * pulse + sin(11 * pulse))
        break
      case 'turbine':
        y =
          0.56 * b + 0.25 * m + 0.26 * h + 0.32 * whine(x) + 0.078 * sin(1190 * pulse + 0.7 * sin(36 * pulse))
        break
      case 'wind':
        y = gust * (0.76 * b + 0.42 * m + 0.07 * h) + low(x) * 2
        break
      case 'surf': {
        const swell = 0.5 - 0.5 * Math.cos((tau * phase) / 5.56)
        y = (0.2 + 0.8 * swell) * (0.6 * b + 0.44 * m) + 0.26 * h * swell ** 3
        break
      }
      case 'water':
        y = 0.7 * b * gust + 3.1 * low(x) + 0.028 * m
        break
      case 'rumble':
        y = b * gust + 2.6 * low(x) + 0.09 * m
        break
      case 'pass':
      case 'whip': {
        const width = mode === 'whip' ? 11 : 6,
          k = (u - 0.56) * width
        y = (b * 0.54 + m * 0.89 + h * (0.12 + 0.53 * decay(Math.abs(k), 2))) / (1 + k * k)
        if (mode === 'whip') y += h * decay(Math.abs(u - 0.63), 110)
        break
      }
      case 'vent':
        y = (m * 0.35 + h * 0.97 + whine(x) * 0.63) * ease(t * 100) * decay(u, 3.6)
        break
      case 'piston':
        y =
          (m * 0.43 + 0.27 * h + 0.062 * sin(466 * pulse)) * ease(12 * u) * ease(12 * (0.93 - u)) +
          decay(Math.abs(u - 0.935), 135) * (b + m)
        break
      case 'scrape':
        y =
          (m * 0.6 + h * 0.3 + whine(x)) *
          (0.61 + 0.28 * sin(pulse * 23) + drift * 6) *
          ease(u * 17) *
          ease((1 - u) * 7)
        break
      case 'brake': {
        const friction = ease(4 * u) * ease(7 * (1 - u))
        y =
          friction *
          (0.3 * m +
            0.19 * h +
            0.52 * whine(x) +
            (0.076 + drift) * sin(pulse * 1294 + 3 * sin(pulse * 7)) +
            0.04 * sin(pulse * 2039))
        break
      }
    }
    buf[i] = y * gain
  }
}
function normalize(buf) {
  let peak = 0
  for (const v of buf) peak = Math.max(peak, Math.abs(v))
  if (!Number.isFinite(peak) || peak < 1e-8)
    throw Error('Effect is silent or invalid. Check duration, keys and gains.')
  for (let i = 0; i < buf.length; i++) buf[i] = (0.82 * buf[i]) / peak
  return buf
}
function frames(v) {
  return Math.round(RATE * number(v, 0.04, 600, 'duration'))
}
function renderLayer(recipe, seconds) {
  const { preset, seed = 1, pitch = 1, brightness = 1, rate = 1, loop = false } = recipe
  if (!hasPreset(preset)) throw Error('Unknown sound preset ' + preset)
  const { model, params, duration } = presets[preset]
  if (typeof loop !== 'boolean') throw Error('loop must be boolean')
  if (recipe.keys !== undefined && !['air', 'bed'].includes(model))
    throw Error('Rate keys require a continuous or air preset')
  if (!Number.isInteger(seed)) throw Error('Use an integer seed')
  const c = {
    preset,
    rng: random(seed),
    pitch: number(pitch, 0.25, 3, 'pitch'),
    brightness: number(brightness, 0.25, 3, 'brightness'),
    rate: number(rate, 0.1, 3, 'rate'),
    keys: recipe.keys,
  }
  if (loop && c.keys && Array.isArray(c.keys)) {
    const a = c.keys[0],
      b = c.keys.at(-1)
    if (a?.[1] !== b?.[1] || a?.[2] !== b?.[2]) throw Error('Match first and last gain and rate on a loop')
  }
  if (model === 'strike' && loop) throw Error('Use a continuous texture for loops')
  const n = frames(seconds ?? duration)
  const fade = loop ? Math.min(Math.floor(n / 4), Math.round(0.13 * RATE)) : 0
  const buf = new Float32Array(n + fade)
  if (model === 'strike') strikeSound(buf, c, params)
  else if (model === 'scatter') scatterSound(buf, c, params)
  else texture(buf, c, params[0])
  if (loop) {
    // Fold preroll onto the tail. The next sample after the tail is the first
    // retained preroll sample, preserving both signal and ambient noise.
    for (let i = 0; i < fade; i++) {
      const a = ((i / (fade - 1)) * Math.PI) / 2
      buf[n + i] = buf[n + i] * Math.cos(a) + buf[i] * Math.sin(a)
    }
    return normalize(buf.subarray(fade))
  }
  for (let i = 0; i < n; i++)
    buf[i] *=
      ease(i / (model === 'strike' ? 24 : Math.min(n / 6, 480))) * ease((n - 1 - i) / Math.min(n / 5, 1800))
  return normalize(buf)
}
export function synthesize(recipe, { timelineSeconds } = {}) {
  if (typeof recipe === 'string') recipe = { preset: recipe }
  const length = (v) => (v === 'timeline' ? number(timelineSeconds, 0.04, 600, 'timeline duration') : v)
  if (!recipe?.layers) {
    checkKeys(recipe, controls)
    return renderLayer(recipe, length(recipe.duration))
  }
  checkKeys(recipe, ['layers', 'duration', 'loop'])
  if (!Array.isArray(recipe.layers) || !recipe.layers.length || recipe.layers.length > 16)
    throw Error('Use 1 to 16 layers')
  if (recipe.loop !== undefined && typeof recipe.loop !== 'boolean') throw Error('loop must be boolean')
  const buf = new Float32Array(frames(length(recipe.duration)))
  for (const layer of recipe.layers) {
    checkKeys(layer, [...controls, 'at', 'gain'])
    const { at = 0, gain = 1, ...spec } = layer
    const offset = Math.round(RATE * number(at, 0, buf.length / RATE, 'at'))
    if (offset >= buf.length) throw Error('Layer begins after output')
    const loop = recipe.loop ?? false
    if (spec.loop != null && spec.loop !== loop) throw Error('Set loop on the whole recipe')
    if (loop && (offset || spec.duration != null)) throw Error('Loop layers must span the whole output')
    const available = (buf.length - offset) / RATE
    if (spec.duration !== undefined) frames(length(spec.duration))
    const seconds = loop
      ? available
      : Math.min(available, length(spec.duration) ?? presets[spec.preset]?.duration ?? available)
    const part = renderLayer({ ...spec, loop }, seconds)
    number(gain, 0, 4, 'gain')
    for (let i = 0; i < part.length; i++) buf[offset + i] += part[i] * gain
  }
  return normalize(buf)
}
export function wav(samples) {
  const bytes = Buffer.alloc(44 + 2 * samples.length)
  bytes.write('RIFF')
  bytes.writeUInt32LE(bytes.length - 8, 4)
  bytes.write('WAVEfmt ', 8)
  bytes.writeUInt32LE(16, 16)
  bytes.writeUInt16LE(1, 20)
  bytes.writeUInt16LE(1, 22)
  bytes.writeUInt32LE(RATE, 24)
  bytes.writeUInt32LE(RATE * 2, 28)
  bytes.writeUInt16LE(2, 32)
  bytes.writeUInt16LE(16, 34)
  bytes.write('data', 36)
  bytes.writeUInt32LE(bytes.length - 44, 40)
  samples.forEach((v, i) => bytes.writeInt16LE(Math.round(32767 * Math.max(-1, Math.min(1, v))), 44 + 2 * i))
  return bytes
}
