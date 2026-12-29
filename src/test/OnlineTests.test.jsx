import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import * as testApi from '@/api/testApi'
import { AuthContext } from '@/context/AuthContext'
import { fromLocalInput, toLocalInput } from '@/lib/format'
import '@/lib/i18n'
import { formatCountdown } from '@/lib/onlineTests'
import ClassTests from '@/pages/shared/ClassTests'
import PrintTest from '@/pages/shared/PrintTest'
import TestDetails from '@/pages/shared/TestDetails'
import MyTests from '@/pages/student/MyTests'
import TakeTest from '@/pages/student/TakeTest'
import TestReview from '@/pages/student/TestReview'

vi.mock('@/api/testApi')

const TEST = {
  id: 3, version: 4, classId: 7, className: 'Maths 10', title: 'Algebra quiz', opensAt: '2027-01-10T10:30:00Z', closesAt: '2027-01-11T10:30:00Z', minutes: 30,
  state: 'DRAFT', questionCount: 1, totalMarks: 2, started: 0, submitted: 0, examId: null,
}
const SUM = { id: 11, text: '2 + 2?', options: ['3', '4'], correctOption: 1, marks: 2, explanation: null }
const own = (id, state, more) => ({ id, className: 'Maths 10', title: `Quiz ${id}`, opensAt: TEST.opensAt, closesAt: TEST.closesAt, minutes: 30, questionCount: 2, totalMarks: 5, state, answersVisible: false, ...more })
const page = (...items) => ({ items, page: 0, totalPages: 1 })
const PAPER = {
  id: 3, title: 'Algebra quiz', className: 'Maths 10', secondsLeft: 600,
  questions: [{ id: 11, text: '2 + 2?', options: ['3', '4'], marks: 2, choice: null }, { id: 12, text: '3 x 3?', options: ['9', '6'], marks: 3, choice: 0 }],
}

beforeEach(() => {
  vi.resetAllMocks()
  window.scrollTo = vi.fn()
  testApi.findMyTests.mockResolvedValue(page(own(3, 'OPEN')))
  testApi.startTest.mockResolvedValue(PAPER)
  testApi.saveAnswer.mockResolvedValue()
  testApi.submitTest.mockResolvedValue()
})
afterEach(() => vi.useRealTimers())

function open(role, path) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <AuthContext value={{ user: { role, fullName: 'Kamala' } }}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/list" element={<ClassTests classId={7} base="/teacher" canManage />} />
            <Route path="/student/tests" element={<MyTests />} />
            <Route path="/student/tests/:id" element={<TakeTest />} />
            <Route path="/student/tests/:id/review" element={<TestReview />} />
            <Route path="/:role/tests/:id/print" element={<PrintTest />} />
            <Route path="/:role/tests/:id" element={<TestDetails />} />
          </Routes>
        </MemoryRouter>
      </AuthContext>
    </QueryClientProvider>,
  )
}

test('opening times are Sri Lankan times wherever the browser is', () => {
  expect(toLocalInput('2027-01-10T20:30:00Z')).toBe('2027-01-11T02:00')
  expect(fromLocalInput('2027-01-11T02:00')).toBe('2027-01-10T20:30:00.000Z')
  expect([0, 65, 3600].map(formatCountdown)).toEqual(['0:00', '1:05', '1:00:00'])
})

