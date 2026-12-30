import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import * as examApi from '@/api/examApi'
import * as materialApi from '@/api/materialApi'
import * as progressApi from '@/api/progressApi'
import * as questionApi from '@/api/questionApi'
import '@/lib/i18n'
import Progress from '@/pages/teacher/Progress'
import StudentProgress from '@/pages/teacher/StudentProgress'
import StudentQuestions from '@/pages/teacher/StudentQuestions'

vi.mock('@/api/examApi')
vi.mock('@/api/materialApi')
vi.mock('@/api/progressApi')
vi.mock('@/api/questionApi')

const row = (studentId, fullName, more) => ({ studentId, studentNo: `S-${studentId}`, fullName, average: 60, latest: 62.5, change: 2.5, taken: 3, missed: 0, reasons: [], ...more })
const BIMAL = row(2, 'Bimal', { average: 35, latest: 20, change: -20.5, missed: 1, reasons: ['LOW_AVERAGE', 'FALLING'] })

beforeEach(() => {
  vi.resetAllMocks()
  materialApi.getMyClasses.mockResolvedValue([{ id: 7, name: 'Maths 10' }, { id: 8, name: 'Maths 11' }])
  progressApi.getClassProgress.mockResolvedValue({
    average: 58.3,
    participation: 92.5,
    needHelp: 1,
    exams: [
      { examId: 1, title: 'First', examDate: '2026-11-01', average: 55 },
      { examId: 2, title: 'All absent', examDate: '2026-11-08', average: null },
      { examId: 3, title: 'Second', examDate: '2026-12-01', average: 61.6 },
    ],
    students: [BIMAL, row(1, 'Asha'), row(3, 'Chathura', { average: null, latest: null, change: null, taken: 0 }), row(4, 'Dilini', { average: 90 })],
  })
  progressApi.getStudentProgress.mockResolvedValue({
    classId: 8,
    className: 'Maths 11',
    progress: BIMAL,
    questionsAsked: 2,
    tests: [
      { testId: 5, title: 'Quiz', date: '2026-12-01', questionCount: 4, wrong: [{ id: 9, text: 'What is 2 + 2?', options: ['3', '4'], marks: 1, choice: 0, correctOption: 1, explanation: null }] },
      { testId: 6, title: 'Easy quiz', date: '2026-11-01', questionCount: 4, wrong: [] },
    ],
  })
  examApi.getStudentResults.mockResolvedValue({ items: [], page: 0, totalPages: 0 })
})

function open(path) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="teacher/progress" element={<Progress />} />
          <Route path="teacher/progress/:classId/students/:studentId" element={<StudentProgress />} />
          <Route path="teacher/questions" element={<StudentQuestions />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const names = () => screen.getAllByRole('link').map(({ textContent }) => textContent)

test('the class page shows who may need help and why, and can be searched and sorted', async () => {
  open('/teacher/progress?class=8')
  expect(await screen.findByText('58.3%')).toBeInTheDocument()
  expect(progressApi.getClassProgress).toHaveBeenCalledWith(8)
  expect(screen.getByText('Latest mark is 20.5 points below the earlier average')).toBeInTheDocument()
  // The exam that everyone missed has no average, so it is not in the chart.
  expect(screen.getAllByRole('img').map((point) => point.getAttribute('aria-label'))).toEqual([expect.stringContaining('First'), expect.stringContaining('Second')])
  expect(names()).toEqual(['Bimal', 'Asha', 'Chathura', 'Dilini'])

  await userEvent.click(screen.getByRole('combobox', { name: 'Sort' }))
  await userEvent.click(await screen.findByRole('option', { name: 'Highest average first' }))
  expect(names()).toEqual(['Dilini', 'Asha', 'Bimal', 'Chathura'])
  await userEvent.type(screen.getByRole('searchbox'), 's-1')
  expect(names()).toEqual(['Asha'])
  await userEvent.type(screen.getByRole('searchbox'), 'x')
  expect(screen.getByText('No student found')).toBeInTheDocument()
})

test('a student opens with the reasons, the wrong answers and a link to their questions', async () => {
  questionApi.findClassQuestions.mockResolvedValue({ items: [{ id: 1, version: 0, studentName: 'Bimal', studentNo: 'S-2', question: 'Why?', kind: 'OFF_TOPIC', answer: null, reported: false, correction: null, createdAt: '2026-12-29T05:00:00Z' }], page: 0, totalPages: 1 })
  open('/teacher/progress?class=8')
  await userEvent.click(await screen.findByRole('link', { name: 'Bimal' }))
  expect(await screen.findByText('This student may need help')).toBeInTheDocument()
  expect(screen.getByText('3 / 4')).toBeInTheDocument()
  expect(screen.getByText(/All answers right/)).toBeInTheDocument()
  const quiz = screen.getByText(/1 of 4 wrong or not answered/).closest('details')
  expect(within(quiz).getByText("Student's answer")).toBeInTheDocument()

  await userEvent.click(screen.getByRole('link', { name: 'Read them' }))
  expect(await screen.findByText('Only questions from Bimal')).toBeInTheDocument()
  expect(questionApi.findClassQuestions).toHaveBeenLastCalledWith({ classId: 8, studentId: '2', page: 0 })
  await userEvent.click(screen.getByRole('button', { name: 'Show all students' }))
  expect(questionApi.findClassQuestions).toHaveBeenLastCalledWith({ classId: 8, studentId: undefined, page: 0 })
})

test('a class without students says so', async () => {
  progressApi.getClassProgress.mockResolvedValue({ average: null, participation: null, needHelp: 0, exams: [], students: [] })
  open('/teacher/progress')
  expect(await screen.findByText('No students in this class yet')).toBeInTheDocument()
})
