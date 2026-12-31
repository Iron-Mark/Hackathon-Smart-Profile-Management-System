import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from 'next-themes'
import Landing from '../pages/landing'

test('renders Landing page with title', () => {
  render(
    <ThemeProvider attribute="class" defaultTheme="light">
      <BrowserRouter>
        <Landing />
      </BrowserRouter>
    </ThemeProvider>
  )
  
  expect(screen.getByText(/CCIS Smart Faculty Profile Management System/i)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Register' })).toBeInTheDocument()
  expect(
    screen.getByRole('button', { name: 'Is this connected to official university records?' })
  ).toHaveAttribute('aria-expanded', 'false')
  expect(screen.queryByText(/This public site stores showcase data in your browser/)).not.toBeInTheDocument()
  expect(screen.queryByText('Seeded roles')).not.toBeInTheDocument()
  expect(screen.queryByText('Sample credential types')).not.toBeInTheDocument()
  expect(screen.queryByText('Private services required')).not.toBeInTheDocument()
})