test('a teacher adds a question with its correct answer, and the others are kept', async () => {
  testApi.getTest.mockResolvedValue({ test: TEST, questions: [SUM] })
  testApi.updateTest.mockResolvedValue({ test: TEST, questions: [] })
  open('TEACHER', '/teacher/tests/3')
  await userEvent.click(await screen.findByRole('button', { name: 'Add question' }))
  const dialog = within(await screen.findByRole('dialog'))
  await userEvent.type(dialog.getByLabelText('Question'), 'Capital of France?')
  await userEvent.type(dialog.getByLabelText('Answer 1'), 'Rome')
  await userEvent.type(dialog.getByLabelText('Answer 2'), 'Rome')
  await userEvent.type(dialog.getByLabelText('Answer 3'), 'Paris')
  await userEvent.click(dialog.getByLabelText('Answer 3 is correct'))
  await userEvent.click(dialog.getByRole('button', { name: 'Remove answer 4' }))
  await userEvent.click(dialog.getByRole('button', { name: 'Add question' }))
  expect(await dialog.findAllByText('Two answers are the same')).toHaveLength(2)
  await userEvent.click(dialog.getByRole('button', { name: 'Remove answer 1' }))
  expect(dialog.getByLabelText('Answer 2 is correct')).toBeChecked()
  await userEvent.click(dialog.getByRole('button', { name: 'Add question' }))
  await waitFor(() => expect(testApi.updateTest).toHaveBeenCalled())
  expect(testApi.updateTest.mock.calls[0][0]).toMatchObject({
    id: 3, version: 4, title: 'Algebra quiz',
    questions: [SUM, { text: 'Capital of France?', options: ['Rome', 'Paris'], correctOption: 1, marks: 1, explanation: null }],
  })
})

