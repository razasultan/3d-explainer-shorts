import { chromium } from 'playwright-core'
import { FPS } from './lib.mjs'
import { assertCurrent } from './production.mjs'

export async function browserTask(fn) {
  const channels = process.env.BROWSER_CHANNEL ? [process.env.BROWSER_CHANNEL] : ['chrome', 'msedge']
  let browser, reason
  for (const channel of channels) {
    try {
      browser = await chromium.launch({
        // BROWSER_PATH: another Chromium. SOFT_3D=1: no graphics card (very slow)
        ...(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : { channel }),
        headless: true,
        args: [
          ...(process.env.SOFT_3D
            ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
            : ['--enable-gpu']),
          '--disable-background-networking',
        ],
      })
      break
    } catch (e) {
      reason = e
    }
  }
  if (!browser) throw reason
  try {
    return await fn(browser)
  } finally {
    await browser.close()
  }
}

// Load a fresh page per scene. Line-local modules can branch on SHOT.
export async function scene(browser, p, tl, s, scale, work) {
  const port = Number(process.env.PORT || 4600)
  const origin = 'http://127.0.0.1:' + port
  const page = await browser.newPage()
  let failed
  page.on('pageerror', (err) => {
    failed = err
  })
  // hints from the engine: a gap in the camera path, a hand that cannot reach
  const said = new Set()
  page.on('console', (m) => {
    const text = m.text()
    if (m.type() === 'warning' && /^(camera path|hold\(\))/.test(text) && !said.has(text)) {
      said.add(text)
      console.warn('LOOK ' + s.id + ': ' + text)
    }
  })
  try {
    await page.route('**/*', (r) => (new URL(r.request().url()).origin === origin ? r.continue() : r.abort()))
    const query = new URLSearchParams({ project: p.name, shot: s.id, ss: scale, t: 0 })
    await page.goto(origin + '/web/shot.html?' + query)
    await page.waitForFunction(() => window.ready || document.title === 'SCENE ERROR', null, {
      timeout: 90000,
    })
    if (!(await page.evaluate(() => window.ready))) throw Error(await page.locator('#i').textContent())
    const remote = await page.evaluate(
      async (name) => (await fetch('/p/' + name + '/build/timeline.json')).json(),
      p.name,
    )
    if (JSON.stringify(remote) !== JSON.stringify(tl)) throw Error('Wrong studio or timeline. Check PORT.')
    assertCurrent(p, tl, s)
    const result = await work(page)
    if (failed) throw failed
    return result
  } finally {
    await page.close()
  }
}

export async function still(page, frame, samples = 3) {
  return page.evaluate(
    ({ time, samples }) => {
      window.renderT(time, samples)
      return document.querySelector('canvas').toDataURL('image/png')
    },
    { time: frame / FPS, samples },
  )
}
export async function tile(browser, items, cols, width) {
  const page = await browser.newPage()
  try {
    const url = await page.evaluate(
      async ({ items, cols, width }) => {
        const canvas = document.createElement('canvas'),
          h = Math.round((width * 16) / 9)
        canvas.width = width * cols
        canvas.height = (h + 34) * Math.ceil(items.length / cols)
        const g = canvas.getContext('2d')
        g.fillStyle = '#101922'
        g.fillRect(0, 0, canvas.width, canvas.height)
        g.fillStyle = '#fff'
        g.font = 'bold 15px Arial'
        for (const [i, { url, label }] of items.entries()) {
          const img = new Image()
          img.src = url
          await img.decode()
          const x = (i % cols) * width,
            y = Math.floor(i / cols) * (h + 34)
          g.drawImage(img, x, y, width, h)
          g.fillText(label, x + 8, y + h + 23, width - 16)
        }
        return canvas.toDataURL('image/jpeg', 0.94)
      },
      { items, cols, width },
    )
    return decode(url)
  } finally {
    await page.close()
  }
}
export const decode = (url) => Buffer.from(url.split(',')[1], 'base64')
