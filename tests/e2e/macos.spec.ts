import { test, expect } from '@playwright/test'

test.describe('macOS shell — desktop', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.win[data-win-id="actions"]')).toBeAttached()
  })

  test('menu bar names the active app and follows window focus', async ({ page }) => {
    const app = page.locator('[data-menubar-app]')
    await expect(app).toHaveText('Code')
    await page.locator('.dock-icon[data-win="postman"]').click({ force: true })
    await expect(app).toHaveText('Postman')
    await page.locator('[data-win-id="postman"] .tl .y').click()
    await expect(app).toHaveText('Code')
  })

  test('only the active window has the focused state', async ({ page }) => {
    await expect(page.locator('.win.focused')).toHaveCount(1)
    await expect(page.locator('[data-win-id="vscode"]')).toHaveClass(/focused/)
    await page.locator('.dock-icon[data-win="actions"]').click()
    await expect(page.locator('[data-win-id="actions"]')).toHaveClass(/focused/)
    await expect(page.locator('[data-win-id="vscode"]')).not.toHaveClass(/focused/)
  })

  test('menu bar clock shows weekday, date and time', async ({ page }) => {
    await expect(page.locator('[data-menubar-clock]')).toHaveText(/^[A-Z][a-z]{2} \d{1,2} [A-Z][a-z]{2}\s+\d{2}:\d{2}$/)
  })

  test('maximized window sits between the menu bar and the dock', async ({ page }) => {
    const win = await page.locator('[data-win-id="vscode"]').boundingBox()
    const bar = await page.locator('.menubar').boundingBox()
    const dock = await page.locator('.dock').boundingBox()
    expect(win!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height)
    expect(win!.y + win!.height).toBeLessThanOrEqual(dock!.y)
  })

  test('re-maximizing keeps the window clear of the dock', async ({ page }) => {
    const green = page.locator('[data-win-id="vscode"] .tl .g')
    await green.click()
    await green.click()
    await page.waitForTimeout(400)
    const win = await page.locator('[data-win-id="vscode"]').boundingBox()
    const dock = await page.locator('.dock').boundingBox()
    expect(win!.y + win!.height).toBeLessThanOrEqual(dock!.y)
  })

  test('dock links lead to the public profiles', async ({ page }) => {
    await expect(page.locator('.dock a[title="GitHub"]')).toHaveAttribute('href', 'https://github.com/kacoze')
    await expect(page.locator('.dock a[title="LinkedIn"]')).toHaveAttribute('href', 'https://www.linkedin.com/in/kozieradzkikamil/')
  })

  test('dock Terminal icon puts the cursor in the prompt', async ({ page }) => {
    await page.locator('[data-win-id="vscode"] .tl .y').click()
    await expect(page.locator('[data-win-id="vscode"]')).toBeHidden()
    await page.locator('.dock-icon[data-dock-action="terminal"]').click()
    await expect(page.locator('[data-win-id="vscode"]')).toBeVisible()
    await expect(page.locator('.term-input')).toBeFocused()
  })
})

test.describe('macOS shell — phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('menu bar and dock are hidden', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.menubar')).toBeHidden()
    await expect(page.locator('.dock')).toBeHidden()
  })
})

test('page loads without any third-party request', async ({ page }) => {
  const foreign: string[] = []
  page.on('request', r => {
    const url = new URL(r.url())
    if (url.protocol.startsWith('http') && url.hostname !== 'localhost') foreign.push(r.url())
  })
  await page.goto('/')
  await expect(page.locator('.win[data-win-id="actions"]')).toBeAttached()
  await page.waitForLoadState('networkidle')
  expect(foreign).toEqual([])
})
