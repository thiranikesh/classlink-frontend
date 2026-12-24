import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import SmsUsageNotice from '@/components/common/SmsUsageNotice'
import '@/lib/i18n'

test('warns the owner only near the monthly SMS limit', () => {
  const { container, rerender } = render(<SmsUsageNotice usage={{ used: 799, limit: 1000, level: 'OK' }} />)
  expect(container).toBeEmptyDOMElement()
  rerender(<SmsUsageNotice usage={{ used: 800, limit: 1000, level: 'NEAR_LIMIT' }} />)
  expect(screen.getByText('You have used 800 of 1000 SMS this month')).toBeInTheDocument()
  rerender(<SmsUsageNotice usage={{ used: 1000, limit: 1000, level: 'LIMIT_REACHED' }} />)
  expect(screen.getByText(/limit for this month is reached/)).toBeInTheDocument()
})
