import { project, refresh, select, frameCount } from './production.mjs'
import { browserTask, scene } from './browser.mjs'
import { status } from './lib.mjs'

const [name, kind, ...args] = process.argv.slice(2)
if (!['preview', 'full'].includes(kind)) throw Error('Specify preview or full')
const p = project(name),
  tl = await refresh(p),
  full = kind === 'full'
const force = args.includes('--force')
const selected = select(
  tl,
  args.filter((x) => x !== '--force'),
)
const current = status(name)
const pending = selected.filter((s) => {
  const clip = current.lines.find((l) => l.id === s.id).clip
  return force || !clip || clip.stale || (full && clip.kind !== 'full')
})
if (!pending.length) console.log('All selected clips are current.')
else
  await browserTask(async (browser) => {
    for (const s of pending) {
      const n = frameCount(s)
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          await scene(browser, p, tl, s, full ? 1 : 0.5, async (page) => {
            let last = -1,
              changed = Date.now(),
              busy = false
            const timer = setInterval(async () => {
              if (Date.now() - changed > 120000) {
                await page.close().catch(() => {})
                return
              }
              if (busy) return
              busy = true
              try {
                const f = await page.evaluate(() => window.prog?.f || 0)
                if (f !== last) {
                  last = f
                  changed = Date.now()
                }
                console.log(s.id, f + '/' + n)
              } catch {
              } finally {
                busy = false
              }
            }, 10000)
            try {
              const done = await page.evaluate(
                ({ id, kind, n }) => window.record(id, kind === 'full' ? 12 : 5, n, kind),
                { id: s.id, kind, n },
              )
              if (!done?.ok) throw Error('Studio failed to save ' + s.id)
            } finally {
              clearInterval(timer)
            }
          })
          const clip = status(name).lines.find((l) => l.id === s.id).clip
          if (!clip || clip.kind !== kind || clip.stale) throw Error('Clip failed validation')
          console.log('Saved', s.id, n, 'frames')
          break
        } catch (e) {
          if (attempt === 2) throw e
          console.warn(s.id, e.message, 'Retrying this local recording once')
        }
      }
    }
  })
