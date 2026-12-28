import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { AuthContext } from '@/context/AuthContext'
import '@/lib/i18n'
import AppRoutes from '@/routes/AppRoutes'

vi.mock('@/api/sessionApi', () => ({ getChildren: () => Promise.resolve([]), getWeek: () => Promise.resolve([]) }))

function open(path, auth) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <AuthContext value={{ user: null, loading: false, changeLanguage: vi.fn(), ...auth }}>
          <AppRoutes />
        </AuthContext>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

test('protected pages need a login', () => {
  open('/owner/staff')
  expect(screen.getByRole('heading', { name: /run your tuition institute/i })).toBeInTheDocument()
})

test('a user with another role is sent to their own page', async () => {
  open('/owner/settings', { user: { role: 'PARENT', fullName: 'Kamala', instituteCode: 'abc', instituteName: 'ABC' } })
  expect(await screen.findByRole('heading', { name: 'Welcome, Kamala' })).toBeInTheDocument()
  expect(screen.queryByText('Settings')).not.toBeInTheDocument()
})

test('the institute code becomes the address only when it is a real code', () => {
  open('/i/evil.example%2F/login')
  expect(screen.getByText('This page does not exist')).toBeInTheDocument()
})
