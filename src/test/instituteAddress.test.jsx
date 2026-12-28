// @vitest-environment-options { "url": "http://abc.localhost:5173/" }
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { AuthContext } from '@/context/AuthContext'
import { apiBaseUrl } from '@/lib/address'
import '@/lib/i18n'
import AppRoutes from '@/routes/AppRoutes'
import { loginPath, rememberLogin } from '@/routes/navigation'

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

test('someone whose login ended returns to their institute login', () => {
  rememberLogin('abc')
  open('/owner/staff')
  expect(screen.getByText('Institute: abc')).toBeInTheDocument()
  localStorage.clear()
})

test('login checks the form, then shows the reason when it is refused', async () => {
  const login = vi.fn().mockRejectedValue({ code: 'ACCOUNT_LOCKED' })
  open('/', { login })
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
  expect(await screen.findAllByText('Fill in this field')).toHaveLength(2)
  expect(login).not.toHaveBeenCalled()

  await userEvent.type(screen.getByLabelText('Username'), 'a@b.lk')
  await userEvent.type(screen.getByLabelText('Password'), 'secret')
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
  expect(await screen.findByText(/try again in 15 minutes/i)).toBeInTheDocument()
  expect(login).toHaveBeenCalledWith({ username: 'a@b.lk', password: 'secret', instituteCode: 'abc' })
})

test('platform pages are not available on an institute address', () => {
  open('/platform/login')
  expect(screen.getByText('This page does not exist')).toBeInTheDocument()
})

test('the login path has no code on the institute\'s own address', () => {
  expect(loginPath('abc')).toBe('/login')
  expect(loginPath('xyz')).toBe('/i/xyz/login')
  expect(apiBaseUrl()).toBe('http://abc.localhost:8080/api/v1')
})
