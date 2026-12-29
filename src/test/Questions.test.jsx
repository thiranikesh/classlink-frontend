import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import * as materialApi from '@/api/materialApi'
import * as questionApi from '@/api/questionApi'
import '@/lib/i18n'
import AskQuestion from '@/pages/student/AskQuestion'
import StudentQuestions from '@/pages/teacher/StudentQuestions'

vi.mock('@/api/materialApi')
vi.mock('@/api/questionApi')

const page = (...items) => ({ items, page: 0, totalPages: 1 })
const item = (id, more) => ({ id, version: 2, question: `Question ${id}?`, kind: 'ANSWERED', answer: `Answer ${id}`, reported: false, correction: null, createdAt: '2026-12-29T05:00:00Z', ...more })

beforeEach(() => {
  vi.resetAllMocks()
  materialApi.getMyClasses.mockResolvedValue([{ id: 7, name: 'Maths 10', subject: 'Maths', grade: 10, status: 'ACTIVE' }])
  questionApi.getAllowance.mockResolvedValue({ enabled: true, limit: 5, left: 3 })
  questionApi.findMyQuestions.mockResolvedValue(page())
})

const open = (element) => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter>{element}</MemoryRouter></QueryClientProvider>)

test('a student asks, and keeps the question when the AI does not answer', async () => {
  questionApi.ask.mockRejectedValueOnce({ code: 'AI_TEST_OPEN' }).mockResolvedValue(item(1))
  open(<AskQuestion />)
  const box = await screen.findByLabelText('Your question about Maths')
  expect(screen.getByText('Questions left today: 3 of 5')).toBeInTheDocument()
  await userEvent.type(box, 'Why?')
  await userEvent.click(screen.getByRole('button', { name: 'Ask' }))
  expect(await screen.findByText('You cannot ask questions while an online test of this subject is open.')).toBeInTheDocument()
  expect(box).toHaveValue('Why?')
  questionApi.findMyQuestions.mockResolvedValue(page(item(1)))
  await userEvent.click(screen.getByRole('button', { name: 'Ask' }))
  expect(await screen.findByText('Answer 1')).toBeInTheDocument()
  expect(screen.getByText('Not from your class materials. Check with your teacher.')).toBeInTheDocument()
  expect(box).toHaveValue('')
  expect(questionApi.ask.mock.calls[1][0]).toEqual({ classId: 7, question: 'Why?' })
})

test('without questions left, or when turned off, nothing can be asked', async () => {
  questionApi.getAllowance.mockResolvedValue({ enabled: true, limit: 5, left: 0 })
  const { unmount } = open(<AskQuestion />)
  expect(await screen.findByRole('button', { name: 'Ask' })).toBeDisabled()
  unmount()
  questionApi.getAllowance.mockResolvedValue({ enabled: false, limit: 5, left: 5 })
  open(<AskQuestion />)
  expect(await screen.findByText(/has not turned on questions/)).toBeInTheDocument()
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
})

test('answers show what they are worth, and one can be reported', async () => {
  questionApi.findMyQuestions.mockResolvedValue(page(item(1, { kind: 'UNSURE' }), item(2, { kind: 'OFF_TOPIC', answer: null }), item(3, { kind: 'PERSONAL', answer: null }), item(4, { reported: true, correction: 'In fact 5' })))
  questionApi.reportAnswer.mockResolvedValue({})
  open(<AskQuestion />)
  expect(await screen.findByText('The AI is not sure about this answer. Check with your teacher.')).toBeInTheDocument()
  expect(screen.getByText(/This is not about the subject/)).toBeInTheDocument()
  expect(screen.getByText(/talk to a parent, a teacher/)).toBeInTheDocument()
  expect(screen.getByText('In fact 5')).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'This looks wrong' }))
  await waitFor(() => expect(questionApi.reportAnswer.mock.calls[0][0]).toBe(1))
})

test('a teacher corrects an answer', async () => {
  questionApi.findClassQuestions.mockResolvedValue(page(item(1, { reported: true, studentName: 'Amara', studentNo: 'S-1' })))
  questionApi.correctAnswer.mockResolvedValue({})
  open(<StudentQuestions />)
  expect(await screen.findByText(/Amara \(S-1\)/)).toBeInTheDocument()
  await userEvent.click(screen.getByRole('button', { name: 'Correct the answer' }))
  const dialog = within(await screen.findByRole('dialog'))
  await userEvent.type(dialog.getByLabelText('The right answer'), 'In fact 5')
  await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }))
  await waitFor(() => expect(questionApi.correctAnswer.mock.calls[0][0]).toEqual({ id: 1, version: 2, correction: 'In fact 5' }))
})
