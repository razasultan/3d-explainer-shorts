// Run from the kit root. No studio, FFmpeg or network for WAV generation.
import fs from 'node:fs'
import path from 'node:path'
import { pdir, FPS } from './lib.mjs'
import { presets, RATE, wav } from './synthesis.mjs'
import { recipes, synthNamed, validateName } from './effects.mjs'

const [project, ...ids] = process.argv.slice(2)
if (!project || project === '--help') {
  console.log('npm run synth -- --list | --demo | PROJECT [EFFECT ...]')
} else if (project === '--list') {
  for (const [name, { description, duration }] of Object.entries(presets))
    console.log(name.padEnd(13), String(duration).padStart(5) + 's', description)
} else {
  const demo = project === '--demo'
  const dir = demo ? process.cwd() : pdir(project)
  const build = path.join(dir, 'build')
  const book = demo ? {} : recipes(dir)
  const scripted = () =>
    JSON.parse(fs.readFileSync(path.join(dir, 'script.json'), 'utf8'))
      .lines.flatMap((l) => (l.sfx ?? []).map((x) => x.name))
      .filter((x) => Object.hasOwn(presets, x))
  const names = demo
    ? [
        'click',
        'switch',
        'knock',
        'clang',
        'lock',
        'hiss',
        'hydraulic',
        'brake',
        'rail',
        'motor',
        'turbine',
        'wind',
        'rain',
        'splash',
        'underwater',
        'bubbles',
      ]
    : [...new Set(ids.length ? ids : [...Object.keys(book), ...scripted()])]
  if (!names.length) throw Error('Name at least one preset or add effects.json. See npm run synth -- --list')
  const timeline = path.join(build, 'timeline.json')
  const seconds =
    !demo && fs.existsSync(timeline) ? JSON.parse(fs.readFileSync(timeline)).frames / FPS : undefined
  fs.mkdirSync(build, { recursive: true })
  const out = fs.mkdtempSync(path.join(build, 'synth-'))
  const index = [],
    clips = []
  let samples = 0
  for (const name of names) {
    validateName(name)
    const recipe = Object.hasOwn(book, name) ? book[name] : name
    const sound = synthNamed(name, recipe, seconds)
    fs.writeFileSync(path.join(out, name + '.wav'), wav(sound), { flag: 'wx' })
    const len = demo ? Math.min(sound.length, Math.round(RATE * 1.65)) : sound.length
    index.push({ name, seconds: sound.length / RATE, ...(demo ? { start: samples / RATE } : {}) })
    if (demo) {
      const clip = new Float32Array(len + Math.round(0.32 * RATE))
      for (let i = 0; i < len; i++) clip[i] = sound[i] * 0.55 * Math.min(1, (len - i) / 1500)
      clips.push(clip)
      samples += clip.length
    }
  }
  if (demo) {
    const reel = new Float32Array(samples)
    let offset = 0
    for (const clip of clips) {
      reel.set(clip, offset)
      offset += clip.length
    }
    fs.writeFileSync(path.join(out, 'audition.wav'), wav(reel))
  }
  fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index, null, 2) + '\n')
  console.table(index)
  console.log(out)
}
