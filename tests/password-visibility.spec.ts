import { expect, test } from '@playwright/test'
import { appRoute } from './helpers'

test('login and registration password controls preserve show and hide behavior', async ({ page }) => {
  await page.goto(appRoute('/auth/login'))

  const loginPassword = page.locator('#password')
  await expect(loginPassword).toHaveAttribute('type', 'password')
  await page.getByRole('button', { name: 'Show password' }).click()
  await expect(loginPassword).toHaveAttribute('type', 'text')
  await page.getByRole('button', { name: 'Hide password' }).click()
  await expect(loginPassword).toHaveAttribute('type', 'password')

  await page.goto(appRoute('/auth/register'))

  const registrationPassword = page.locator('#password')
  const confirmPassword = page.locator('#confirm-password')

  await page.getByRole('button', { name: 'Show password' }).click()
  await expect(registrationPassword).toHaveAttribute('type', 'text')
  await expect(confirmPassword).toHaveAttribute('type', 'password')

  await page.getByRole('button', { name: 'Show confirm password' }).click()
  await expect(confirmPassword).toHaveAttribute('type', 'text')

  await page.getByRole('button', { name: 'Hide password' }).click()
  await page.getByRole('button', { name: 'Hide confirm password' }).click()
  await expect(registrationPassword).toHaveAttribute('type', 'password')
  await expect(confirmPassword).toHaveAttribute('type', 'password')
})
