// Run against Vite with playwright-core available via Node's module path.
// CHROME_PATH selects an installed Chrome. APP_URL defaults to Vite's local URL.
const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    args: ['--no-proxy-server', '--use-angle=metal'],
  })
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    const base = process.env.APP_URL || 'http://127.0.0.1:5173'
    await page.goto(base + '/tests/core/simulation.html')
    await page.waitForFunction(() => /^(PASS|FAIL)/.test(document.title), null, { polling: 100 })
    assert.match(await page.title(), /^PASS/)
    console.log(await page.locator('#results').innerText())
    await page.goto(base)
    const button = name => page.getByRole('button', { name, exact: true })
    const next = button('View Destination →')
    const back = button('← Back to Origin')
    assert.equal(await next.count(), 0)
    await button('Start digging').click()
    await next.waitFor()
    const route = page.locator('.mission-route')
    const original = await route.innerText()

    async function center() {
      const canvas = await page.locator('canvas').boundingBox()
      return { x: canvas.x + canvas.width / 2, y: canvas.y + canvas.height / 2 - 60 }
    }
    async function markerAtCenter(name) {
      const { x, y } = await center()
      await page.mouse.move(x - 25, y)
      await page.mouse.move(x, y)
      await page.locator('.float-tooltip-kap').getByText(name, { exact: true }).waitFor({timeout: 4000})
    }
    for (let i = 0; i < 2; i++) {
      for (const [action, marker] of [[next, 'End'], [back, 'Start']]) {
        await action.click()
        assert.ok(await action.isDisabled())
        const { x, y } = await center()
        await page.mouse.click(x, y)
        await page.waitForFunction(() => !document.querySelector('.result-panel .primary-button')?.disabled)
        await markerAtCenter(marker)
        assert.equal(await route.innerText(), original)
        assert.equal(await page.locator('progress').getAttribute('value'), '100')
      }
    }
    const { x, y } = await center()
    // At this distance the point 260px from center is on the planet; at maximum
    // zoom-out it is in space. A click there must then preserve the mission.
    await page.mouse.move(x, y)
    await page.mouse.wheel(0, 1800)
    await page.waitForTimeout(500)
    await page.mouse.click(x + 260, y)
    assert.equal(await route.innerText(), original)
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 110, y + 15, { steps: 12 })
    await page.mouse.up()
    await page.mouse.move(x, y)
    await page.waitForTimeout(500)
    assert.ok(!(await page.locator('.float-tooltip-kap').getByText('Start', { exact: true }).isVisible()))
    assert.equal(await route.innerText(), original)
    await page.mouse.click(x, y)
    await page.locator('.location-footer').getByText('Custom coordinates').waitFor()
    assert.equal(await next.count(), 0)
    await page.setViewportSize({ width: 390, height: 844 })
    await button('Start digging').click()
    await next.click()
    await back.waitFor()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.deepEqual(errors, [])
    console.log('PASS desktop and mobile navigation, marker picking, mission state, controls and console')
  } finally {
    await browser.close()
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
