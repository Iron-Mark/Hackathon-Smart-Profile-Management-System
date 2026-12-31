import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { appRoute, appRoutePattern } from './helpers'

async function signInAsFaculty (page: import('@playwright/test').Page) {
  await page.goto(appRoute('/auth/login'))
  await page.getByRole('button', { name: 'Faculty demo' }).click()
  await page.getByRole('button', { name: 'Login' }).click()
  await expect(page).toHaveURL(appRoutePattern('/faculty/dashboard'))
}

async function signInAsAdmin (page: Page) {
  await page.goto(appRoute('/auth/login'))
  await page.getByRole('button', { name: 'Admin demo' }).click()
  await page.getByRole('button', { name: 'Login' }).click()
  await expect(page).toHaveURL(appRoutePattern('/admin/dashboard'))
}

async function setTheme (page: Page, theme: 'light' | 'dark') {
  const isDark = await page.locator('html').evaluate(element => element.classList.contains('dark'))
  if (isDark !== (theme === 'dark')) {
    await page.getByRole('button', { name: isDark ? 'Switch to light mode' : 'Switch to dark mode' }).click()
  }
  await expect.poll(async () =>
    page.locator('html').evaluate(element => element.classList.contains('dark'))
  ).toBe(theme === 'dark')
  await page.waitForTimeout(200)
}

