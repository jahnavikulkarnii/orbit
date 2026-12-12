// Records the README demo and screenshots from the built app.
// Run after `npm run build` with `npx vite preview --port 4173` running.
// Used by .github/workflows/media.yml, so the images always match the real app.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const URL = 'http://localhost:4173/'
const OUT = 'docs'
mkdirSync(OUT, { recursive: true })
mkdirSync('tmp-video', { recursive: true })

// CHROME_PATH lets you reuse an already-installed browser locally; CI installs its own.
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined })
const wait = (page, ms) => page.waitForTimeout(ms)

// 1. Demo video: create a labelled, assigned issue, open the board from the palette, drag a card, undo.
{
  const ctx = await browser.newContext({
    viewport: { width: 1200, height: 675 },
    colorScheme: 'dark',
    recordVideo: { dir: 'tmp-video', size: { width: 1200, height: 675 } },
  })
  const page = await ctx.newPage()
  await page.goto(URL)
  await wait(page, 1200)
  await page.keyboard.press('c')
  await wait(page, 500)
  await page.keyboard.type('Ship the walkthrough video', { delay: 45 })
  await wait(page, 300)
  await page.getByRole('dialog').getByRole('button', { name: 'Feature' }).click()
  await wait(page, 300)
  await page.getByRole('dialog').getByLabel('Assignee').selectOption({ label: 'Jahnavi Kulkarni' })
  await wait(page, 500)
  await page.keyboard.press('Control+Enter')
  await wait(page, 1000)
  await page.keyboard.press('Control+k')
  await wait(page, 500)
  await page.keyboard.type('board', { delay: 90 })
  await wait(page, 500)
  await page.keyboard.press('Enter')
  await wait(page, 1000)
  const card = page.locator('article:has-text("Ship the walkthrough video")')
  const target = page.locator('section[aria-label="In Progress column"]')
  const a = await card.boundingBox()
  const b = await target.boundingBox()
  const from = { x: a.x + a.width / 2, y: a.y + a.height / 2 }
  const to = { x: b.x + b.width / 2, y: b.y + 120 }
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  for (let i = 1; i <= 15; i++) {
    await page.mouse.move(from.x + ((to.x - from.x) * i) / 15, from.y + ((to.y - from.y) * i) / 15)
    await wait(page, 40)
  }
  await page.mouse.up()
  await card.dragTo(target)
  await wait(page, 1000)
  await page.locator('section[aria-label="In Progress column"] article:has-text("Ship the walkthrough")').click()
  await wait(page, 1300)
  await page.keyboard.press('Escape')
  await wait(page, 400)
  await page.mouse.click(600, 640)
  await page.keyboard.press('Control+z')
  await wait(page, 1400)
  await page.keyboard.press('Control+b')
  await wait(page, 1300)
  const video = page.video()
  await ctx.close()
  await video.saveAs('tmp-video/demo.webm')
}

// 2. Desktop screenshots.
for (const theme of ['dark', 'light']) {
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 760 }, deviceScaleFactor: 1.5, colorScheme: theme })
  const page = await ctx.newPage()
  await page.goto(URL)
  await wait(page, 600)
  if (theme === 'dark') {
    await page.keyboard.press('j')
    await page.keyboard.press('j')
    await page.keyboard.press('Enter')
    await wait(page, 400)
    await page.mouse.move(700, 600)
    await page.screenshot({ path: `${OUT}/list-detail.png` })
    await page.keyboard.press('Escape')
    await wait(page, 200)
    await page.keyboard.press('Control+k')
    await wait(page, 300)
    await page.screenshot({ path: `${OUT}/command-palette.png` })
    await page.keyboard.press('Escape')
  }
  await page.keyboard.press('Control+b')
  await wait(page, 400)
  await page.screenshot({ path: `${OUT}/board-${theme}.png` })
  await ctx.close()
}

// 3. Mobile screenshots (390px wide).
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: 'dark' })
  const page = await ctx.newPage()
  await page.goto(URL)
  await wait(page, 500)
  await page.screenshot({ path: `${OUT}/mobile-list.png` })
  await page.click('button[aria-label="Open menu"]')
  await wait(page, 400)
  await page.screenshot({ path: `${OUT}/mobile-menu.png` })
  await page.click('button[aria-label="Close menu"]')
  await wait(page, 300)
  await page.click('text=Issue list grouped')
  await wait(page, 400)
  await page.screenshot({ path: `${OUT}/mobile-detail.png` })
  await ctx.close()
}

await browser.close()
console.log('Captured demo video and screenshots')
