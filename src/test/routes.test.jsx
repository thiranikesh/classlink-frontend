import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { AuthContext } from '@/context/AuthContext'
import '@/lib/i18n'
import { instituteUrl } from '@/lib/address'
import AppRoutes from '@/routes/AppRoutes'

vi.mock('@/lib/address', async (original) => ({ ...(await original()), instituteUrl: vi.fn(() => '#moved') }))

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

test('the home page opens the login page, which moves to the institute address', async () => {
  open('/')
  expect(screen.queryByLabelText('Institute code')).not.toBeInTheDocument()
  await userEvent.click(screen.getAllByRole('link', { name: 'Log in' })[0])
  await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
  expect(await screen.findByText('Fill in this field')).toBeInTheDocument()
  expect(instituteUrl).not.toHaveBeenCalled()

  await userEvent.type(screen.getByLabelText('Institute code'), ' SipWin ')
  await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
  expect(await screen.findByText('Loading')).toBeInTheDocument()
  expect(instituteUrl).toHaveBeenCalledWith('sipwin', '/login')
})

test('an old login link moves to the institute address', () => {
  open('/i/abc/login')
  expect(instituteUrl).toHaveBeenCalledWith('abc', '/login')
})

test('someone already logged in skips the login page', async () => {
  open('/login', { user: { role: 'PARENT', fullName: 'Kamala', instituteCode: 'abc', instituteName: 'ABC' } })
  expect(await screen.findByRole('heading', { name: 'Welcome, Kamala' })).toBeInTheDocument()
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