test('the AI writes questions about a topic, and one of them can be replaced', async () => {
  const written = (text) => ({ text, options: ['a', 'b', 'c', 'd'], correctOption: 2, explanation: 'Because' })
  testApi.getTest.mockResolvedValue({ test: TEST, questions: [SUM] })
  testApi.updateTest.mockResolvedValue({})
  testApi.suggestQuestions.mockRejectedValueOnce({ code: 'AI_BUSY' }).mockResolvedValue({ questions: [written('One?'), written('Two?')] })
  open('TEACHER', '/teacher/tests/3')
  await userEvent.click(await screen.findByRole('button', { name: 'Write with AI' }))
  let dialog = within(await screen.findByRole('dialog'))
  expect(dialog.getByLabelText('Number of questions')).toHaveValue(10)
  await userEvent.type(dialog.getByLabelText('Topic'), 'Fractions')
  await userEvent.click(dialog.getByRole('button', { name: 'Write with AI' }))
  expect(await dialog.findByText('The AI is busy. Try again in a minute.')).toBeInTheDocument()
  expect(testApi.updateTest).not.toHaveBeenCalled()
  await userEvent.click(dialog.getByRole('button', { name: 'Write with AI' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(testApi.suggestQuestions.mock.calls[1][0]).toEqual({ id: 3, topic: 'Fractions', language: 'ENGLISH', difficulty: 'MEDIUM', count: 10 })
  expect(testApi.updateTest.mock.calls[0][0].questions).toEqual([SUM, { ...written('One?'), marks: 1 }, { ...written('Two?'), marks: 1 }])

  testApi.suggestQuestions.mockResolvedValue({ questions: [written('Three?')] })
  await userEvent.click(screen.getByRole('button', { name: 'Replace question 1 with AI' }))
  dialog = within(await screen.findByRole('dialog'))
  expect(dialog.getByLabelText('Topic')).toHaveValue('Fractions')
  await userEvent.click(dialog.getByRole('button', { name: 'Replace with AI' }))
  await waitFor(() => expect(testApi.updateTest).toHaveBeenCalledTimes(2))
  expect(testApi.suggestQuestions.mock.calls[2][0].count).toBe(1)
  expect(testApi.updateTest.mock.calls[1][0].questions).toEqual([{ ...written('Three?'), marks: 2 }])
})

test('a teacher opens a test only after confirming, and cannot change it once a student has started', async () => {
  testApi.getTest.mockResolvedValue({ test: TEST, questions: [SUM] })
  testApi.openTest.mockResolvedValue({})
  open('TEACHER', '/teacher/tests/3')
  await userEvent.click(await screen.findByRole('button', { name: 'Open to class' }))
  const dialog = within(await screen.findByRole('dialog'))
  expect(testApi.openTest).not.toHaveBeenCalled()
  testApi.getTest.mockResolvedValue({ test: { ...TEST, state: 'OPEN', started: 1 }, questions: [SUM] })
  await userEvent.click(dialog.getByRole('button', { name: 'Open to class' }))
  expect(await screen.findByRole('button', { name: 'Change closing time' })).toBeInTheDocument()
  expect(testApi.openTest.mock.calls[0][0]).toMatchObject({ id: 3, version: 4 })
  expect(screen.queryByRole('button', { name: /^(Edit|Add question|Take back|Delete|Remove)/ })).not.toBeInTheDocument()
})

test('an opened test can be edited from the list until a student starts', async () => {
  testApi.findTests.mockResolvedValue(page({ ...TEST, state: 'OPEN' }, { ...TEST, id: 4, title: 'Started quiz', state: 'OPEN', started: 1 }))
  testApi.getTest.mockResolvedValue({ test: { ...TEST, state: 'OPEN' }, questions: [SUM] })
  testApi.updateTest.mockResolvedValue({ test: TEST, questions: [SUM] })
  open('TEACHER', '/list')
  const edit = await screen.findByRole('link', { name: 'Edit Algebra quiz' })
  expect(screen.queryByRole('link', { name: 'Edit Started quiz' })).not.toBeInTheDocument()
  await userEvent.click(edit)
  await userEvent.click(await screen.findByRole('button', { name: 'Edit' }))
  const dialog = within(await screen.findByRole('dialog'))
  await userEvent.type(dialog.getByLabelText('Title'), ' 2')
  await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))
  await waitFor(() => expect(testApi.updateTest.mock.calls[0][0]).toMatchObject({ id: 3, title: 'Algebra quiz 2', questions: [SUM] }))
  expect(screen.queryByRole('button', { name: 'Write with AI' })).not.toBeInTheDocument()
})

test('the printed paper has no answers, and follows the language of the questions', async () => {
  window.print = vi.fn()
  testApi.getTest.mockResolvedValue({ test: TEST, questions: [{ ...SUM, text: 'දෙකට දෙකක් එකතු කළ විට?', explanation: 'Because' }] })
  open('TEACHER', '/teacher/tests/3/print')
  expect(await screen.findByText('මුළු ලකුණු: 2')).toBeInTheDocument()
  expect(screen.getByText('(2)')).toBeInTheDocument()
  expect(screen.queryByText('Because')).not.toBeInTheDocument()
  expect(document.title).toBe('Algebra quiz - Question paper')
  await userEvent.click(screen.getByRole('button', { name: 'Print or save' }))
  expect(window.print).toHaveBeenCalledTimes(1)
  await userEvent.click(screen.getByRole('button', { name: 'Answers for the teacher' }))
  expect(screen.getByText('(2) 4')).toBeInTheDocument()
  expect(screen.getByText('Because')).toBeInTheDocument()
})

test('the office only looks at a test, and finds its marks', async () => {
  testApi.getTest.mockResolvedValue({ test: { ...TEST, state: 'MARKED', examId: 9 }, questions: [SUM] })
  open('OFFICE', '/office/tests/3')
  expect(await screen.findByText('2 + 2?')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'See marks' })).toHaveAttribute('href', '/office/exams/9')
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})

test('a student sees one step for each test', async () => {
  testApi.findMyTests.mockResolvedValue(page(own(1, 'OPEN'), own(2, 'STARTED'), own(3, 'SCHEDULED'), own(4, 'DONE'), own(5, 'DONE', { answersVisible: true })))
  open('STUDENT', '/student/tests')
  expect(await screen.findByRole('link', { name: 'Start' })).toHaveAttribute('href', '/student/tests/1')
  expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', '/student/tests/2')
  expect(screen.getByRole('link', { name: 'See the answers' })).toHaveAttribute('href', '/student/tests/5/review')
  expect(screen.getAllByRole('link')).toHaveLength(3)
})

