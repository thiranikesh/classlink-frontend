import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import * as classApi from '@/api/classApi'
import * as examApi from '@/api/examApi'
import * as sessionApi from '@/api/sessionApi'
import * as testApi from '@/api/testApi'
import { AuthContext } from '@/context/AuthContext'
import '@/lib/i18n'
import { addDays, weekStart } from '@/lib/timetable'
import Timetable from '@/pages/shared/Timetable'
import { today } from '@/validation/studentSchemas'

vi.mock('@/api/classApi')
vi.mock('@/api/examApi')
vi.mock('@/api/sessionApi')
vi.mock('@/api/testApi')

const MONDAY = weekStart(today())
const NEXT = addDays(MONDAY, 7)
const session = (id, date, more) => ({
  id, version: 0, classId: 7, className: 'Maths 10', teacherName: 'Sunil Silva', capacity: 30, startsAt: `${date}T16:00:00`, endsAt: `${date}T18:00:00`,
  hallId: 4, hallName: 'Hall A', status: 'SCHEDULED', reason: null, originalStartsAt: null, ...more,
})

beforeEach(() => {
  vi.resetAllMocks()
  testApi.findTests.mockResolvedValue({ items: [], page: 0, totalPages: 1 })
  testApi.findMyTests.mockResolvedValue({ items: [], page: 0, totalPages: 1 })
  sessionApi.getWeek.mockImplementation(({ from }) =>
    Promise.resolve(
      from === NEXT
        ? [
            session(1, addDays(NEXT, 1), { className: 'Science 10', status: 'CANCELLED', reason: 'Teacher is ill' }),
            session(2, addDays(NEXT, 3), {
              status: 'MOVED', reason: 'Exam', originalStartsAt: `${NEXT}T10:00:00`, originalEndsAt: `${NEXT}T12:00:00`, originalHallName: 'Hall B',
            }),
          ]
        : [],
    ),
  )
  examApi.getResults.mockResolvedValue({ items: [], page: 0, totalPages: 0 })
  sessionApi.getChildren.mockResolvedValue([{ id: 5, fullName: 'Amara' }, { id: 6, fullName: 'Nimal' }])
  classApi.findHalls.mockResolvedValue({ items: [{ id: 4, name: 'Hall A', capacity: 20 }], page: 0, totalPages: 1 })
})

function open(role) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <AuthContext value={{ user: { role, fullName: 'Kamala' } }}>
        <MemoryRouter>
          <Timetable />
        </MemoryRouter>
      </AuthContext>
    </QueryClientProvider>,
  )
}

test('cancelled and moved classes are clearly marked, and students cannot change them', async () => {
  open('STUDENT')
  expect(await screen.findByText('No classes this week')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Next week' }))
  const cancelled = within((await screen.findByText('Science 10')).closest('li'))
  expect(cancelled.getByText('Cancelled')).toBeInTheDocument()
  expect(cancelled.getByText('Reason: Teacher is ill')).toBeInTheDocument()
  expect(screen.getAllByText('Moved')).toHaveLength(2)
  expect(screen.getByText(/^Now .*4:00 pm, Hall A$/)).toBeInTheDocument()
  expect(screen.getByText(/^Was .*10:00 am, Hall B$/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /^Change/ })).not.toBeInTheDocument()
  expect(sessionApi.getChildren).not.toHaveBeenCalled()
})

test('a parent chooses which child to see', async () => {
  open('PARENT')
  await userEvent.click(await screen.findByRole('button', { name: 'Nimal' }))
  await waitFor(() => expect(sessionApi.getWeek).toHaveBeenLastCalledWith({ from: MONDAY, studentId: 6 }))
  expect(sessionApi.getWeek.mock.calls[0][0]).toEqual({ from: MONDAY, studentId: 5 })
})

test('a parent without children sees why the page is empty', async () => {
  sessionApi.getChildren.mockResolvedValue([])
  open('PARENT')
  expect(await screen.findByText('No children are linked to this account')).toBeInTheDocument()
  expect(sessionApi.getWeek).not.toHaveBeenCalled()
})

test('a teacher moves a class, and a clash is explained', async () => {
  const clash = Object.assign(new Error(), { isApiError: true, status: 409, code: 'HALL_BUSY', details: { className: 'Art 10', hall: 'Hall A', day: 4, start: '16:00', end: '18:00' } })
  sessionApi.previewChange.mockRejectedValueOnce(clash).mockResolvedValue({ messages: 0, parts: 0, text: null })
  sessionApi.changeSession.mockResolvedValue({})
  open('TEACHER')
  await userEvent.click(screen.getByRole('button', { name: 'Next week' }))
  await userEvent.click(await screen.findByRole('button', { name: /^Change Maths 10/ }))
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Move class' }))
  const dialog = within(await screen.findByRole('dialog'))
  expect(await dialog.findByText('Hall A has 20 seats, but this class allows 30 students.')).toBeInTheDocument()
  await userEvent.type(dialog.getByLabelText('Reason'), 'Exam')
  await userEvent.click(dialog.getByRole('button', { name: 'Continue' }))
  expect(await dialog.findByText('Hall A is already used by Art 10 on Thursday, 4:00 pm to 6:00 pm.')).toBeInTheDocument()
  await userEvent.click(dialog.getByRole('button', { name: 'Continue' }))
  expect(await dialog.findByText('Nobody is in this class yet, so no SMS is sent.')).toBeInTheDocument()
  await userEvent.click(dialog.getByRole('button', { name: 'Move class' }))
  await waitFor(() => expect(sessionApi.changeSession).toHaveBeenCalled())
  expect(sessionApi.changeSession.mock.calls[0][0]).toEqual({
    id: 2, version: 0, action: 'move', date: addDays(NEXT, 3), startTime: '16:00', endTime: '18:00', hallId: 4, reason: 'Exam',
  })
})
