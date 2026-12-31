import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { appRoute, appRoutePattern } from './helpers'

const themes = ['light', 'dark'] as const
const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

async function signInAs(page: Page, role: 'Faculty' | 'Admin') {
  await page.goto(appRoute('/auth/login'))
  await page.getByRole('button', { name: `${role} demo` }).click()
  await page.getByRole('button', { name: 'Login' }).click()
  await expect(page).toHaveURL(appRoutePattern(
    role === 'Faculty' ? '/faculty/dashboard' : '/admin/dashboard'
  ))
}

async function setTheme(page: Page, theme: typeof themes[number]) {
  const isDark = await page.locator('html').evaluate(element => element.classList.contains('dark'))
  if (isDark !== (theme === 'dark')) {
    await page.getByRole('button', { name: isDark ? 'Switch to light mode' : 'Switch to dark mode' }).click()
  }
  await expect.poll(async () =>
    page.locator('html').evaluate(element => element.classList.contains('dark'))
  ).toBe(theme === 'dark')
  await page.waitForTimeout(200)
}

async function expectNoAccessibilityViolations(page: Page, route: string, theme: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(wcagTags).analyze()
  const details = violations.map(({ id, impact, help, nodes }) => ({
    id,
    impact,
    help,
    elements: nodes.map(({ html, target, failureSummary }) => ({
      html,
      target,
      failureSummary,
    })),
  }))

  expect(details, `${route} in ${theme} theme`).toEqual([])
}

test('main user screens meet WCAG A/AA automated accessibility checks', async ({ page }) => {
  test.setTimeout(120_000)

  for (const theme of themes) {
    await page.goto(appRoute('/'))
    await setTheme(page, theme)
    await expectNoAccessibilityViolations(page, '/', theme)

    const publicFact = page.getByRole('button', { name: 'Is this connected to official university records?' })
    await publicFact.focus()
    await page.keyboard.press('Enter')
    await expect(publicFact).toHaveAttribute('aria-expanded', 'true')
    await expectNoAccessibilityViolations(page, '/ (expanded FAQ)', theme)

    await page.goto(appRoute('/auth/login'))
    await setTheme(page, theme)
    await expectNoAccessibilityViolations(page, '/auth/login', theme)

    await signInAs(page, 'Faculty')
    await page.goto(appRoute('/faculty/profile'))
    await setTheme(page, theme)
    await expectNoAccessibilityViolations(page, '/faculty/profile', theme)

    const addEducation = page.getByRole('button', { name: 'Add Education' })
    await addEducation.click()
    const educationDialog = page.getByRole('dialog', { name: 'Add Education' })
    await expect(educationDialog).toBeVisible()
    await page.evaluate(async () => {
      const animatedElements = document.querySelectorAll(
        '[data-slot="dialog-overlay"], [data-slot="dialog-content"]'
      )
      await Promise.all(
        [...animatedElements]
          .flatMap(element => element.getAnimations())
          .map(animation => animation.finished)
      )
    })
    await expectNoAccessibilityViolations(page, '/faculty/profile (Add Education dialog)', theme)
    await page.keyboard.press('Escape')
    await expect(educationDialog).toBeHidden()
    await expect(addEducation).toBeFocused()

    await signInAs(page, 'Admin')
    await page.goto(appRoute('/admin/approvals'))
    await setTheme(page, theme)
    await expectNoAccessibilityViolations(page, '/admin/approvals', theme)
  }
})