test('answers are saved when chosen, and handing in warns about empty questions', async () => {
  testApi.startTest.mockResolvedValue({ ...PAPER, questions: [PAPER.questions[0], { ...PAPER.questions[1], choice: null }] })
  open('STUDENT', '/student/tests/3')
  const start = await screen.findByRole('button', { name: 'Start the test' })
  expect(testApi.startTest).not.toHaveBeenCalled()
  await userEvent.click(start)
  await userEvent.click(await screen.findByLabelText('4'))
  await waitFor(() => expect(testApi.saveAnswer).toHaveBeenCalledWith({ id: 3, questionId: 11, choice: 1 }))
  expect(await screen.findByText('All answers saved')).toBeInTheDocument()
  expect(screen.getByText('Answered: 1 of 2')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Hand in' }))
  const dialog = within(await screen.findByRole('dialog'))
  expect(dialog.getByText('Questions without an answer: 1')).toBeInTheDocument()
  expect(testApi.submitTest).not.toHaveBeenCalled()
  await userEvent.click(dialog.getByRole('button', { name: 'Hand in' }))
  expect(await screen.findByText('Your test is handed in')).toBeInTheDocument()
})

/** Starts the test with a clock that the test moves by hand. */
async function startWithClock() {
  vi.useFakeTimers()
  open('STUDENT', '/student/tests/3')
  await act(() => vi.advanceTimersByTimeAsync(10))
  fireEvent.click(screen.getByRole('button', { name: 'Start the test' }))
  await act(() => vi.advanceTimersByTimeAsync(10))
}

test('an answer is sent again after a lost connection, and only the newest choice counts', async () => {
  await startWithClock()
  expect(screen.getByLabelText('9')).toBeChecked()
  testApi.saveAnswer.mockRejectedValue({ code: 'NO_CONNECTION' })
  fireEvent.click(screen.getByLabelText('3'))
  await act(() => vi.advanceTimersByTimeAsync(10))
  expect(screen.getByText('Not saved. Check your connection. Trying again…')).toBeInTheDocument()
  fireEvent.click(screen.getByLabelText('4'))
  await act(() => vi.advanceTimersByTimeAsync(10))
  testApi.saveAnswer.mockClear()
  testApi.saveAnswer.mockResolvedValue()
  await act(() => vi.advanceTimersByTimeAsync(5000))
  expect(testApi.saveAnswer.mock.calls).toEqual([[{ id: 3, questionId: 11, choice: 1 }]])
  expect(screen.getByText('All answers saved')).toBeInTheDocument()
})

test('the test is handed in when the time ends', async () => {
  await startWithClock()
  await act(() => vi.advanceTimersByTimeAsync(595_000))
  expect(testApi.submitTest).not.toHaveBeenCalled()
  await act(() => vi.advanceTimersByTimeAsync(6000))
  expect(testApi.submitTest).toHaveBeenCalledTimes(1)
  expect(screen.getByText('The time has ended, and your test is handed in')).toBeInTheDocument()
  expect(screen.queryByText('The last answers may not have been saved.')).not.toBeInTheDocument()
})

test('a review shows the own answer beside the correct one', async () => {
  testApi.getReview.mockResolvedValue({ id: 3, title: 'Algebra quiz', className: 'Maths 10', questions: [{ ...SUM, choice: 0, explanation: 'Count again' }, { ...SUM, id: 12, choice: 1 }, { ...SUM, id: 13, choice: null }] })
  open('STUDENT', '/student/tests/3/review')
  expect(await screen.findByText('Maths 10 · Correct: 1 of 3')).toBeInTheDocument()
  expect(screen.getByText('Your answer')).toBeInTheDocument()
  expect(screen.getByText('Your answer, correct')).toBeInTheDocument()
  expect(screen.getAllByText('Correct answer')).toHaveLength(2)
  expect(screen.getByText('Not answered')).toBeInTheDocument()
  expect(screen.getByText('Count again')).toBeInTheDocument()
})
