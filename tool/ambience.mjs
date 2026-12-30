// Loop a cleared, steady sound effect with a crossfade. Set volume and speed
// keys in the project. Integrating playback rate preserves phase across keys.
import fs from 'node:fs'
import path from 'node:path'
import { run, SR, FPS, safe } from './lib.mjs'
import { project, refresh } from './production.mjs'
import { cameraPath } from '../engine/camera-path.js'

const p = project(process.argv[2]),
  tl = await refresh(p)
const cfg = p.review.ambience
if (!cfg) throw Error('Define review.json ambience first')
const input = path.resolve(p.dir, cfg.source)
if (!input.startsWith(p.dir + path.sep) || !fs.existsSync(input)) throw Error('Missing local ambience source')
const dst = path.join(p.dir, 'sfx', safe(cfg.name) + '.wav')
if (input === dst) throw Error('Choose a different output name')
const keys = cfg.keys.map(([fraction, gain, rate]) => {
  if (!(fraction >= 0 && fraction <= 1 && gain >= 0 && gain <= 2 && rate > 0 && rate <= 4))
    throw Error('Invalid ambience key')
  return [fraction, gain, rate]
})
if (keys[0]?.[0] !== 0 || keys.at(-1)?.[0] !== 1) throw Error('Include endpoints at 0 and 1')
if (tl.loop && keys[0].slice(1).some((v, i) => v !== keys.at(-1)[i + 1]))
  throw Error('Match gain and rate at loop endpoints')
const curve = cameraPath(keys)
const { out } = await run(['-v', 'error', '-i', input, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'])
const src = new Float32Array(out.buffer, out.byteOffset, out.length / 4)
const size = Math.round((tl.frames * SR) / FPS),
  buf = new Float32Array(size)
const blend = Math.min(Math.floor(src.length / 4), Math.round(SR * 0.3)),
  period = src.length - blend
if (blend < 2 || size < 2) throw Error('Empty sound or timeline')
// Close exactly on a source cycle by distributing residual phase.
let cycles = 0
for (let i = 0; i < size; i++) cycles += curve(i / size)[2] / period
const scale = tl.loop ? Math.max(1, Math.round(cycles)) / cycles : 1
if (Math.abs(scale - 1) > 0.05)
  console.warn('Loop closure scales playback rate by', scale.toFixed(3), 'Consider a shorter input.')
let phase = 0
for (let i = 0; i < size; i++) {
  const [, gain, rate] = curve(i / size)
  const k = Math.floor(phase % period),
    u = (Math.min(1, k / blend) * Math.PI) / 2
  buf[i] = gain * (src[k] * Math.sin(u) + (k < blend ? src[k + period] * Math.cos(u) : 0))
  phase += rate * scale
}
fs.mkdirSync(path.dirname(dst), { recursive: true })
if (fs.existsSync(dst)) fs.copyFileSync(dst, dst + '.' + Date.now() + '.bak', fs.constants.COPYFILE_EXCL)
await run(
  ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s24le', dst],
  { input: Buffer.from(buf.buffer) },
)
console.log(dst, size / SR, 'seconds. Cue this effect once at the start of the first line.')
