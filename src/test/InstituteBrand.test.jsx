import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import AppShell from '@/components/layout/AppShell'
import '@/lib/i18n'
import { HOME, NAVIGATION } from '@/routes/navigation'

const NAME = 'Sipwin Higher Education Institute'

function open(role, { path = HOME[role], logo = null, instituteName = NAME } = {}) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppShell user={{ role, fullName: 'Kumari', instituteName }} logo={logo} items={NAVIGATION[role]} />
    </MemoryRouter>,
  )
}

test.each(['OWNER', 'OFFICE', 'TEACHER', 'STUDENT', 'PARENT'])('%s sees the logo and name in the menu and on the first page', (role) => {
  const { container } = open(role, { logo: 'data:image/png;base64,AAAA' })
  expect(within(screen.getByRole('complementary')).getByText(NAME)).toBeInTheDocument()
  expect(within(screen.getByRole('main')).getByText(NAME)).toBeInTheDocument()
  expect(container.querySelectorAll('img[src^="data:image/png"]')).toHaveLength(2)
})

test('without a logo the first letters are shown, but not while it loads', () => {
  const { unmount } = open('PARENT')
  expect(screen.getAllByText('SH')).toHaveLength(2)
  unmount()
  render(<MemoryRouter><AppShell user={{ role: 'PARENT', fullName: 'Kumari', instituteName: NAME }} items={NAVIGATION.PARENT} /></MemoryRouter>)
  expect(screen.queryByText('SH')).not.toBeInTheDocument()
})

test('a platform admin sees ClassLink', () => {
  open('PLATFORM_ADMIN', { instituteName: null })
  expect(screen.getByText('ClassLink')).toBeInTheDocument()
  expect(screen.queryByText('Powered by ClassLink')).not.toBeInTheDocument()
})
