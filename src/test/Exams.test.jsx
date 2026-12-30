import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import * as examApi from '@/api/examApi'
import * as materialApi from '@/api/materialApi'
import * as sessionApi from '@/api/sessionApi'
import * as testApi from '@/api/testApi'
import { AuthContext } from '@/context/AuthContext'
import '@/lib/i18n'
import ExamDetails from '@/pages/shared/ExamDetails'
import Results from '@/pages/shared/Results'
import Timetable from '@/pages/shared/Timetable'
import Exams from '@/pages/teacher/Exams'

vi.mock('@/api/examApi')
vi.mock('@/api/materialApi')
vi.mock('@/api/sessionApi')
vi.mock('@/api/testApi')

const EXAM = { id: 3, version: 4, classId: 7, className: 'Maths 10', title: 'Term test', examDate: '2026-01-10', totalMarks: 50, status: 'DRAFT', publishedAt: null }
const row = (studentId, fullName, marks, more) => ({ studentId, studentNo: `S-${studentId}`, fullName, marks, absent: false, grade: null, rank: null, ...more })
const page = (...items) => ({ items, page: 0, totalPages: 1 })
const result = (examId, more) => ({
  examId, classId: 7, className: 'Maths 10', title: `Test ${examId}`, examDate: `2026-01-1${examId}`, totalMarks: 50, marks: 40, absent: false, grade: 'A',
  average: 30, rank: null, ranked: null, topThree: [], ...more,
})

beforeEach(() => {
  vi.resetAllMocks()
  testApi.findTests.mockResolvedValue({ items: [], page: 0, totalPages: 1 })
  testApi.findMyTests.mockResolvedValue({ items: [], page: 0, totalPages: 1 })
  materialApi.getMyClasses.mockResolvedValue([{ id: 7, name: 'Maths 10', status: 'ACTIVE' }, { id: 8, name: 'Art 10', status: 'ACTIVE' }])
  examApi.findExams.mockResolvedValue(page(EXAM))
  sessionApi.getWeek.mockResolvedValue([])
  sessionApi.getChildren.mockResolvedValue([{ id: 5, fullName: 'Amara' }, { id: 6, fullName: 'Nimal' }])
})

function open(role, path) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <AuthContext value={{ user: { role, fullName: 'Kamala' } }}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/teacher/exams" element={<Exams />} />
            <Route path="/:role/exams/:id" element={<ExamDetails />} />
            <Route path="/:role/results" element={<Results />} />
            <Route path="/:role" element={<Timetable />} />
          </Routes>
        </MemoryRouter>
      </AuthContext>
    </QueryClientProvider>,
  )
}

test('a teacher adds an exam and goes straight to its marks', async () => {
  examApi.createExam.mockResolvedValue({ ...EXAM, id: 9 })
  examApi.getExam.mockResolvedValue({ exam: { ...EXAM, id: 9 }, average: null, students: [row(1, 'Amara', null)] })
  open('TEACHER', '/teacher/exams?class=8')
  await userEvent.click(await screen.findByRole('button', { name: 'Add exam' }))
  const dialog = within(await screen.findByRole('dialog'))
  await userEvent.type(dialog.getByLabelText('Title'), 'Quiz')
  await userEvent.click(dialog.getByRole('button', { name: 'Add exam' }))
  expect(await screen.findByLabelText('Marks of Amara')).toBeInTheDocument()
  expect(examApi.createExam.mock.calls[0][0]).toMatchObject({ classId: 8, title: 'Quiz', totalMarks: 100 })
})

