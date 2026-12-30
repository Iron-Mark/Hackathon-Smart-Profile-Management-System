import { expect, test, type Page } from '@playwright/test'
import { appRoute, appRoutePattern } from './helpers'

const widths = [320, 360, 390, 768, 1024, 1440, 3840]
const facultyRoutes = [
  '/faculty/dashboard',
  '/faculty/profile',
  '/faculty/uploaded',
  '/faculty/settings',
]
const adminRoutes = [
  '/admin/dashboard',
  '/admin/accounts',
  '/admin/approvals',
  '/admin/audit-logs',
  '/admin/reports',
  '/admin/settings',
  '/admin/help',
]

async function signInAs(page: Page, role: 'Faculty' | 'Admin') {
  await page.goto(appRoute('/auth/login'))
  await page.getByRole('button', { name: `${role} demo` }).click()
  await page.getByRole('button', { name: 'Login' }).click()
  await expect(page).toHaveURL(appRoutePattern(
    role === 'Faculty' ? '/faculty/dashboard' : '/admin/dashboard'
  ))
}

async function expectNoHorizontalOverflow(page: Page, route: string, width: number) {
  const overflow = await page.evaluate(() =>
    Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth
  )

  expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(1)
}

test('main routes fit viewport widths from 320px through 4K', async ({ page }) => {
  test.setTimeout(240_000)

  const publicRoutes = [
    '/',
    '/auth/login',
    '/auth/register',
    '/demo-storage/?bucket=pictures-and-documents&path=demo-faculty-1%2FCertificates%2Fsample-certificate.svg',
  ]

  for (const width of widths) {
    const height = width <= 390 ? 800 : width >= 3000 ? 2160 : 900
    await page.setViewportSize({ width, height })

    for (const route of publicRoutes) {
      await page.goto(appRoute(route))
      await expectNoHorizontalOverflow(page, route, width)

      if (route === '/' && width === 3840) {
        const heroHeight = await page
          .locator('main > section')
          .first()
          .evaluate(section => section.getBoundingClientRect().height)
        expect(heroHeight, '4K landing hero height').toBeLessThanOrEqual(880)
      }
    }
  }

  await signInAs(page, 'Faculty')
  for (const width of widths) {
    const height = width <= 390 ? 800 : width >= 3000 ? 2160 : 900
    await page.setViewportSize({ width, height })

    for (const route of facultyRoutes) {
      await page.goto(appRoute(route))
      await expectNoHorizontalOverflow(page, route, width)
    }
  }

  await signInAs(page, 'Admin')
  for (const width of widths) {
    const height = width <= 390 ? 800 : width >= 3000 ? 2160 : 900
    await page.setViewportSize({ width, height })

    for (const route of adminRoutes) {
      await page.goto(appRoute(route))
      await expectNoHorizontalOverflow(page, route, width)
    }
  }
})
