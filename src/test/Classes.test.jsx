import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import * as classApi from '@/api/classApi'
import * as materialApi from '@/api/materialApi'
import * as sessionApi from '@/api/sessionApi'
import * as staffApi from '@/api/staffApi'
import * as studentApi from '@/api/studentApi'
import { AuthContext } from '@/context/AuthContext'
import '@/lib/i18n'
import ClassDetails from '@/pages/office/ClassDetails'
import Classes from '@/pages/office/Classes'
import { today } from '@/validation/studentSchemas'

vi.mock('@/api/classApi')
vi.mock('@/api/materialApi')
vi.mock('@/api/sessionApi')
vi.mock('@/api/staffApi')
vi.mock('@/api/studentApi')

const SLOT = { id: 3, dayOfWeek: 2, startTime: '16:00:00', endTime: '18:00:00', hallId: 4, hallName: 'Hall A', hallCapacity: 20, validFrom: '2026-01-06', validTo: null }
const MATHS = {
  id: 7, version: 1, name: 'Maths 10', subject: 'Mathematics', grade: 10, medium: 'ENGLISH', teacherId: 2, teacherName: 'Sunil Silva',
  monthlyFee: 2500.5, capacity: 30, enrolled: 1, startDate: '2026-01-05', status: 'ACTIVE', slots: [SLOT],
}
const SESSION = {
  id: 1, version: 0, classId: 7, className: 'Maths 10', capacity: 30, startsAt: '2099-12-29T16:00:00', endsAt: '2099-12-29T18:00:00', hallId: 4, hallName: 'Hall A', status: 'SCHEDULED',
}
const page = (...items) => ({ items, page: 0, totalPages: 1 })
const refusal = (code, details) => Object.assign(new Error(code), { isApiError: true, status: 409, code, details })
const CLASH = { className: 'Science 10', hall: 'Hall A', day: 2, start: '17:00', end: '19:00' }

beforeEach(() => {
  vi.resetAllMocks()
  classApi.findClasses.mockResolvedValue(page(MATHS))
  classApi.getClass.mockResolvedValue(MATHS)
  classApi.findHalls.mockResolvedValue(page({ id: 4, version: 0, name: 'Hall A', capacity: 20 }))
  classApi.findSessions.mockResolvedValue(page(SESSION))
  classApi.findEnrolments.mockResolvedValue(page({ id: 11, studentId: 5, studentNo: 'ABC-00001', studentName: 'Nimal Perera', grade: 10, startDate: '2026-02-01', endDate: null }))
  materialApi.findMaterials.mockResolvedValue(page())
  staffApi.findStaff.mockResolvedValue(page({ id: 2, fullName: 'Sunil Silva', status: 'ACTIVE' }))
  studentApi.findStudents.mockResolvedValue(page({ id: 6, studentNo: 'ABC-00002', fullName: 'Amara Dias', grade: 10 }))
})

function open(path) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <AuthContext value={{ user: { role: 'OFFICE' } }}>
          <Routes>
            <Route path="/office/classes" element={<Classes />} />
            <Route path="/office/classes/:id" element={<ClassDetails />} />
          </Routes>
        </AuthContext>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

test('the list links to the class page, and the class page links back', async () => {
  open('/office/classes')
  const row = within((await screen.findByText('Maths 10')).closest('tr'))
  expect(row.getByText('Rs. 2,500.50')).toBeInTheDocument()
  expect(row.getByText('Tuesday, 4:00 pm – 6:00 pm')).toBeInTheDocument()
  await userEvent.click(row.getByRole('link', { name: 'Maths 10' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Maths 10' })).toBeInTheDocument()
  expect(await screen.findByText('29 Dec 2099')).toBeInTheDocument()
  expect(await screen.findByText('Nimal Perera')).toBeInTheDocument()
  expect(await screen.findByText('No materials yet')).toBeInTheDocument()
  // The office may look at materials, but only the owner and the teacher add them.
  expect(screen.queryByRole('button', { name: 'Add material' })).not.toBeInTheDocument()
  expect(screen.getByText('Hall A has 20 seats, but this class allows 30 students.')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('link', { name: 'Classes' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Classes' })).toBeInTheDocument()
})

test('a class is edited from the list, which shows its hall', async () => {
  classApi.updateClass.mockResolvedValue(MATHS)
  open('/office/classes')
  const row = within((await screen.findByText('Maths 10')).closest('tr'))
  expect(row.getAllByText('Hall A').length).toBeGreaterThan(0)
  await userEvent.click(row.getByRole('button', { name: 'Edit Maths 10' }))
  const dialog = within(await screen.findByRole('dialog'))
  fireEvent.change(dialog.getByLabelText('Class name'), { target: { value: 'Maths 10 A' } })
  await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))
  await waitFor(() => expect(classApi.updateClass).toHaveBeenCalled())
  expect(classApi.updateClass.mock.calls[0][0]).toMatchObject({ id: 7, version: 1, name: 'Maths 10 A', monthlyFee: 2500.5, status: 'ACTIVE' })
  expect(await screen.findByRole('heading', { level: 1, name: 'Classes' })).toBeInTheDocument()
})

test('a hall clash names the other class', async () => {
  classApi.changeSlot.mockRejectedValue(refusal('HALL_BUSY', CLASH))
  open('/office/classes/7')
  await userEvent.click(await screen.findByRole('button', { name: 'Change Tuesday, 4:00 pm – 6:00 pm' }))
  const dialog = within(screen.getByRole('dialog'))
  fireEvent.change(dialog.getByLabelText('Ends at'), { target: { value: '15:00' } })
  await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))
  expect(await dialog.findByText('This must be after the start time')).toBeInTheDocument()
  expect(classApi.changeSlot).not.toHaveBeenCalled()

  fireEvent.change(dialog.getByLabelText('Ends at'), { target: { value: '18:30' } })
  await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))
  expect(await dialog.findByText('Hall A is already used by Science 10 on Tuesday, 5:00 pm to 7:00 pm.')).toBeInTheDocument()
  expect(classApi.changeSlot.mock.calls[0][0]).toEqual({ classId: 7, slotId: 3, dayOfWeek: 2, startTime: '16:00', endTime: '18:30', hallId: 4, from: today() })
})

