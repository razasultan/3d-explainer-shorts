import fs from 'node:fs'
import path from 'node:path'
import { FPS } from './lib.mjs'
import { project, refresh, plan, select, report } from './production.mjs'
import { browserTask, scene, still, tile } from './browser.mjs'

const [name, ...ids] = process.argv.slice(2)
const p = project(name),
  tl = await refresh(p)
const dir = fs.mkdtempSync(path.join(p.build, 'motion-'))
const index = []
await browserTask(async (browser) => {
  for (const s of select(tl, ids)) {
    const frames = plan(s, p.review)
    await scene(browser, p, tl, s, 0.2, async (page) => {
      for (let i = 0; i < frames.length; i += 24) {
        const items = []
        for (const f of frames.slice(i, i + 24)) {
          const word = s.words.filter((w) => w.a <= f / FPS + 0.05).at(-1)?.w ?? ''
          const label = s.id + '  ' + (s.f0 + f) + '  ' + ((s.f0 + f) / FPS).toFixed(2) + ' s  ' + word
          items.push({ url: await still(page, f, 2), label })
        }
        const file = s.id + '-' + (i / 24 + 1) + '.jpg'
        fs.writeFileSync(path.join(dir, file), await tile(browser, items, Math.min(6, items.length), 180))
        index.push({ file, frames: frames.slice(i, i + 24).map((f) => s.f0 + f) })
        console.log(file, items.length, 'frames')
      }
    })
  }
})
report({ ...p, build: dir }, 'frames', index)
console.log(dir)
