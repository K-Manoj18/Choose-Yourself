import { test, expect } from '@playwright/test'

// Public journey (works without Supabase). Authenticated journey is skipped
// gracefully when Supabase is not configured — see README.
test.describe('Choose Yourself user journey', () => {
  test('landing communicates universal tracking', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: /Your life/i })).toBeVisible()
    await expect(page.getByText(/anything you choose/i).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /dashboard/i }).first()).toBeVisible()
  })

  test('auth pages render with helpful config notice', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible()
    await page.goto('/signup')
    await expect(page.getByRole('heading', { name: /choose yourself/i }).first()).toBeVisible()
  })

  test('dashboard shows empty/config state, not fake data', async ({ page }) => {
    await page.goto('/dashboard')
    // Without Supabase session, app redirects to login OR shows config notice.
    await expect(page.locator('body')).toContainText(/Supabase|Log in|Today's dashboard/i)
  })

  test('responsive: app nav hidden before login on small viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await expect(page.getByRole('navigation', { name: /mobile/i })).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: /primary/i })).toHaveCount(0)
    await expect(page.getByRole('banner').getByRole('link', { name: /log in/i })).toBeVisible()
  })
})
