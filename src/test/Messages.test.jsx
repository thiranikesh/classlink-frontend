import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, expect, test, vi } from 'vitest'
import * as conversationApi from '@/api/conversationApi'
import { useAuth } from '@/hooks/useAuth'
import '@/lib/i18n'
import Messages from '@/pages/shared/Messages'

vi.mock('@/api/conversationApi')
vi.mock('@/hooks/useAuth')

const CONVERSATION = { id: 5, className: 'Maths 10', studentName: 'Amara', parentName: 'Kumari', teacherName: 'Mr Silva', lastText: 'Hello', lastFromTeacher: true, lastMessageAt: '2026-12-29T05:00:00Z', unread: 2 }
const message = (id, fromTeacher, text) => ({ id, fromTeacher, text, sentAt: '2026-12-29T05:00:00Z' })
const thread = (more) => ({ id: 5, classId: 7, className: 'Maths 10', studentId: 3, studentName: 'Amara', parentName: 'Kumari', teacherName: 'Mr Silva', canWrite: true, parentReadId: 11, teacherReadId: 12, hasEarlier: false, messages: [message(11, true, 'Hello'), message(12, false, 'Good morning')], ...more })
const contact = (parentId, more) => ({ classId: 7, className: 'Maths 10', studentId: 3, studentName: 'Amara', parentId, parentName: 'Kumari', relationship: 'MOTHER', parentJoined: true, teacherName: 'Mr Silva', conversationId: null, ...more })

beforeEach(() => {
  vi.resetAllMocks()
  conversationApi.findConversations.mockResolvedValue({ items: [CONVERSATION], page: 0, totalPages: 1 })
  conversationApi.getMessages.mockResolvedValue(thread())
  conversationApi.sendMessage.mockResolvedValue({})
  conversationApi.markRead.mockResolvedValue({})
})

function open(role, path) {
  useAuth.mockReturnValue({ user: { role } })
  const base = `/${role.toLowerCase()}/messages`
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[base + path]}>
        <Routes>
          <Route path={base} element={<Messages />} />
          <Route path={`${base}/new`} element={<Messages isNew />} />
          <Route path={`${base}/:id`} element={<Messages />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

test('a parent opens a conversation, which marks it as read, and answers', async () => {
  conversationApi.getMessages.mockResolvedValue(thread({ parentReadId: 0 }))
  open('PARENT', '')
  await userEvent.click(await screen.findByRole('link', { name: /Mr Silva/ }))
  expect(await screen.findByText('Good morning')).toBeInTheDocument()
  expect(screen.getByText(/Seen/)).toBeInTheDocument()
  await waitFor(() => expect(conversationApi.markRead.mock.calls[0][0]).toEqual({ id: '5', messageId: 11 }))

  const box = screen.getByRole('textbox', { name: 'Write a message' })
  conversationApi.sendMessage.mockRejectedValueOnce({ code: 'MESSAGE_LIMIT' })
  await userEvent.type(box, 'One{Shift>}{Enter}{/Shift}Two{Enter}')
  expect(await screen.findByText('Too many messages at once. Wait a minute and try again.')).toBeInTheDocument()
  expect(box).toHaveValue('One\nTwo')
  await userEvent.click(screen.getByRole('button', { name: 'Send' }))
  await waitFor(() => expect(box).toHaveValue(''))
  expect(conversationApi.sendMessage.mock.calls[1][0]).toEqual({ id: '5', text: 'One\nTwo' })
})

test('a message the other person has not opened is only sent', async () => {
  conversationApi.getMessages.mockResolvedValue(thread({ teacherReadId: 11 }))
  open('PARENT', '/5')
  expect(await screen.findByText(/· Sent/)).toBeInTheDocument()
  expect(conversationApi.markRead).not.toHaveBeenCalled()
})

test('earlier messages are added above', async () => {
  conversationApi.getMessages.mockResolvedValueOnce(thread({ hasEarlier: true })).mockResolvedValueOnce(thread({ messages: [message(3, true, 'Long ago')] }))
  open('PARENT', '/5')
  await userEvent.click(await screen.findByRole('button', { name: 'Show earlier messages' }))
  expect(await screen.findByText('Long ago')).toBeInTheDocument()
  expect(conversationApi.getMessages).toHaveBeenLastCalledWith({ id: '5', before: 11 })
  expect(screen.getByRole('log').textContent).toMatch(/Long ago.*Hello.*Good morning/)
})

test('the owner reads once and cannot write', async () => {
  open('OWNER', '/5')
  expect(await screen.findByText('Good morning')).toBeInTheDocument()
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  window.dispatchEvent(new Event('visibilitychange'))
  expect(conversationApi.getMessages).toHaveBeenCalledTimes(1)
  expect(conversationApi.markRead).not.toHaveBeenCalled()
})

test('a closed conversation can only be read', async () => {
  conversationApi.getMessages.mockResolvedValue(thread({ canWrite: false }))
  open('TEACHER', '/5')
  expect(await screen.findByText(/No new messages can be sent/)).toBeInTheDocument()
  expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
})

test('a teacher chooses one of two parents and writes first', async () => {
  conversationApi.findContacts.mockResolvedValue([contact(1), contact(2, { parentName: 'Nimal', relationship: 'FATHER', parentJoined: false })])
  conversationApi.startConversation.mockResolvedValue({ conversationId: 5, messageId: 11 })
  open('TEACHER', '/new?class=7&student=3')
  await userEvent.click(await screen.findByRole('button', { name: /Nimal \(Father\)/ }))
  expect(conversationApi.findContacts).toHaveBeenCalledWith({ classId: '7', studentId: '3' })
  expect(screen.getByText(/has not logged in yet/)).toBeInTheDocument()
  await userEvent.type(screen.getByRole('textbox', { name: 'Write a message' }), 'Hi{Enter}')
  expect(await screen.findByText('Good morning')).toBeInTheDocument()
  expect(conversationApi.startConversation.mock.calls[0][0]).toEqual({ classId: 7, studentId: 3, parentId: 2, text: 'Hi' })
})

test('choosing someone with a conversation opens it', async () => {
  conversationApi.findContacts.mockResolvedValue([contact(1, { conversationId: 5 })])
  open('PARENT', '/new')
  expect(await screen.findByText('Good morning')).toBeInTheDocument()
})
