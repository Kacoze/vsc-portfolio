import { test, expect } from '@playwright/test'

test.describe('Mobile layout', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('VS Code window is visible on load', async ({ page }) => {
    await expect(page.locator('[data-win-id="vscode"]')).toBeVisible()
  })

  test('minimize button does nothing on mobile', async ({ page }) => {
    const win = page.locator('[data-win-id="vscode"]')
    await win.locator('.tl .y').click()
    await expect(win).toBeVisible()
  })

  test('maximize button does nothing on mobile — window stays in same state', async ({ page }) => {
    const win = page.locator('[data-win-id="vscode"]')
    // Window starts maximized; on mobile toggleMax is a no-op, so class stays
    await win.locator('.tl .g').click()
    await expect(win).toHaveClass(/maximized/)
  })

  test('close button does nothing on mobile', async ({ page }) => {
    const win = page.locator('[data-win-id="vscode"]')
    await win.locator('.tl .r').click()
    await expect(win).toBeVisible()
  })

  test('.tab-desktop-only tab is hidden on mobile', async ({ page }) => {
    await expect(page.locator('.tab-desktop-only')).not.toBeVisible()
  })

  test('dock is hidden on small mobile (≤767px)', async ({ page }) => {
    await expect(page.locator('.dock')).not.toBeVisible()
  })

  test('sidebar is hidden on mobile', async ({ page }) => {
    await expect(page.locator('.sidebar')).not.toBeVisible()
  })

  test('terminal is accessible', async ({ page }) => {
    await expect(page.locator('.term-input')).toBeVisible()
  })
})

test.describe('Mobile navigation', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('default file (spec) is shown on load', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="spec"]')).toBeVisible()
  })

  test('terminal commands work on mobile', async ({ page }) => {
    const input = page.locator('.term-input')
    await input.fill('whoami')
    await input.press('Enter')
    await expect(page.locator('.term-body')).toContainText('kamil')
  })

  test('terminal ls works on mobile', async ({ page }) => {
    const input = page.locator('.term-input')
    await input.fill('ls')
    await input.press('Enter')
    await expect(page.locator('.term-body')).toContainText('README.md')
  })
})

for (const width of [390, 360]) {
  test.describe(`Mobile header block — ${width}px`, () => {
    test.use({ viewport: { width, height: 780 } })

    test.beforeEach(async ({ page }) => {
      await page.goto('/')
    })

    test('no header row wraps', async ({ page }) => {
      const rows = page.locator('.editor-view[data-file="spec"] .ln')
      const heights = await rows.evaluateAll(els => els.slice(0, 12).map(el => el.getBoundingClientRect().height))
      const single = heights[0]
      // row 3 holds the enlarged name; every other row must be exactly one line tall
      heights.forEach((h, i) => { if (i !== 2) expect(h, `row ${i + 1}`).toBeCloseTo(single, 0) })
    })

    test('page stays at the top after the terminal reveal', async ({ page }) => {
      await expect(page.locator('.term-input')).toBeVisible()
      await page.waitForTimeout(3000)
      expect(await page.evaluate(() => window.scrollY)).toBe(0)
      expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY')
    })
  })
}
