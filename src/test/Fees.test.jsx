import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import * as classApi from '@/api/classApi'
import * as feeApi from '@/api/feeApi'
import * as sessionApi from '@/api/sessionApi'
import * as studentApi from '@/api/studentApi'
import { AuthContext } from '@/context/AuthContext'
import '@/lib/i18n'
import AppRoutes from '@/routes/AppRoutes'
import { today } from '@/validation/studentSchemas'

vi.mock('@/api/classApi')
vi.mock('@/api/feeApi')
vi.mock('@/api/sessionApi')
vi.mock('@/api/studentApi')
vi.mock('@/api/conversationApi', () => ({ getUnread: () => Promise.resolve({ unread: 0 }) }))

const fee = (id, more) => ({ id, studentId: 5, studentNo: 'ABC-00005', studentName: 'Nimal Perera', classId: 7, className: 'Maths 10', month: '2026-12', amount: 2000, paid: 0, waived: 0, balance: 2000, dueDate: '2026-12-10', status: 'UNPAID', ...more })
const DECEMBER = fee(1, { paid: 500, balance: 1500, status: 'OVERDUE' })
const NOVEMBER = fee(2, { month: '2026-11', className: 'Science 10', amount: 1000.5, balance: 1000.5 })
const page = (...items) => ({ items, page: 0, totalPages: 1, totalItems: items.length })
const PAYMENT = { id: 9, receiptNo: 42, studentNo: 'ABC-00005', studentName: 'Nimal Perera', amount: 2500.5, method: 'CASH', receivedBy: 'Kumari', receivedAt: '2026-12-29T05:00:00Z', voided: false }
const RECEIPT = { payment: PAYMENT, reference: null, voidReason: null, items: [{ className: 'Maths 10', month: '2026-12', amount: 1500 }, { className: 'Science 10', month: '2026-11', amount: 1000.5 }], instituteName: 'ABC Institute', instituteAddress: 'Colombo', institutePhone: '+94112345678', footer: 'Thank you', hasLogo: false }

beforeEach(() => {
  vi.resetAllMocks()
  classApi.findClasses.mockResolvedValue(page({ id: 7, name: 'Maths 10' }))
  feeApi.findFees.mockImplementation(({ studentId }) => Promise.resolve(studentId ? page(DECEMBER, NOVEMBER) : page(DECEMBER, fee(3, { studentName: 'Amara Dias', balance: 0, paid: 2000, status: 'PAID' }))))
  feeApi.getFeeSummary.mockResolvedValue({ billed: 4000, collected: 2500, waived: 0, outstanding: 1500 })
  feeApi.recordPayment.mockResolvedValue(RECEIPT)
  feeApi.getReceipt.mockResolvedValue(RECEIPT)
  feeApi.getMyReceipt.mockResolvedValue(RECEIPT)
  feeApi.getMyFees.mockResolvedValue(page(DECEMBER, NOVEMBER))
  feeApi.getMyPayments.mockResolvedValue(page(PAYMENT))
  sessionApi.getChildren.mockResolvedValue([{ id: 5, fullName: 'Nimal' }, { id: 6, fullName: 'Amara' }])
  studentApi.findStudents.mockResolvedValue(page({ id: 8, studentNo: 'ABC-00008', fullName: 'Sunil Silva', grade: 10 }))
})

