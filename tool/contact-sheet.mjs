import fs from 'node:fs'
import path from 'node:path'
import { FPS } from './lib.mjs'
import { project, refresh, localFrame, frameCount, select } from './production.mjs'
import { browserTask, scene, still, tile, decode } from './browser.mjs'

const p = project(process.argv[2]),
  tl = await refresh(p),
  rows = tl.segments
const picks = select(tl, p.review.full ?? [rows[0].id, rows.at(-1).id]).slice(0, 2)
const dir = fs.mkdtempSync(path.join(p.build, 'stills-'))
await browserTask(async (browser) => {
  const items = []
  for (const [index, s] of rows.entries()) {
    const full = picks.includes(s),
      cue = p.review.stills?.[s.id]
    const f = cue == null ? Math.floor(frameCount(s) / 2) : localFrame(s, cue)
    const url = await scene(browser, p, tl, s, full ? 1 : 0.4, (page) => still(page, f, full ? 12 : 5))
    fs.writeFileSync(path.join(dir, s.id + '.png'), decode(url))
    items.push({ url, label: index + 1 + '   ' + s.id + '    ' + ((s.f0 + f) / FPS).toFixed(2) + ' s' })
    console.log(items.at(-1).label)
  }
  fs.writeFileSync(
    path.join(dir, 'sheet.jpg'),
    await tile(browser, items, Math.max(1, Math.round(Math.sqrt(rows.length * 1.5))), 252),
  )
})
console.log(dir)
