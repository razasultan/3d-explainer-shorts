import fs from 'node:fs'
import path from 'node:path'
import { captions, status } from './lib.mjs'
import { project, readTimeline, refresh, report } from './production.mjs'
import { boundaries } from '../engine/animation-timing.js'

const p = project(process.argv[2])
const old = fs.existsSync(path.join(p.build, 'timeline.json')) ? readTimeline(p) : null
if (old) report(p, 'before-retime-' + Date.now(), old)
const tl = await refresh(p)
captions(p.name)
const clips = status(p.name).lines
const result = {
  reference: old ? boundaries(old.segments) : null,
  current: boundaries(tl.segments),
  frames: tl.frames,
  lines: tl.segments.map((s, i) => ({
    id: s.id,
    source: s.exact ? 'aligned' : s.voiced ? 'estimated from audio' : 'provisional',
    start: s.f0,
    end: s.f1,
    record: !clips[i].clip || clips[i].clip.stale,
  })),
}
report(p, 'retime', result)
console.table(result.lines)
console.log('Recheck camera cues, effects, loop and captions before recording.')
