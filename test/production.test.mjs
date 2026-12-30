import test from 'node:test'
import assert from 'node:assert/strict'
import { cameraPath } from '../engine/camera-path.js'
import { follow, impulse } from '../engine/subject-tracking.js'
import { timeMap, retimeKeys, boundaries } from '../engine/animation-timing.js'
import { frameCount, plan, select, localFrame } from '../tool/production.mjs'
import { differences } from '../tool/video-review.mjs'
import { stamp, ROOT } from '../tool/lib.mjs'

test('curves do not overshoot and are independent of sampling order', () => {
  const pose = cameraPath([
    [0, 1],
    [1, 8],
    [1.1, 2],
    [4, 2],
  ])
  const mid = pose(0.55)
  for (let i = 0; i < 400; i++) {
    const v = pose(i / 100)[1]
    assert.ok(v >= 1 && v <= 8)
    if (i > 110) assert.equal(v, 2)
  }
  assert.deepEqual(pose(0.55), mid)
  assert.equal(pose(9)[1], 2)
  assert.throws(() =>
    cameraPath([
      [0, 0],
      [0, 2],
    ]),
  )
})
test('loop wraps with matched velocity, including negative shutter times', () => {
  const at = cameraPath(
    [
      [0, 0],
      [1, 1],
      [2, -1],
    ],
    3,
  )
  assert.deepEqual(at(0), at(3))
  assert.deepEqual(at(-0.25), at(2.75))
  const e = 0.0001
  assert.ok(Math.abs((at(e)[1] + at(-e)[1]) / e) < 0.001)
})
test('moving frame preserves aim and the impact starts at contact', () => {
  const { p, l } = follow({ p: { x: 1, y: 0, z: 0 }, l: { x: 2, y: 0, z: 2 } }, { x: 8, y: 4, z: 6 }, 0.5)
  assert.deepEqual([p.x, l.x, l.z - p.z], [5, 6, 2])
  assert.equal(impulse(0.9, 1), 0)
  assert.ok(impulse(1.02, 1) > 0)
})
const lines = [
  { id: 'door', f0: 0, f1: 221 },
  { id: 'hinge', f0: 221, f1: 416 },
]
test('reference keys land exactly on the new boundaries', () => {
  const remap = retimeKeys([0, 216, 423], lines)
  assert.equal(remap(216 / 30), 221 / 30)
  assert.equal(remap(423 / 30), 416 / 30)
  assert.throws(() => timeMap([0, 2, 2], [0, 2, 3]))
  assert.throws(() => boundaries([...lines, { f0: 417, f1: 480 }]))
})
test('train s5 uses the difference of rounded endpoints', () => {
  const s = { f0: 878, f1: 1052, dur: 5.7, pad: 0.12 }
  assert.equal(Math.round((s.dur + s.pad) * 30), 175)
  assert.equal(frameCount(s), 174)
})
test('inspection covers endpoints and all neighboring event frames', () => {
  const s = { ...lines[1], words: [{ w: 'Click!', a: 1 }] }
  const frames = plan(s, { events: { hinge: ['click'] } })
  assert.equal(frames[0], 0)
  assert.equal(frames.at(-1), 194)
  for (let i = 25; i <= 35; i++) assert.ok(frames.includes(i))
  assert.ok(frames.slice(1).every((f, i) => f - frames[i] <= 22))
  assert.throws(() => localFrame(s, 7))
  assert.throws(() => select({ segments: lines }, ['bad']))
})
test('same-length changes in a neighboring line invalidate a shared path', () => {
  const tl = { segments: structuredClone(lines) }
  const a = stamp(ROOT, tl, 'door')
  tl.segments[1].words = [{ w: 'click', a: 0.25 }]
  assert.notEqual(stamp(ROOT, tl, 'door'), a)
})
test('frame differences include last to first', () => {
  assert.deepEqual(differences([1, 1, 1, 1, 11, 11], 2), [10, 0, 10])
  assert.throws(() => differences([1, 2, 3], 2))
})

test('review cues cannot silently target an absent scene', async () => {
  const { validateReview } = await import('../tool/production.mjs')
  assert.throws(() => validateReview({ segments: lines }, { events: { wrong: ['click'] } }))
  assert.throws(() => validateReview({ segments: lines }, { full: ['door', 'door'] }))
  assert.doesNotThrow(() => validateReview({ segments: lines }, { full: ['door', 'hinge'] }))
})
