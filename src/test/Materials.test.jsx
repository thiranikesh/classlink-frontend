import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import * as materialApi from '@/api/materialApi'
import { AuthContext } from '@/context/AuthContext'
import { saveFile } from '@/lib/download'
import '@/lib/i18n'
import Materials from '@/pages/shared/Materials'

vi.mock('@/api/materialApi')
vi.mock('@/lib/download')

const MATHS = { id: 7, name: 'Maths 10', subject: 'Mathematics', grade: 10, teacherName: 'Sunil Silva', status: 'ACTIVE' }
const NOTES = { id: 1, version: 2, title: 'Algebra notes', topic: 'Algebra', description: null, type: 'PDF', fileName: 'algebra.pdf', fileSize: 1572864, link: null, createdAt: '2026-12-29T04:00:00Z' }
const VIDEO = { id: 2, version: 0, title: 'Lesson video', topic: null, description: null, type: 'LINK', fileName: null, fileSize: null, link: 'https://example.com/v', createdAt: '2026-12-28T04:00:00Z' }

beforeEach(() => {
  vi.resetAllMocks()
  materialApi.getMyClasses.mockResolvedValue([MATHS])
  materialApi.findMaterials.mockResolvedValue({ items: [NOTES, VIDEO], page: 0, totalPages: 1 })
})

function open(role) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <AuthContext value={{ user: { role, fullName: 'Kamala' } }}>
        <Materials />
      </AuthContext>
    </QueryClientProvider>,
  )
}

async function openAddDialog() {
  open('TEACHER')
  await userEvent.click(await screen.findByRole('button', { name: 'Add material' }))
  return within(await screen.findByRole('dialog'))
}

test('a student downloads files and opens links, but cannot change them', async () => {
  const blob = new Blob(['%PDF-'])
  materialApi.downloadMaterial.mockResolvedValue(blob)
  open('STUDENT')
  expect(await screen.findByText('PDF · 1.5 MB · 29 Dec 2026')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Open Lesson video' })).toHaveAttribute('href', 'https://example.com/v')
  await userEvent.click(screen.getByRole('button', { name: 'Download Algebra notes' }))
  await waitFor(() => expect(saveFile).toHaveBeenCalledWith(blob, 'algebra.pdf'))
  expect(screen.queryByRole('button', { name: /^(Add|Edit|Delete)/ })).not.toBeInTheDocument()
})

test('a teacher uploads a file, and its name becomes the title', async () => {
  materialApi.addMaterial.mockResolvedValue({})
  const dialog = await openAddDialog()
  const file = new File(['%PDF-'], 'Geometry.pdf')
  await userEvent.upload(dialog.getByTestId('field-file'), file)
  expect(dialog.getByLabelText('Title')).toHaveValue('Geometry')
  await userEvent.click(dialog.getByRole('button', { name: 'Add material' }))
  await waitFor(() => expect(materialApi.addMaterial).toHaveBeenCalled())
  expect(materialApi.addMaterial.mock.calls[0][0]).toEqual({ classId: 7, title: 'Geometry', topic: '', description: '', file })
})

test('a wrong or too large file is refused before it is sent', async () => {
  const dialog = await openAddDialog()
  const input = dialog.getByTestId('field-file')
  await userEvent.upload(input, new File(['x'], 'virus.exe'), { applyAccept: false })
  expect(await dialog.findByText('Choose a PDF, Word, PowerPoint, PNG or JPEG file')).toBeInTheDocument()
  const large = new File(['x'], 'large.pdf')
  Object.defineProperty(large, 'size', { value: 21 * 1024 * 1024 })
  await userEvent.upload(input, large)
  expect(await dialog.findByText('The file can be at most 20 MB')).toBeInTheDocument()
  await userEvent.click(dialog.getByRole('button', { name: 'Add material' }))
  expect(materialApi.addMaterial).not.toHaveBeenCalled()
})

test('a link must be a web address', async () => {
  materialApi.addMaterial.mockResolvedValue({})
  const dialog = await openAddDialog()
  await userEvent.click(dialog.getByRole('button', { name: 'Link' }))
  await userEvent.type(dialog.getByLabelText('Title'), 'Video')
  await userEvent.type(dialog.getByLabelText('Web address'), 'javascript:alert(1)')
  await userEvent.click(dialog.getByRole('button', { name: 'Add material' }))
  expect(await dialog.findByText('Enter a full web address, such as https://example.com')).toBeInTheDocument()
  await userEvent.clear(dialog.getByLabelText('Web address'))
  await userEvent.type(dialog.getByLabelText('Web address'), 'https://example.com/v')
  await userEvent.click(dialog.getByRole('button', { name: 'Add material' }))
  await waitFor(() => expect(materialApi.addMaterial).toHaveBeenCalled())
  expect(materialApi.addMaterial.mock.calls[0][0]).toEqual({ classId: 7, title: 'Video', topic: '', description: '', link: 'https://example.com/v' })
})

test('deleting asks first', async () => {
  materialApi.deleteMaterial.mockResolvedValue()
  open('TEACHER')
  await userEvent.click(await screen.findByRole('button', { name: 'Delete Algebra notes' }))
  const dialog = within(await screen.findByRole('dialog'))
  expect(materialApi.deleteMaterial).not.toHaveBeenCalled()
  await userEvent.click(dialog.getByRole('button', { name: 'Delete material' }))
  await waitFor(() => expect(materialApi.deleteMaterial.mock.calls[0][0]).toBe(1))
})

test('someone without classes sees why the page is empty', async () => {
  materialApi.getMyClasses.mockResolvedValue([])
  open('STUDENT')
  expect(await screen.findByText('You have no classes yet')).toBeInTheDocument()
})
