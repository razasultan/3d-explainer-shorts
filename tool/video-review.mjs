import fs from 'node:fs'
import path from 'node:path'
import { run, FPS } from './lib.mjs'
import { report } from './production.mjs'

// Compare every frame to its predecessor, including the loop boundary.
export function differences(buf, stride) {
  const n = buf.length / stride
  if (!Number.isInteger(n) || n < 2) throw Error('Missing or incomplete video frames')
  return Array.from({ length: n }, (_, i) => {
    let sum = 0
    const a = i * stride,
      b = ((i + n - 1) % n) * stride
    for (let j = 0; j < stride; j++) sum += Math.abs(buf[a + j] - buf[b + j])
    return +(sum / stride).toFixed(3)
  })
}
export async function picture(p, file, tl) {
  const { out } = await run([
    '-v',
    'error',
    '-i',
    file,
    '-an',
    '-vf',
    'crop=iw:ih*0.68:0:0,scale=72:128,format=gray',
    '-vsync',
    '0',
    '-f',
    'rawvideo',
    '-',
  ])
  const d = differences(out, 72 * 128)
  const joins = tl.segments.map((s) => {
    const f = s.f0
    const near = [-2, -1, 1, 2].map((n) => d[(f + n + d.length) % d.length])
    const baseline = near.reduce((a, b) => a + b, 0) / near.length
    return { scene: s.id, frame: f, change: d[f], neighbors: near, review: d[f] > Math.max(9, baseline * 3) }
  })
  const still = Math.round((100 * d.filter((x) => x < 1).length) / d.length)
  return { frames: d.length, joins, still }
}
export async function loop(p, file, tl, kind) {
  if (!tl.loop) throw Error('Loop review is for projects with loop enabled')
  const n = Math.min(3 * FPS, Math.floor(tl.frames / 2))
  const start = (tl.frames - n) / FPS
  const dest = path.join(p.build, kind + '-seam.mp4')
  // Rebuild the tail + head from the actual export for three consecutive plays.
  await run([
    '-v',
    'error',
    '-y',
    '-stream_loop',
    '1',
    '-i',
    file,
    '-ss',
    String(start),
    '-t',
    String((2 * n) / FPS),
    '-vf',
    'scale=540:960',
    '-preset',
    'veryfast',
    '-c:v',
    'libx264',
    '-crf',
    '16',
    '-c:a',
    'aac',
    dest,
  ])
  await run([
    '-v',
    'error',
    '-y',
    '-stream_loop',
    '2',
    '-i',
    dest,
    '-c',
    'copy',
    path.join(p.build, kind + '-repeat.mp4'),
  ])
  const { out } = await run([
    '-v',
    'error',
    '-i',
    file,
    '-vn',
    '-ar',
    '48000',
    '-ac',
    '1',
    '-f',
    'f32le',
    '-',
  ])
  const a = new Float32Array(out.buffer, out.byteOffset, out.length / 4)
  const end = Math.min(a.length, Math.round((tl.frames / FPS) * 48000))
  if (!end) throw Error('Missing audio')
  const rms = (v) => 20 * Math.log10(Math.max(1e-8, Math.sqrt(v.reduce((t, y) => t + y * y, 0) / v.length)))
  const data = {
    firstDb: rms(a.slice(0, 4800)),
    lastDb: rms(a.slice(Math.max(0, end - 4800), end)),
    sampleStep: Math.abs(a[0] - a[end - 1]),
  }
  report(p, kind + '-audio-seam', data)
  return data
}

export async function sheets(p, file, tl, kind) {
  const frames = new Set()
  const add = (f) => {
    if (f >= 0 && f < tl.frames) frames.add(f)
  }
  for (let f = 0; f < tl.frames; f += FPS * 2) add(f)
  for (const s of tl.segments) {
    add(s.f0)
    add(s.f1 - 1)
    for (const cue of [...s.chips, ...s.stickers, ...s.counters]) {
      const start = s.f0 + Math.round(cue.at * FPS)
      const end = Math.min(s.f1, s.f0 + Math.round(cue.until * FPS))
      add(start + 1)
      add(Math.floor((start + end) / 2))
      add(end - 1)
    }
    for (const t of p.review.cuts?.[s.id] || []) {
      const f = s.f0 + Math.round(t * FPS)
      add(f - 1)
      add(f)
    }
  }
  const sorted = [...frames].sort((a, b) => a - b)
  const filter = "select='" + sorted.map((x) => 'eq(n,' + x + ')').join('+') + "',scale=180:320,tile=6x4"
  const dest = fs.mkdtempSync(path.join(p.build, kind + '-review-'))
  await run([
    '-v',
    'error',
    '-i',
    file,
    '-vf',
    filter,
    '-vsync',
    '0',
    '-q:v',
    '2',
    path.join(dest, 'page-%03d.jpg'),
  ])
  report(
    { ...p, build: dest },
    'index',
    sorted.map((f, i) => ({ page: 1 + Math.floor(i / 24), cell: (i % 24) + 1, frame: f, seconds: f / FPS })),
  )
  return dest
}
