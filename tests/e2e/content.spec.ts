import { test, expect } from '@playwright/test'

test.describe('Editor content — about.md', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.locator('[data-file-sidebar="md"]').click()
  })

  test('quote is present', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="md"]')).toContainText('QA & Test Automation Lead at BF Games')
  })

  test('personal intro sentence is present', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="md"]')).toContainText("10+ years in IT making sure code doesn't break in production")
  })

  test('Approach section heading is present', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="md"]')).toContainText('## Approach')
  })

  test('Approach bullet: People, not just pipelines', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="md"]')).toContainText('People, not just pipelines')
  })

  test('Experience lists every employer with dates', async ({ page }) => {
    const md = page.locator('.editor-view[data-file="md"]')
    await expect(md).toContainText('## Experience')
    await expect(md).toContainText('**BF Games** · 2018 – now')
    await expect(md).toContainText('QA & Test Automation Team Leader (2020 – now)')
    await expect(md).toContainText('TypeScript Developer (2018 – 2020)')
    await expect(md).toContainText('**314 Apps** · 2016 – 2017')
    await expect(md).toContainText('**Electrum** · 2016')
  })

  test('Approach bullet: AI that removes work', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="md"]')).toContainText('AI that removes work')
  })

  test('side project AVream links to the public repo', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="md"] a[href="https://github.com/Kacoze/avream"]')).toBeVisible()
  })

  test('Background section is present', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="md"]')).toContainText('## Background')
  })
})

test.describe('Editor content — package.json', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.locator('[data-file-sidebar="json"]').click()
  })

  test('playwright tool is listed', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="json"]')).toContainText('@playwright/test')
  })

  test('typescript is listed', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="json"]')).toContainText('typescript')
  })

  test('consulting: true', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="json"]')).toContainText('"consulting"')
  })

  test('no jenkins --pipeline (regression)', async ({ page }) => {
    const text = await page.locator('.editor-view[data-file="json"]').textContent()
    expect(text).not.toContain('jenkins --pipeline')
  })

  test('CI is GitHub Actions; Jenkins is listed as retired', async ({ page }) => {
    const json = page.locator('.editor-view[data-file="json"]')
    await expect(json).toContainText('"ci":        ["GitHub Actions"]')
    await expect(json).toContainText('"retired":   { "Jenkins": "2018–2026 · RIP" }')
  })

  test('version follows years in IT', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="json"]')).toContainText('"10.0.0"')
  })
})

test.describe('Editor content — README.md', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.locator('[data-file-sidebar="readme"]').click()
  })

  test('personal intro line', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="readme"]')).toContainText('I write tests for a living')
  })

  test("What's where section present", async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="readme"]')).toContainText("## What's where")
  })

  test('GitHub link @kacoze present', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="readme"] a[href*="github.com/kacoze"]')).toBeVisible()
  })

  test('LinkedIn link present', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="readme"] a[href*="linkedin"]')).toBeVisible()
  })
})

test.describe('Editor content — .env', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.locator('[data-file-sidebar="env"]').click()
  })

  test('CONSULTING_AVAILABLE=true', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="env"]')).toContainText('CONSULTING_AVAILABLE')
    await expect(page.locator('.editor-view[data-file="env"]')).toContainText('true')
  })

  test('TIMEZONE=Europe/Warsaw', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="env"]')).toContainText('TIMEZONE')
    await expect(page.locator('.editor-view[data-file="env"]')).toContainText('Europe/Warsaw')
  })

  test('RESPONSE_TIME present', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="env"]')).toContainText('RESPONSE_TIME')
  })

  test('secrets are redacted', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="env"]')).toContainText('***REDACTED***')
  })
})

test.describe('Editor content — kamil.spec.ts', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('header shows name and role', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="spec"]')).toContainText('Kamil Kozieradzki')
  })

  test('describe("experience") block present', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="spec"]')).toContainText("'experience'")
  })

  test('describe("leadership") block present', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="spec"]')).toContainText("'leadership'")
  })

  test('header shows current facts', async ({ page }) => {
    const spec = page.locator('.editor-view[data-file="spec"]')
    await expect(spec).toContainText('QA & Test Automation Lead · BF Games')
    await expect(spec).toContainText('10+ yrs in IT · BF Games since 2018')
    await expect(spec).toContainText('Playwright · TypeScript · CI/CD · AI')
  })

  test('Jenkins is a skipped test', async ({ page }) => {
    await expect(page.locator('.editor-view[data-file="spec"]')).toContainText("it.skip('Jenkins — 2018–2026, RIP'")
  })

  test('"see also" links open the files', async ({ page }) => {
    await page.locator('.editor-view[data-file="spec"] a[data-open-file="md"]').click()
    await expect(page.locator('.editor-view[data-file="md"]')).toBeVisible()
    await page.locator('[data-file-tab="spec"]').click()
    await page.locator('.editor-view[data-file="spec"] a[data-open-file="json"]').click()
    await expect(page.locator('.editor-view[data-file="json"]')).toBeVisible()
  })
})
