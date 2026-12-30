import { run, FPS, status } from './lib.mjs'
import { project, readTimeline, exportFile, report } from './production.mjs'
import { picture, loop, sheets } from './video-review.mjs'

const [name, kind = 'preview'] = process.argv.slice(2)
const p = project(name),
  tl = readTimeline(p),
  file = exportFile(p, kind)
const final = kind === 'final',
  resolution = final ? '1080x1920' : '540x960'
let logs = ''
await run(
  [
    '-hide_banner',
    '-nostats',
    '-i',
    file,
    '-vf',
    'blackdetect=d=0.025:pix_th=0.06,freezedetect=n=-53dB:d=0.25',
    '-af',
    'silencedetect=n=-50dB:d=1,ebur128=peak=true:framelog=verbose',
    '-f',
    'null',
    '-',
  ],
  {
    onLine: (s) => {
      logs += s
    },
  },
)
const video = logs.split('\n').find((l) => l.includes('Video:')) || ''
const audio = logs.split('\n').find((l) => l.includes('Audio:')) || ''
const quality = await picture(p, file, tl)
const findings = logs.split(/[\r\n]/).filter((l) => /black_start|freeze_start|silence_start/.test(l))
const issues = [],
  warnings = []
const add = (test, message) => {
  if (test) issues.push(message)
}
add(quality.frames !== tl.frames, 'Frame count differs from the timeline')
add(
  !video.includes(resolution) || parseFloat(video.match(/([\d.]+) fps/)?.[1]) !== FPS,
  'Check dimensions or frame rate',
)
add(!audio, 'No audio stream')
const loudness = Number(logs.match(/I:\s+(-?[\d.]+) LUFS/)?.[1])
const peak = Number(logs.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1])
const lines = status(name).lines
const voiced = lines.some((l) => l.voice)
if (final || voiced) {
  add(!Number.isFinite(peak) || peak > -1, 'Check true peak')
  add(!Number.isFinite(loudness) || Math.abs(loudness + 14) > 2, 'Check loudness')
  if (lines.some((l) => !l.voice)) (final ? issues : warnings).push('Missing voice files')
}
for (const f of findings) {
  if (!final && !voiced && f.includes('silence_start')) warnings.push(f)
  else issues.push(f)
}
for (const j of quality.joins) {
  if (j.review && (j.frame !== 0 || tl.loop)) warnings.push('Inspect transition at ' + j.frame)
}
// captions are left out of this measure, they move all the time
if (quality.still > 5) warnings.push('Almost nothing moves in ' + quality.still + '% of the pictures')
const frames = await sheets(p, file, tl, kind)
const seam = tl.loop && audio ? await loop(p, file, tl, kind) : null
const summary = { video, audio, loudness, peak, ...quality, seam, framesDirectory: frames, issues, warnings }
report(p, kind + '-qa', summary)
console.log({ file, frames: quality.frames, stillPercent: quality.still, loudness, peak, issues, warnings, framesDirectory: frames })
if (issues.length) process.exitCode = 1
