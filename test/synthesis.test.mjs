import test from 'node:test'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import { presets, synthesize, wav, RATE } from '../tool/synthesis.mjs'
import { resolveEffect, recipes, synthNamed } from '../tool/effects.mjs'
import { SR } from '../tool/lib.mjs'

test('all presets produce bounded mono PCM with quiet endpoints and no assets', () => {
  assert.equal(RATE, SR)
  for (const [preset, desc] of Object.entries(presets)) {
    const y = synthesize(preset)
    assert.equal(y.length, Math.round(desc.duration * RATE))
    const max = y.reduce((a, b) => Math.max(a, Math.abs(b)), 0)
    assert.ok(max > 0.8 && max < 0.83, preset)
    assert.ok(Math.abs(y[0]) + Math.abs(y.at(-1)) < 0.0001, preset)
    const bytes = wav(y)
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF')
    assert.equal(bytes.readUInt16LE(22), 1)
    assert.equal(bytes.readUInt32LE(24), RATE)
    assert.equal(bytes.readUInt32LE(40), y.length * 2)
    assert.equal(bytes.length, 44 + 2 * y.length)
  }
})
test('repeatable seeds and distinct variations', () => {
  const make = (seed) => wav(synthesize({ preset: 'gravel', duration: 0.15, seed }))
  assert.deepEqual(make(7), make(7))
  assert.notDeepEqual(make(7), make(8))
})
test('offset layers preserve silence before the first sound', () => {
  const buf = synthesize({
    duration: 1,
    layers: [
      { at: 0.15, preset: 'click' },
      { at: 0.41, preset: 'lock', gain: 0.5 },
    ],
  })
  const active = (a, b) => buf.slice(a * RATE, b * RATE).some((v) => Math.abs(v) > 0.001)
  assert.ok(!active(0, 0.15) && active(0.15, 0.26) && !active(0.27, 0.41) && active(0.41, 0.8))
})
test('loop seam is continuous and follows frame-based timeline duration', () => {
  const options = {
    preset: 'motor',
    duration: 'timeline',
    loop: true,
    seed: 10,
    keys: [
      [0, 0.7, 1],
      [0.5, 0.9, 1.3],
      [1, 0.7, 1],
    ],
  }
  const x = synthesize(options, { timelineSeconds: 62 / 30 })
  assert.equal(x.length, 62 * 1470)
  const biggest = x.reduce((a, v, i) => Math.max(a, Math.abs(v - x[Math.max(0, i - 1)])), 0)
  assert.ok(Math.abs(x[0] - x.at(-1)) < biggest)
  assert.ok(Math.abs(x[0]) > 0.00001)
})
test('invalid recipes fail instead of silently generating a replacement', () => {
  for (const r of [
    'unknown',
    { preset: 'motor', speed: 2 },
    { preset: 'rain', duration: Infinity },
    { preset: 'motor', keys: [] },
    {
      preset: 'rail',
      keys: [
        [0, 1, 1],
        [1, 0.5, 1],
      ],
      loop: true,
    },
    { preset: 'wind', duration: 'timeline' },
    { layers: [] },
    { duration: 0.3, layers: [{ preset: 'click', at: 1 }] },
  ]) {
    assert.throws(() => synthesize(r))
  }
  assert.throws(() => resolveEffect('../mix', {}))
  assert.throws(() => resolveEffect('missing', {}))
})
test('local recording, named recipe, shared sound and built-in fallback have stable priority', () => {
  assert.deepEqual(resolveEffect('click', { click: 'glass' }, 'own', 'shared'), { file: 'own' })
  assert.deepEqual(resolveEffect('click', { click: 'glass' }, null, 'shared'), { recipe: 'glass' })
  assert.deepEqual(resolveEffect('click', {}, null, 'shared'), { file: 'shared' })
  assert.deepEqual(resolveEffect('click', {}), { recipe: 'click' })
})
test('all train cues resolve offline and the rail bed follows the supplied timeline', () => {
  const dir = new URL('../examples/runaway-train/', import.meta.url)
  const book = recipes(fileURLToPath(dir))
  const script = JSON.parse(fs.readFileSync(new URL('script.json', dir)))
  const names = new Set(script.lines.flatMap((l) => l.sfx.map((x) => x.name)))
  assert.equal(names.size, 10)
  for (const name of names) {
    const { recipe } = resolveEffect(name, book)
    const out = synthNamed(name, recipe, 3.8)
    assert.ok(out.length > 0)
    if (name === 'rt_track') assert.equal(out.length, Math.round(3.8 * RATE))
  }
})
