import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import * as smsApi from '@/api/smsApi'
import { AuthContext } from '@/context/AuthContext'
import '@/lib/i18n'
import AppRoutes from '@/routes/AppRoutes'

vi.mock('@/api/smsApi')
vi.mock('@/api/conversationApi', () => ({ getUnread: () => Promise.resolve({ unread: 0 }) }))

const page = (...items) => ({ items, page: 0, totalPages: 1, totalItems: items.length })
const ARRIVED = { id: 2, type: 'STUDENT_ARRIVED', recipient: '+94700000001', text: 'ABC: Kasun arrived for Maths at 3.22 pm.', status: 'SENT', time: '2026-12-30T09:52:00Z', failureReason: null }
const CODE = { id: 1, type: 'ACCOUNT_CODE', recipient: '+94700000002', text: null, status: 'QUEUED', time: '2026-12-30T09:50:00Z', failureReason: null }

beforeEach(() => {
  vi.resetAllMocks()
  smsApi.findSms.mockResolvedValue(page(ARRIVED, CODE))
})

function open(path, role) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <AuthContext value={{ user: { role, fullName: 'Kumari', instituteCode: 'abc', instituteName: 'ABC' }, loading: false }}>
          <AppRoutes />
        </AuthContext>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

test.each([['OWNER', '/owner/sms'], ['OFFICE', '/office/sms']])('%s sees the messages, but not a login code', async (role, path) => {
  open(path, role)
  expect(await screen.findByText(ARRIVED.text, {}, { timeout: 5000 })).toBeInTheDocument()
  expect(screen.getByText('Login code. Its text is hidden.')).toBeInTheDocument()
  expect(screen.getAllByText('Waiting').length).toBeGreaterThan(0)
  expect(screen.getAllByRole('link', { name: 'SMS messages' })[0]).toHaveAttribute('href', path)
})

test('the number is searched, and an empty answer says so', async () => {
  open('/office/sms', 'OFFICE')
  await screen.findByText(ARRIVED.text, {}, { timeout: 5000 })
  smsApi.findSms.mockResolvedValue(page())
  await userEvent.type(screen.getByRole('searchbox', { name: 'Search by mobile number' }), '0771')
  expect(await screen.findByText('No matches')).toBeInTheDocument()
  await waitFor(() => expect(smsApi.findSms).toHaveBeenLastCalledWith({ page: 0, mobile: '0771', status: undefined }))
})
