import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import * as studentApi from '@/api/studentApi'
import '@/lib/i18n'
import Students from '@/pages/office/Students'
import { isAdult } from '@/validation/studentSchemas'

vi.mock('@/api/studentApi')

const NIMAL = {
  id: 5, version: 2, studentNo: 'ABC-00001', fullName: 'Nimal Perera', dateOfBirth: '2012-05-14', gender: null, school: 'Royal College',
  grade: 10, address: 'Colombo', mobile: null, status: 'ACTIVE', passwordSet: true,
  parents: [{ id: 9, fullName: 'Kamala Perera', mobile: '+94771234567', relationship: 'MOTHER', primary: true, passwordSet: false }],
}

beforeEach(() => {
  vi.resetAllMocks()
  studentApi.findStudents.mockResolvedValue({ items: [NIMAL], page: 0, totalPages: 1 })
  studentApi.findParent.mockResolvedValue({ id: 9, fullName: 'Kamala Perera', mobile: '+94771234567' })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Students />
    </QueryClientProvider>,
  )
})

test('editing a student keeps their parents and version', async () => {
  studentApi.updateStudent.mockResolvedValue(NIMAL)
  await userEvent.click(await screen.findByRole('button', { name: 'Edit Nimal Perera' }))
  const dialog = within(screen.getByRole('dialog'))
  await userEvent.click(dialog.getByRole('switch'))
  await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))
  await waitFor(() => expect(studentApi.updateStudent).toHaveBeenCalled())
  expect(studentApi.updateStudent.mock.calls[0][0]).toMatchObject({
    id: 5, version: 2, status: 'INACTIVE', grade: 10, gender: null, mobile: null, parents: [{ id: 9, primary: true }],
  })
})

test('the form is checked, and a known mobile offers the registered parent', async () => {
  await userEvent.click(await screen.findByRole('button', { name: 'Add student' }))
  const dialog = within(screen.getByRole('dialog'))
  await userEvent.click(dialog.getByRole('button', { name: 'Add student' }))
  expect((await dialog.findAllByText('Fill in this field')).length).toBeGreaterThan(4)
  expect(dialog.getByText('Consent is needed to register a student')).toBeInTheDocument()
  expect(studentApi.createStudent).not.toHaveBeenCalled()

  await userEvent.type(dialog.getByLabelText('Mobile number'), '0771234567')
  await userEvent.click(await dialog.findByRole('button', { name: 'Link this parent' }))
  expect(await dialog.findByText('Kamala Perera is already registered and will be linked.')).toBeInTheDocument()
  expect(dialog.getAllByLabelText('Full name')[1]).toHaveValue('Kamala Perera')
})

test('the list shows who has not set a password', async () => {
  const row = within((await screen.findByText('Nimal Perera')).closest('tr'))
  expect(row.getAllByText('Password not set')).toHaveLength(1)
})

test('a new login has a language, but a registered parent keeps their own', async () => {
  await userEvent.click(await screen.findByRole('button', { name: 'Add student' }))
  const dialog = within(screen.getByRole('dialog'))
  expect(dialog.getAllByLabelText('Language for login and SMS')).toHaveLength(2)
  await userEvent.type(dialog.getByLabelText('Mobile number'), '0771234567')
  await dialog.findByRole('button', { name: 'Link this parent' })
  expect(dialog.getAllByLabelText('Language for login and SMS')).toHaveLength(1)
})

test('students are adults from their 18th birthday', () => {
  vi.useFakeTimers({ now: new Date('2026-12-28T06:00:00Z'), toFake: ['Date'] })
  expect(isAdult('2008-12-28')).toBe(true)
  expect(isAdult('2008-12-29')).toBe(false)
  vi.useRealTimers()
})
