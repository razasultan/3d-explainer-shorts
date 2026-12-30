import fs from 'node:fs'
import path from 'node:path'
import { pdir, FPS, timing, status, stamp } from './lib.mjs'

export function project(name) {
  const dir = pdir(name),
    build = path.join(dir, 'build')
  const config = path.join(dir, 'review.json')
  const review = fs.existsSync(config) ? JSON.parse(fs.readFileSync(config)) : {}
  return { name, dir, build, review }
}
export function readTimeline(p) {
  return JSON.parse(fs.readFileSync(path.join(p.build, 'timeline.json')))
}
export function exportFile(p, kind) {
  if (!['preview', 'final'].includes(kind)) throw Error('Choose preview or final')
  const file = status(p.name)[kind]?.file
  if (!file) throw Error('Build the ' + kind + ' first')
  return path.join(p.build, file)
}
export function report(p, name, value) {
  fs.mkdirSync(p.build, { recursive: true })
  fs.writeFileSync(path.join(p.build, name + '.json'), JSON.stringify(value, null, 2) + '\n')
}
import { frameCount } from './lib.mjs'
export { frameCount }
export function localFrame(s, point) {
  let seconds = point
  if (typeof point === 'string') {
    const word = s.words.find((x) => clean(x.w) === clean(point))
    if (!word) throw Error(s.id + ': missing spoken cue ' + point)
    seconds = word.a
  }
  if (!Number.isFinite(seconds) || seconds < 0 || seconds >= frameCount(s) / FPS)
    throw Error(s.id + ': invalid local time ' + point)
  return Math.min(frameCount(s) - 1, Math.round(seconds * FPS))
}
const clean = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}'-]/gu, '')
export function plan(s, review = {}, step = 0.75) {
  if (!(step > 0 && Number.isFinite(step))) throw Error('Invalid sample interval')
  const n = frameCount(s),
    set = new Set([0, Math.floor(n / 2), n - 1])
  for (let f = 0; f < n; f += Math.max(1, Math.floor(step * FPS))) set.add(f)
  for (const point of review.events?.[s.id] || []) {
    const f = localFrame(s, point)
    for (let i = Math.max(0, f - 5); i <= Math.min(n - 1, f + 5); i++) set.add(i)
  }
  return [...set].sort((a, b) => a - b)
}
export function select(tl, ids) {
  if (!ids.length) return tl.segments
  const lines = tl.segments.filter((s) => ids.includes(s.id))
  if (lines.length !== new Set(ids).size) throw Error('Unknown scene id')
  return lines
}
export function validateReview(tl, review) {
  const valid = new Set(tl.segments.map((s) => s.id))
  const ids = [...(review.full ?? [])]
  for (const section of ['stills', 'events', 'cuts']) ids.push(...Object.keys(review[section] ?? {}))
  for (const id of ids) if (!valid.has(id)) throw Error('Unknown review scene: ' + id)
  if (review.full && new Set(review.full).size !== Math.min(tl.segments.length, 2))
    throw Error('Choose two distinct full stills, or one for a single scene')
}

export async function refresh(p) {
  const tl = await timing(p.name)
  validateReview(tl, p.review)
  if (tl.segments.some((s) => frameCount(s) < 1)) throw Error('Every scene needs at least one frame')
  return tl
}
export function assertCurrent(p, tl, s) {
  if (stamp(p.dir, readTimeline(p), s.id) !== stamp(p.dir, tl, s.id))
    throw Error('Timing changed during capture')
}
