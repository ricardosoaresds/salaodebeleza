import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 4, 8))
  await page.goto('/')
})

test('books, persists, blocks an overlap, translates and cancels', async ({ page }) => {
  await page.getByRole('combobox', { name: 'Horário' }).selectOption('540')
  await page.getByRole('button', { name: 'Salvar simulação' }).click()
  await expect(page.getByText('Simulação salva neste navegador.')).toBeVisible()
  await expect(page.locator('#time option[value="540"]')).toHaveCount(0)
  await page.getByRole('button', { name: 'English' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { name: 'Try the booking demo.' })).toBeVisible()
  await page.reload()
  await expect(page.locator('#booking-list li')).toHaveCount(1)
  await page.getByRole('button', { name: /^Cancel/ }).click()
  await expect(page.getByText('Simulation cancelled.')).toBeVisible()
  await expect(page.locator('#time option[value="540"]')).toHaveCount(1)
  await expect(page.getByRole('combobox', { name: 'Service' })).toBeFocused()
})

test('closed days disable booking and mobile viewport has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Ir para o conteúdo' })).toBeFocused()
  await page.locator('#date').fill('2026-12-06')
  await expect(page.getByRole('button', { name: 'Salvar simulação' })).toBeDisabled()
  await expect(page.getByText(/Sem horários/)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})

test('local storage failure keeps the booking unconfirmed', async ({ page }) => {
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Storage unavailable') }
  })
  await page.locator('#time').selectOption('540')
  await page.getByRole('button', { name: 'Salvar simulação' }).click()
  await expect(page.getByText(/armazenamento local está indisponível/)).toBeVisible()
  await expect(page.locator('#booking-list li')).toHaveCount(0)
})

test('accessibility scan and local hero image', async ({ page }) => {
  await expect.poll(() => page.locator('.portrait img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0)
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(results.violations).toEqual([])
})
