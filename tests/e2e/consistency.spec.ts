import { test, expect } from '@playwright/test'

// The same facts are shown in several places. They have to agree.
test.describe('Consistency across the workspace', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.win[data-win-id="actions"]')).toBeAttached()
    await expect(page.locator('.editor-view[data-file="md"]')).toBeAttached()
  })

  async function specCounts(page: import('@playwright/test').Page) {
    const text = (await page.locator('.editor-view[data-file="spec"]').textContent()) ?? ''
    const skipped = (text.match(/\bit\.skip\(/g) ?? []).length
    const active = (text.match(/\bit\(/g) ?? []).length
    return { active, skipped }
  }

  test('initial terminal run matches the spec file', async ({ page }) => {
    const { active, skipped } = await specCounts(page)
    const term = page.locator('.term-body')
    await expect(term).toContainText(`Running ${active + skipped} tests`)
    await expect(term).toContainText(`${active} passed`)
    await expect(term).toContainText(`${skipped} skipped`)
    await expect(term.locator('.t-line', { hasText: '✓' })).toHaveCount(active)
  })

  test('npm test output matches the spec file', async ({ page }) => {
    const { active, skipped } = await specCounts(page)
    const input = page.locator('.term-input')
    await input.fill('clear')
    await input.press('Enter')
    await input.fill('npm test')
    await input.press('Enter')
    const term = page.locator('.term-body')
    await expect(term).toContainText(`Running ${active + skipped} tests`)
    await expect(term).toContainText(`${active} passed`)
    await expect(term.locator('.t-line', { hasText: '✓' })).toHaveCount(active)
  })

  test('Actions panel reports the same number of tests', async ({ page }) => {
    const { active } = await specCounts(page)
    await expect(page.locator('.win[data-win-id="actions"]')).toContainText(`${active} tests passed`)
  })

  test('no link points to the private repository', async ({ page }) => {
    await expect(page.locator('a[href*="kamil-card"]')).toHaveCount(0)
  })

  test('outdated tenure is gone everywhere', async ({ page }) => {
    const body = (await page.locator('body').textContent()) ?? ''
    expect(body).not.toContain('8 yrs')
    expect(body).not.toContain('8 years')
    expect(body).not.toContain('"8.0.0"')
  })
})
