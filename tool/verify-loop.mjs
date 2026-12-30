import { project, exportFile, readTimeline, report } from './production.mjs'
import { picture, loop } from './video-review.mjs'
const [name, kind = 'preview'] = process.argv.slice(2)
const p = project(name),
  tl = readTimeline(p),
  file = exportFile(p, kind)
const result = await picture(p, file, tl)
const audio = await loop(p, file, tl, kind)
report(p, kind + '-loop', { ...result, audio })
console.log(result.joins[0], audio, 'Review build/' + kind + '-repeat.mp4 with sound.')
if (result.frames !== tl.frames || result.joins[0].review) process.exitCode = 1