function open(path, role = 'OFFICE') {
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

test('the list shows this month, and only unpaid fees can be paid', async () => {
  open('/office/fees')
  const row = within((await screen.findByText('Nimal Perera', {}, { timeout: 5000 })).closest('tr'))
  expect(row.getByText('Rs. 1,500.00')).toBeInTheDocument()
  expect(row.getByText('Overdue')).toBeInTheDocument()
  expect(await screen.findByText('Rs. 4,000.00')).toBeInTheDocument()
  expect(feeApi.findFees).toHaveBeenCalledWith(expect.objectContaining({ month: today().slice(0, 7) }))
  const paid = within(screen.getByText('Amara Dias').closest('tr'))
  expect(paid.queryByRole('button')).not.toBeInTheDocument()
})

test('a payment starts with the chosen fee, can add others, and opens the receipt', async () => {
  open('/office/fees')
  await userEvent.click((await screen.findAllByRole('button', { name: 'Record a payment for Nimal Perera, Maths 10' }))[0])
  const maths = await screen.findByLabelText('Amount for Maths 10, December 2026')
  await waitFor(() => expect(maths).toHaveValue('1500'))
  const science = screen.getByLabelText('Amount for Science 10, November 2026')
  expect(science).toHaveValue('')

  await userEvent.type(science, '1000.51')
  await userEvent.click(screen.getByRole('button', { name: 'Record Rs. 2,500.51' }))
  expect(await screen.findByText('This is more than what is left to pay')).toBeInTheDocument()
  expect(feeApi.recordPayment).not.toHaveBeenCalled()

  await userEvent.type(science, '{Backspace}')
  await userEvent.click(screen.getByRole('button', { name: 'Record Rs. 2,500.50' }))
  expect(await screen.findByRole('heading', { name: 'Receipt 000042' })).toBeInTheDocument()
  const [{ key, ...sent }] = feeApi.recordPayment.mock.calls[0]
  expect(key).toMatch(/^[0-9a-f-]{36}$/)
  expect(sent).toEqual({ studentId: 5, method: 'CASH', reference: null, items: [{ feeRecordId: 2, amount: 1000.5 }, { feeRecordId: 1, amount: 1500 }] })
  expect(screen.getByText('Rs. 2,500.50')).toBeInTheDocument()
})

test('a payment can start with any student, and a repeated try keeps its key', async () => {
  feeApi.recordPayment.mockRejectedValueOnce(Object.assign(new Error(), { code: 'PAYMENT_EXCEEDS_BALANCE' }))
  open('/owner/fees', 'OWNER')
  await userEvent.click(await screen.findByRole('button', { name: 'Record payment' }))
  const dialog = within(screen.getByRole('dialog'))
  await userEvent.click(dialog.getByRole('button', { name: 'Record payment' }))
  expect(await dialog.findByText('Choose a student')).toBeInTheDocument()
  await userEvent.click(await dialog.findByText('Sunil Silva'))
  await userEvent.click(await dialog.findByRole('button', { name: 'Record Rs. 2,500.50' }))
  expect(await dialog.findByText(/more than what is left to pay/)).toBeInTheDocument()
  await userEvent.click(dialog.getByRole('button', { name: 'Record Rs. 2,500.50' }))
  await screen.findByRole('heading', { name: 'Receipt 000042' })
  const [first, second] = feeApi.recordPayment.mock.calls.map(([values]) => values)
  expect(first.key).toBe(second.key)
  expect(first.studentId).toBe(8)
})

test('a waiver needs a reason', async () => {
  feeApi.waiveFee.mockResolvedValue({})
  open('/office/fees')
  await userEvent.click((await screen.findAllByRole('button', { name: 'Waive the fee of Nimal Perera, Maths 10' }))[0])
  const dialog = within(screen.getByRole('dialog'))
  await userEvent.click(dialog.getByRole('button', { name: 'Waive fee' }))
  expect(await dialog.findByText('Fill in this field')).toBeInTheDocument()
  await userEvent.type(dialog.getByLabelText('Reason'), 'Hardship')
  await userEvent.click(dialog.getByRole('button', { name: 'Waive fee' }))
  await waitFor(() => expect(feeApi.waiveFee.mock.calls[0][0]).toEqual({ id: 1, amount: 1500, balance: 1500, reason: 'Hardship' }))
})

test('staff can void a payment, and the receipt then says so', async () => {
  feeApi.voidPayment.mockImplementation(() => {
    feeApi.getReceipt.mockResolvedValue({ ...RECEIPT, payment: { ...PAYMENT, voided: true }, voidReason: 'Wrong student' })
    return Promise.resolve({})
  })
  open('/office/fees/receipts/9')
  await userEvent.click(await screen.findByRole('button', { name: 'Mark as void' }))
  const dialog = within(screen.getByRole('dialog'))
  await userEvent.type(dialog.getByLabelText('Reason'), 'Wrong student')
  await userEvent.click(dialog.getByRole('button', { name: 'Mark as void' }))
  expect(await screen.findByText('This payment is void. Reason: Wrong student')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Mark as void' })).not.toBeInTheDocument()
  expect(screen.getByText('(VOID)')).toBeInTheDocument()
})

test('a parent sees the fees and receipts of the chosen child, and cannot change them', async () => {
  open('/parent/fees', 'PARENT')
  expect(await screen.findByText('Rs. 2,500.50', { selector: 'p' })).toBeInTheDocument()
  expect(feeApi.getMyFees).toHaveBeenLastCalledWith({ studentId: 5, size: 100 })
  await userEvent.click(screen.getByRole('button', { name: 'Amara' }))
  await waitFor(() => expect(feeApi.getMyPayments).toHaveBeenLastCalledWith({ studentId: 6, page: 0 }))
  await userEvent.click(await screen.findByRole('link', { name: /Receipt 000042/ }))
  expect(await screen.findByRole('heading', { name: 'Receipt 000042' })).toBeInTheDocument()
  expect(feeApi.getMyReceipt).toHaveBeenCalledWith('9')
  expect(screen.queryByRole('button', { name: 'Mark as void' })).not.toBeInTheDocument()
})
