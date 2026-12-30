import path from 'node:path'
import fs from 'node:fs'
import { captions, channel, run, ROOT, FPS } from './lib.mjs'
import { project, report, refresh } from './production.mjs'

const p = project(process.argv[2]),
  tl = await refresh(p)
captions(p.name)
const margin = Number(process.argv[3] ?? 20)
if (!(margin >= 0 && margin < 270)) throw Error('Margin must be in 540px reference pixels')
const y = Math.floor((channel().captionTop || 1440) / 4) * 2
const top = Math.max(0, Math.min(800, y - 18)),
  height = 160
const fonts = path.relative(p.build, path.join(ROOT, 'assets/fonts')).split(path.sep).join('/')
const ass = fs.readFileSync(path.join(p.build, 'labels.ass'), 'utf8')
const lines = ass.split(/\r?\n/).filter((l) => !l.startsWith('Dialogue:') || l.startsWith('Dialogue: 5,'))
fs.writeFileSync(path.join(p.build, 'captions-only.ass'), lines.join('\n'))
const size = 540 * height
const result = { frames: tl.frames, minimum: 270, margin, blank: 0, violations: [], missing: [] }
const seen = new Set()
for (let start = 0; start < tl.frames; start += 300) {
  const count = Math.min(300, tl.frames - start)
  const filter =
    'setpts=PTS+' +
    start +
    ',ass=captions-only.ass:fontsdir=' +
    fonts +
    ',crop=540:' +
    height +
    ':0:' +
    top +
    ',format=gray'
  const { out } = await run(
    [
      '-v',
      'error',
      '-f',
      'lavfi',
      '-i',
      'color=black:s=540x960:r=' + FPS,
      '-vf',
      filter,
      '-vsync',
      '0',
      '-frames:v',
      String(count),
      '-f',
      'rawvideo',
      '-',
    ],
    { cwd: p.build },
  )
  if (out.length !== count * size) throw Error('Unexpected caption raster length')
  for (let n = 0; n < count; n++) {
    let left = 270,
      edge = false
    for (let i = 0; i < size; i++)
      if (out[n * size + i] > 80) {
        left = Math.min(left, i % 540, 539 - (i % 540))
        if (i < 540 || i >= size - 540) edge = true
      }
    const f = start + n
    if (left === 270) {
      result.blank++
      continue
    }
    seen.add(f)
    result.minimum = Math.min(result.minimum, left)
    if (left < margin || edge) result.violations.push(f)
  }
}
for (const s of tl.segments)
  for (const [i, w] of s.caption.entries()) {
    const a = s.f0 + Math.round(w.a * FPS),
      b = Math.min(s.f1, s.f0 + Math.round((s.caption[i + 1]?.a ?? s.dur) * FPS))
    let found = false
    for (let f = a; f < b; f++)
      if (seen.has(f)) {
        found = true
        break
      }
    if (!found) result.missing.push({ id: s.id, word: w.w, frame: a })
  }
report(p, 'caption-check', result)
console.log(
  'Caption margins at 540x960',
  result.minimum,
  'px. Violations:',
  result.violations.length,
  'Missing word intervals:',
  result.missing.length,
)
if (result.violations.length || result.missing.length) process.exitCode = 1
