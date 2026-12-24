import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { AuthContext } from '@/context/AuthContext'
import '@/lib/i18n'
import AppRoutes from '@/routes/AppRoutes'
import { rememberLogin } from '@/routes/navigation'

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

test('someone whose login ended returns to their institute login', () => {
  rememberLogin('abc')
  open('/owner/staff')
  expect(screen.getByText('Institute: abc')).toBeInTheDocument()
  localStorage.clear()
})

test('a user with another role is sent to their own page', () => {
  open('/owner/settings', { user: { role: 'PARENT', fullName: 'Kamala', instituteCode: 'abc', instituteName: 'ABC' } })
  expect(screen.getByRole('heading', { name: 'Welcome, Kamala' })).toBeInTheDocument()
  expect(screen.queryByText('Settings')).not.toBeInTheDocument()
})

test('login checks the form, then shows the reason when it is refused', async () => {
  const login = vi.fn().mockRejectedValue({ code: 'ACCOUNT_LOCKED' })
  open('/i/abc/login', { login })
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
  expect(await screen.findAllByText('Fill in this field')).toHaveLength(2)
  expect(login).not.toHaveBeenCalled()

  await userEvent.type(screen.getByLabelText('Username'), 'a@b.lk')
  await userEvent.type(screen.getByLabelText('Password'), 'secret')
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
  expect(await screen.findByText(/try again in 15 minutes/i)).toBeInTheDocument()
  expect(login).toHaveBeenCalledWith({ username: 'a@b.lk', password: 'secret', instituteCode: 'abc' })
})
