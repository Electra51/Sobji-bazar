import { render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import App from './App'

afterEach(() => {
  vi.unstubAllGlobals()
})

test('renders the home page', () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({ json: () => Promise.resolve([]) }))
  )

  render(<App />)

  expect(screen.getByText('SOBJI BAZAR')).toBeTruthy()
  expect(screen.getByText('Trendy Products')).toBeTruthy()
})
