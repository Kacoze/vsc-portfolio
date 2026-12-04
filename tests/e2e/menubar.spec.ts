import { test, expect, type Page } from '@playwright/test'

async function choose(page: Page, menu: string, item: string) {
  await page.locator(`.mb-item[data-menu="${menu}"]`).click()
  await page.locator('.mb-menu').getByRole('menuitem', { name: item, exact: true }).click()
}

test.describe('Menu bar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.win[data-win-id="actions"]')).toBeAttached()
    await expect(page.locator('.editor-view[data-file="md"]')).toBeAttached()
  })

  test('opens and closes a menu; state is exposed to assistive tech', async ({ page }) => {
    const file = page.locator('.mb-item[data-menu="file"]')
    await expect(file).toHaveAttribute('aria-expanded', 'false')
    await file.click()
    await expect(file).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByRole('menu')).toBeVisible()
    await file.click()
    await expect(page.locator('.mb-menu')).toHaveCount(0)
    await expect(file).toHaveAttribute('aria-expanded', 'false')
  })

  test('only one menu is open; hovering another title switches to it', async ({ page }) => {
    await page.locator('.mb-item[data-menu="file"]').click()
    await page.locator('.mb-item[data-menu="run"]').hover()
    await expect(page.locator('.mb-menu')).toHaveCount(1)
    await expect(page.locator('.mb-menu')).toContainText('Run Tests')
  })

  test('clicking elsewhere and Escape both close the menu', async ({ page }) => {
    await page.locator('.mb-item[data-menu="view"]').click()
    await page.locator('.editor-view[data-file="spec"]').click()
    await expect(page.locator('.mb-menu')).toHaveCount(0)
    await page.locator('.mb-item[data-menu="view"]').click()
    await page.keyboard.press('Escape')
    await expect(page.locator('.mb-menu')).toHaveCount(0)
    await expect(page.locator('.mb-item[data-menu="view"]')).toBeFocused()
  })

  test('keyboard: arrows open, move and switch menus; Enter runs the item', async ({ page }) => {
    await page.locator('.mb-item[data-menu="file"]').focus()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByRole('menuitem', { name: 'Open kamil.spec.ts' })).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(page.getByRole('menuitem', { name: 'Open about.md' })).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('.mb-menu')).toContainText('Copy Page Link')
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(page.locator('.editor-view[data-file="md"]')).toBeVisible()
    await expect(page.locator('.mb-menu')).toHaveCount(0)
  })

  test('File → Open package.json opens the file', async ({ page }) => {
    await choose(page, 'file', 'Open package.json')
    await expect(page.locator('.editor-view[data-file="json"]')).toBeVisible()
  })

  test('View → Search shows the search panel with the cursor in it', async ({ page }) => {
    await choose(page, 'view', 'Search')
    const input = page.locator('.panel-view[data-panel="search"] .sb-search')
    await expect(input).toBeVisible()
    await expect(input).toBeFocused()
  })

  test('Run → Run Lint prints the lint output in the terminal', async ({ page }) => {
    await choose(page, 'run', 'Run Lint')
    await expect(page.locator('.term-body')).toContainText('0 errors')
  })

  test('Terminal → git log prints the career history', async ({ page }) => {
    await choose(page, 'terminal', 'Run: git log (career history)')
    await expect(page.locator('.term-body')).toContainText('TypeScript Developer @ BF Games')
  })

  test('Window → Minimize hides the active window, Window → Code brings it back', async ({ page }) => {
    await choose(page, 'window', 'Minimize')
    await expect(page.locator('[data-win-id="vscode"]')).toBeHidden()
    await choose(page, 'window', 'Code')
    await expect(page.locator('[data-win-id="vscode"]')).toBeVisible()
  })

  test('window items are disabled when no window is open', async ({ page }) => {
    await choose(page, 'window', 'Minimize')
    await expect(page.locator('[data-win-id="vscode"]')).toBeHidden()
    await page.locator('.mb-item[data-menu="window"]').click()
    await expect(page.getByRole('menuitem', { name: 'Minimize' })).toBeDisabled()
    await expect(page.getByRole('menuitem', { name: 'Postman' })).toBeEnabled()
  })

  test('Help → Contact opens the contact form and the app name follows', async ({ page }) => {
    await choose(page, 'help', 'Contact Kamil…')
    await expect(page.locator('[data-win-id="postman"]')).toBeVisible()
    await expect(page.locator('[data-menubar-app]')).toHaveText('Postman')
  })

  test('Go menu links lead to the public profiles', async ({ page }) => {
    await page.locator('.mb-item[data-menu="go"]').click()
    await expect(page.getByRole('menuitem', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/kozieradzkikamil/')
    await expect(page.getByRole('menuitem', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/kacoze')
  })

  test('menu stays inside the viewport at the right edge', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 700 })
    await page.locator('.mb-item[data-menu="help"]').click()
    const box = await page.locator('.mb-menu').boundingBox()
    expect(box!.x + box!.width).toBeLessThanOrEqual(800)
  })

  test('search icon in the bar opens the search panel', async ({ page }) => {
    await page.locator('[data-menubar-search]').click()
    await expect(page.locator('.panel-view[data-panel="search"]')).toBeVisible()
  })
})