async function visibleTextContrastFailures(page: Page, scopeSelector?: string) {
  return page.evaluate(scopeSelector => {
    type Rgba = [number, number, number, number]
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) throw new Error('Canvas color parser unavailable')
    const colorCache = new Map<string, Rgba>()

    const readColor = (color: string): Rgba => {
      const cached = colorCache.get(color)
      if (cached) return cached
      if (!CSS.supports('color', color)) throw new Error(`Unsupported CSS color: ${color}`)
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data
      const parsed: Rgba = [red, green, blue, alpha / 255]
      colorCache.set(color, parsed)
      return parsed
    }

    const composite = (front: Rgba, back: Rgba): Rgba => {
      const alpha = front[3] + back[3] * (1 - front[3])
      if (alpha === 0) return [0, 0, 0, 0]
      return [
        (front[0] * front[3] + back[0] * back[3] * (1 - front[3])) / alpha,
        (front[1] * front[3] + back[1] * back[3] * (1 - front[3])) / alpha,
        (front[2] * front[3] + back[2] * back[3] * (1 - front[3])) / alpha,
        alpha,
      ]
    }

    const luminance = (color: Rgba) => {
      const channels = color.slice(0, 3).map(channel => {
        const value = channel / 255
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
    }

    const backgroundFor = (element: Element) => {
      const ancestors: Element[] = []
      for (let current: Element | null = element; current; current = current.parentElement) {
        ancestors.unshift(current)
      }

      let background: Rgba = [255, 255, 255, 1]
      for (const ancestor of ancestors) {
        const style = getComputedStyle(ancestor)
        const layer = readColor(style.backgroundColor)
        layer[3] *= Number(style.opacity)
        background = composite(layer, background)
      }

      return background
    }

    const inspect = (element: Element, text: string, color: string) => {
      const ancestors: Element[] = []
      for (let current: Element | null = element; current; current = current.parentElement) {
        ancestors.push(current)
      }

      if (
        !text.trim() ||
        !element.getClientRects().length ||
        ancestors.some(ancestor => ancestor.matches('nav[data-scrolled="false"]')) ||
        ancestors.some(ancestor => {
          const style = getComputedStyle(ancestor)
          return (
            style.display === 'none' ||
            style.visibility === 'hidden' ||
            ancestor.getAttribute('aria-hidden') === 'true' ||
            ancestor.classList.contains('sr-only') ||
            (ancestor instanceof HTMLButtonElement && ancestor.disabled) ||
            ancestor.getAttribute('aria-disabled') === 'true'
          )
        })
      ) {
        return null
      }

      const background = backgroundFor(element)
      const opacity = ancestors.reduce(
        (total, ancestor) => total * Number(getComputedStyle(ancestor).opacity),
        1
      )
      const foreground = readColor(color)
      foreground[3] *= opacity
      const renderedForeground = composite(foreground, background)
      const foregroundLuminance = luminance(renderedForeground)
      const backgroundLuminance = luminance(background)
      const ratio =
        (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
        (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
      const style = getComputedStyle(element)
      const fontSize = Number.parseFloat(style.fontSize)
      const isBold = Number.parseInt(style.fontWeight, 10) >= 700
      const minimum = fontSize >= 24 || (fontSize >= 18.67 && isBold) ? 3 : 4.5

      if (ratio >= minimum) return null
      const foregroundRgb = renderedForeground.slice(0, 3).map(Math.round).join(',')
      const backgroundRgb = background.slice(0, 3).map(Math.round).join(',')
      return `${text.trim().replace(/\s+/g, ' ').slice(0, 80)}: ${ratio.toFixed(2)}:1 (needs ${minimum}:1; fg ${foregroundRgb}, bg ${backgroundRgb})`
    }

    const failures: string[] = []
    const elements = scopeSelector
      ? Array.from(document.querySelectorAll(scopeSelector)).flatMap(element => [
          element,
          ...Array.from(element.querySelectorAll('*')),
        ])
      : Array.from(document.body.querySelectorAll('*'))

    for (const element of elements) {
      const text = Array.from(element.childNodes)
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent ?? '')
        .join(' ')
      const svgFill =
        element instanceof SVGTextElement ? getComputedStyle(element).fill : ''
      const color = svgFill && svgFill !== 'none' ? svgFill : getComputedStyle(element).color
      const failure = inspect(element, text, color)
      if (failure) failures.push(failure)

      if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
        const placeholder = element.getAttribute('placeholder')
        if (placeholder) {
          const placeholderColor = getComputedStyle(element, '::placeholder').color
          const placeholderFailure = inspect(element, placeholder, placeholderColor)
          if (placeholderFailure) failures.push(`placeholder ${placeholderFailure}`)
        }
      }
    }

    return failures.slice(0, 100)
  }, scopeSelector)
}

test('landing and login honor the active light and dark theme', async ({ page }) => {
  await page.goto(appRoute('/'))

  const html = page.locator('html')
  const toggle = page.getByRole('button', { name: /switch to (dark|light) mode/i })
  await expect(toggle).toBeEnabled()

  const startedDark = await html.evaluate(element => element.classList.contains('dark'))
  await toggle.click()

  if (startedDark) {
    await expect(html).not.toHaveClass(/dark/)
  } else {
    await expect(html).toHaveClass(/dark/)
  }

  const afterToggleDark = !startedDark
  const background = await page.locator('main').evaluate(element => getComputedStyle(element).backgroundColor)
  expect(background).not.toBe('rgb(2, 6, 23)')
  expect(background).not.toBe('rgb(248, 250, 252)')

  await page.goto(appRoute('/auth/login'))
  if (afterToggleDark) {
    await expect(html).toHaveClass(/dark/)
  } else {
    await expect(html).not.toHaveClass(/dark/)
  }

  const loginBackground = await page.locator('body').evaluate(element => getComputedStyle(element).backgroundColor)
  expect(loginBackground).not.toBe('rgb(2, 6, 23)')
})

test('faculty settings theme switch keeps dashboard chrome on semantic colors', async ({ page }) => {
  await signInAsFaculty(page)
  await page.goto(appRoute('/faculty/settings'))

  const darkMode = page.getByRole('switch', { name: 'Dark Mode' })
  const before = await darkMode.getAttribute('aria-checked')
  await darkMode.click()

  if (before === 'true') {
    await expect(darkMode).toHaveAttribute('aria-checked', 'false')
    await expect(page.locator('html')).not.toHaveClass(/dark/)
  } else {
    await expect(darkMode).toHaveAttribute('aria-checked', 'true')
    await expect(page.locator('html')).toHaveClass(/dark/)
  }

  await page.goto(appRoute('/faculty/dashboard'))
  const dashboard = page.locator('main').first()
  await expect(dashboard).toBeVisible()
  const color = await dashboard.evaluate(element => getComputedStyle(element).color)
  const background = await dashboard.evaluate(element => getComputedStyle(element).backgroundColor)
  expect(color).not.toBe(background)
})

test('semantic text color pairs meet WCAG AA contrast in light and dark themes', async ({ page }) => {
  const contrastPairs = [
    { foreground: '--foreground', background: '--background', minimum: 4.5 },
    { foreground: '--foreground', background: '--card', minimum: 4.5 },
    { foreground: '--card-foreground', background: '--card', minimum: 4.5 },
    { foreground: '--popover-foreground', background: '--popover', minimum: 4.5 },
    { foreground: '--primary-foreground', background: '--primary', minimum: 4.5 },
    { foreground: '--secondary-foreground', background: '--secondary', minimum: 4.5 },
    { foreground: '--muted-foreground', background: '--muted', minimum: 4.5 },
    { foreground: '--muted-foreground', background: '--background', minimum: 4.5 },
    { foreground: '--accent-foreground', background: '--accent', minimum: 4.5 },
    { foreground: '--destructive-foreground', background: '--destructive', minimum: 4.5 },
    { foreground: '--success-foreground', background: '--success', minimum: 4.5 },
    { foreground: '--warning-foreground', background: '--warning', minimum: 4.5 },
    { foreground: '--info-foreground', background: '--info', minimum: 4.5 },
    { foreground: '--hero-foreground', background: '--hero', minimum: 4.5 },
    { foreground: '--sidebar-foreground', background: '--sidebar', minimum: 4.5 },
    { foreground: '--sidebar-primary-foreground', background: '--sidebar-primary', minimum: 4.5 },
    { foreground: '--sidebar-accent-foreground', background: '--sidebar-accent', minimum: 4.5 },
    { foreground: '--primary', background: '--background', minimum: 4.5 },
    { foreground: '--destructive', background: '--background', minimum: 4.5 },
    { foreground: '--success', background: '--background', minimum: 4.5 },
    { foreground: '--warning', background: '--background', minimum: 4.5 },
    { foreground: '--info', background: '--background', minimum: 4.5 },
    { foreground: '--border', background: '--background', minimum: 3 },
    { foreground: '--input', background: '--background', minimum: 3 },
    { foreground: '--input', background: '--card', minimum: 3 },
    { foreground: '--ring', background: '--background', minimum: 3 },
    { foreground: '--ring', background: '--card', minimum: 3 },
    { foreground: '--sidebar-border', background: '--sidebar', minimum: 3 },
    { foreground: '--sidebar-ring', background: '--sidebar', minimum: 3 },
    { foreground: '--chart-1', background: '--card', minimum: 3 },
    { foreground: '--chart-2', background: '--card', minimum: 3 },
    { foreground: '--chart-3', background: '--card', minimum: 3 },
    { foreground: '--chart-4', background: '--card', minimum: 3 },
    { foreground: '--chart-5', background: '--card', minimum: 3 },
  ] as const

  await page.goto(appRoute('/'))
  const failures: string[] = []

  for (const mode of ['light', 'dark'] as const) {
    await page.locator('html').evaluate((element, theme) => {
      element.classList.toggle('dark', theme === 'dark')
    }, mode)

    const ratios = await page.evaluate(pairs => {
      const readRgb = (color: string) => {
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 1
        const context = canvas.getContext('2d')
        if (!context || !CSS.supports('color', color)) {
          throw new Error(`Unsupported CSS color: ${color}`)
        }

        context.fillStyle = color
        context.fillRect(0, 0, 1, 1)
        return Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3)
      }

      const luminance = (color: string) => {
        const channels = readRgb(color).map(channel => {
          const value = channel / 255
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
        })

        return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
      }

      const rootStyle = getComputedStyle(document.documentElement)
      return pairs.map(({ foreground, background, minimum }) => {
        const foregroundColor = rootStyle.getPropertyValue(foreground).trim()
        const backgroundColor = rootStyle.getPropertyValue(background).trim()
        const foregroundLuminance = luminance(foregroundColor)
        const backgroundLuminance = luminance(backgroundColor)
        const ratio =
          (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
          (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)

        return { foreground, background, minimum, ratio }
      })
    }, contrastPairs)

    for (const pair of ratios) {
      if (pair.ratio < pair.minimum) {
        failures.push(
          `${mode}: ${pair.foreground} on ${pair.background} is ${pair.ratio.toFixed(2)}:1 (needs ${pair.minimum}:1)`
        )
      }
    }
  }

  expect(failures).toEqual([])
})

test('visible text meets WCAG AA contrast across public, faculty and admin routes', async ({ page }) => {
  test.setTimeout(240_000)

  const publicRoutes = [
    '/',
    '/auth/login',
    '/auth/register',
    '/demo-storage/?bucket=pictures-and-documents&path=demo-faculty-1%2FCertificates%2Fsample-certificate.svg',
  ]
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

  for (const theme of ['light', 'dark'] as const) {
    for (const route of publicRoutes) {
      await page.goto(appRoute(route))
      await setTheme(page, theme)
      const failures = await visibleTextContrastFailures(page)
      expect(failures, `${theme} theme at ${route}`).toEqual([])
    }

    await signInAsFaculty(page)
    for (const route of facultyRoutes) {
      await page.goto(appRoute(route))
      await setTheme(page, theme)
      const failures = await visibleTextContrastFailures(page)
      expect(failures, `${theme} theme at ${route}`).toEqual([])
    }

    await signInAsAdmin(page)
    for (const route of adminRoutes) {
      await page.goto(appRoute(route))
      await setTheme(page, theme)
      const failures = await visibleTextContrastFailures(page)
      expect(failures, `${theme} theme at ${route}`).toEqual([])
    }
  }
})

test('button hover and pressed states retain WCAG AA text contrast', async ({ page }) => {
  test.setTimeout(240_000)

  const auditButtonStates = async (theme: 'light' | 'dark', route: string) => {
    await page.goto(appRoute(route))
    await setTheme(page, theme)
    const controls = page.locator(
      'button:visible:not(:disabled):not([aria-disabled="true"]), a[data-slot="button"]:visible:not([aria-disabled="true"])'
    )

    for (let index = 0; index < await controls.count(); index += 1) {
      const control = controls.nth(index)
      const label = (await control.innerText()).trim() || `button ${index + 1}`
      await control.hover()
      expect(
        await visibleTextContrastFailures(page, 'button:hover, a[data-slot="button"]:hover'),
        `${theme} hover state for ${route} / ${label}`
      ).toEqual([])

      await page.mouse.down()
      await page.waitForTimeout(250)
      expect(
        await visibleTextContrastFailures(page, 'button:active, a[data-slot="button"]:active'),
        `${theme} pressed state for ${route} / ${label}`
      ).toEqual([])
      const openMenu = page.locator('[role="menu"]:visible')
      if (await openMenu.count()) {
        expect(
          await visibleTextContrastFailures(page, '[role="menu"]'),
          `${theme} menu opened by ${route} / ${label}`
        ).toEqual([])
      }
      await page.mouse.move(0, 0)
      await page.mouse.up()
      await page.keyboard.press('Escape')
    }
  }

  for (const theme of ['light', 'dark'] as const) {
    for (const route of ['/', '/auth/login', '/auth/register']) {
      await auditButtonStates(theme, route)
    }
  }

  await signInAsFaculty(page)
  for (const theme of ['light', 'dark'] as const) {
    for (const route of [
      '/faculty/dashboard',
      '/faculty/profile',
      '/faculty/uploaded',
      '/faculty/settings',
    ]) {
      await auditButtonStates(theme, route)
    }
  }

  await page.evaluate(() => localStorage.removeItem('smart-profile-demo-state-v1'))
  await signInAsAdmin(page)
  for (const theme of ['light', 'dark'] as const) {
    for (const route of [
      '/admin/dashboard',
      '/admin/accounts',
      '/admin/approvals',
      '/admin/audit-logs',
      '/admin/reports',
      '/admin/settings',
      '/admin/help',
    ]) {
      await auditButtonStates(theme, route)
    }
  }
})