test('an overlap is a warning that can be accepted', async () => {
  classApi.enrol.mockRejectedValueOnce(refusal('TIMETABLE_OVERLAP', CLASH)).mockResolvedValue({ id: 12 })
  open('/office/classes/7')
  await userEvent.click(await screen.findByRole('button', { name: 'Add student to class' }))
  const dialog = within(screen.getByRole('dialog'))
  await userEvent.click(await dialog.findByRole('button', { name: /Amara Dias/ }))
  await userEvent.click(dialog.getByRole('button', { name: 'Add student to class' }))
  expect(await dialog.findByText(/This overlaps Science 10 on Tuesday/)).toBeInTheDocument()
  await userEvent.click(dialog.getByRole('button', { name: 'Add anyway' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(classApi.enrol.mock.calls.map(([values]) => [values.studentId, values.allowOverlap])).toEqual([[6, false], [6, true]])
})

test('a student is removed from a chosen date', async () => {
  classApi.endEnrolment.mockResolvedValue({ id: 11 })
  open('/office/classes/7')
  await userEvent.click(await screen.findByRole('button', { name: 'Remove Nimal Perera from class' }))
  await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Remove from class' }))
  await waitFor(() => expect(classApi.endEnrolment).toHaveBeenCalled())
  expect(classApi.endEnrolment.mock.calls[0][0]).toEqual({ classId: 7, enrolmentId: 11, endDate: today() })
})

test('closing a class warns first and keeps its other details', async () => {
  classApi.updateClass.mockResolvedValue({ ...MATHS, status: 'INACTIVE' })
  open('/office/classes/7')
  await userEvent.click(await screen.findByRole('button', { name: 'Edit class' }))
  const dialog = within(screen.getByRole('dialog'))
  await userEvent.click(dialog.getByRole('switch'))
  expect(await dialog.findByText(/ends all its weekly times and enrolments today/)).toBeInTheDocument()
  await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))
  await waitFor(() => expect(classApi.updateClass).toHaveBeenCalled())
  expect(classApi.updateClass.mock.calls[0][0]).toMatchObject({ id: 7, version: 1, status: 'INACTIVE', teacherId: 2, monthlyFee: 2500.5, grade: 10 })
})

test('cancelling shows the SMS first, and a new reason needs a new look', async () => {
  sessionApi.previewChange.mockResolvedValue({ messages: 3, parts: 5, text: 'Maths 10 is cancelled' })
  sessionApi.changeSession.mockResolvedValue({ ...SESSION, status: 'CANCELLED' })
  open('/office/classes/7')
  await userEvent.click(await screen.findByRole('button', { name: 'Change Maths 10, 29 Dec 2099, 4:00 pm' }))
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Cancel class' }))
  const dialog = within(await screen.findByRole('dialog'))
  await userEvent.type(dialog.getByLabelText('Reason'), 'Ill')
  await userEvent.click(dialog.getByRole('button', { name: 'Continue' }))
  expect(await dialog.findByText('3 messages will be sent (5 SMS)')).toBeInTheDocument()
  expect(dialog.getByText('Maths 10 is cancelled')).toBeInTheDocument()
  expect(sessionApi.changeSession).not.toHaveBeenCalled()

  await userEvent.type(dialog.getByLabelText('Reason'), 'ness')
  expect(dialog.queryByText('Maths 10 is cancelled')).not.toBeInTheDocument()
  await userEvent.click(dialog.getByRole('button', { name: 'Continue' }))
  await userEvent.click(await dialog.findByRole('button', { name: 'Cancel class and send SMS' }))
  await waitFor(() => expect(sessionApi.changeSession).toHaveBeenCalled())
  expect(sessionApi.changeSession.mock.calls[0][0]).toEqual({ id: 1, version: 0, action: 'cancel', reason: 'Illness' })
})

test('a class that cannot be loaded shows why', async () => {
  classApi.getClass.mockRejectedValue(refusal('CLASS_NOT_FOUND'))
  open('/office/classes/99')
  expect(await screen.findByText('This class was not found.')).toBeInTheDocument()
})