test('only changed marks are sent, and publishing waits until all are saved', async () => {
  const students = [row(1, 'Amara', 40), row(2, 'Bimal', null), row(3, 'Chathura', null)]
  examApi.getExam.mockResolvedValue({ exam: EXAM, average: 40, highest: 40, lowest: 40, students })
  examApi.saveMarks.mockResolvedValue({})
  open('TEACHER', '/teacher/exams/3')
  const bimal = await screen.findByLabelText('Marks of Bimal')
  const save = screen.getByRole('button', { name: 'Save marks' })
  expect(save).toBeDisabled()
  await userEvent.type(bimal, '51')
  expect(screen.getByText('From 0 to 50, with at most 2 decimals')).toBeInTheDocument()
  expect(save).toBeDisabled()
  await userEvent.clear(bimal)
  await userEvent.type(bimal, '35.5{Enter}')
  expect(screen.getByLabelText('Marks of Chathura')).toHaveFocus()
  await userEvent.click(screen.getByLabelText('Chathura was absent'))
  expect(screen.getByRole('button', { name: 'Publish marks' })).toBeDisabled()

  examApi.getExam.mockResolvedValue({ exam: { ...EXAM, version: 5 }, average: 37.8, highest: 40, lowest: 35.5, students: [students[0], row(2, 'Bimal', 35.5), row(3, 'Chathura', null, { absent: true })] })
  examApi.previewPublish.mockResolvedValue({ messages: 3, parts: 3, text: 'Example SMS' })
  examApi.publishExam.mockResolvedValue({})
  await userEvent.click(save)
  await waitFor(() => expect(screen.getByRole('button', { name: 'Publish marks' })).toBeEnabled())
  expect(examApi.saveMarks.mock.calls[0][0]).toEqual({
    id: 3, version: 4, marks: [{ studentId: 2, marks: 35.5, absent: false }, { studentId: 3, marks: null, absent: true }],
  })
  await userEvent.click(screen.getByRole('button', { name: 'Publish marks' }))
  const dialog = within(await screen.findByRole('dialog'))
  expect(dialog.getByText('Example SMS')).toBeInTheDocument()
  expect(examApi.publishExam).not.toHaveBeenCalled()
  await userEvent.click(dialog.getByRole('button', { name: 'Publish and send SMS' }))
  await waitFor(() => expect(examApi.publishExam.mock.calls[0][0]).toMatchObject({ id: 3, version: 5 }))
})

test('published marks need a reason to change', async () => {
  examApi.getExam.mockResolvedValue({ exam: { ...EXAM, status: 'PUBLISHED' }, average: 40, highest: 40, lowest: 40, students: [row(1, 'Amara', 40, { grade: 'A', rank: 1 })] })
  examApi.correctMark.mockResolvedValue({})
  open('TEACHER', '/teacher/exams/3')
  await userEvent.click(await screen.findByRole('button', { name: 'Correct the marks of Amara' }))
  const dialog = within(await screen.findByRole('dialog'))
  const marks = dialog.getByLabelText('Marks (out of 50)')
  await userEvent.clear(marks)
  await userEvent.type(marks, '60')
  await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))
  expect(await dialog.findByText('Fill in this field')).toBeInTheDocument()
  expect(dialog.getByText('Enter marks from 0 to the total, with at most 2 decimals')).toBeInTheDocument()
  await userEvent.clear(marks)
  await userEvent.type(marks, '45')
  await userEvent.type(dialog.getByLabelText('Reason'), 'Added wrongly')
  await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))
  await waitFor(() => expect(examApi.correctMark).toHaveBeenCalled())
  expect(examApi.correctMark.mock.calls[0][0]).toEqual({ id: 3, studentId: 1, version: 4, marks: 45, absent: false, reason: 'Added wrongly', sendSms: true })
})

test('the office can only look at marks', async () => {
  examApi.getExam.mockResolvedValue({ exam: EXAM, average: null, students: [row(1, 'Amara', null)] })
  open('OFFICE', '/office/exams/3')
  expect(await screen.findByText('Amara')).toBeInTheDocument()
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /^(Edit|Delete|Save|Publish|Correct)/ })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Maths 10' })).toHaveAttribute('href', '/office/classes/7')
})

test('a student sees the newest marks and the first three places on the first page', async () => {
  const topThree = [{ rank: 1, name: 'Bimal', marks: 48, own: false }, { rank: 2, name: 'Amara', marks: 40, own: true }]
  examApi.getResults.mockResolvedValue(page(result(1, { rank: 2, ranked: 9, topThree })))
  open('STUDENT', '/student')
  expect(await screen.findByText('Class average 30 · Rank 2 of 9')).toBeInTheDocument()
  expect(screen.getByText('Bimal')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'All results' })).toHaveAttribute('href', '/student/results')
  expect(examApi.getResults).toHaveBeenCalledWith({ studentId: undefined, page: 0, size: 3 })
})

test('a parent sees the progress of the chosen child, and an absence is not a zero', async () => {
  examApi.getResults.mockImplementation(({ studentId }) =>
    Promise.resolve(studentId === 5 ? page() : page(result(3, { average: null }), result(2, { marks: null, absent: true, grade: null }), result(1, { marks: 25 }))),
  )
  open('PARENT', '/parent/results')
  expect(await screen.findByText('No marks yet')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Nimal' }))
  expect(await screen.findByText('Absent')).toBeInTheDocument()
  expect(screen.getAllByRole('img').map((point) => point.getAttribute('aria-label'))).toEqual([
    'Test 1, 11 Jan 2026 · Student 50% · Class average 60%',
    'Test 3, 13 Jan 2026 · Student 80%',
  ])
})
