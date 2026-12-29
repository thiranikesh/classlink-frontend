import { ReceiptText } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import DataTable from '@/components/common/DataTable'
import EmptyState from '@/components/common/EmptyState'
import SearchInput from '@/components/common/SearchInput'
import StatusBadge from '@/components/common/StatusBadge'
import { useDebounced } from '@/hooks/useDebounced'
import { usePayments } from '@/hooks/useFees'
import { formatDateTime, formatMoney, formatReceiptNo } from '@/lib/format'

/** Every payment, newest first, with its receipt. */
export default function Payments({ receiptPath }) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const [page, setPage] = useState(0)
  const search = useDebounced(text)
  const query = usePayments({ page, search: search || undefined })
  const columns = [
    {
      key: 'receipt',
      header: t('fees.receiptNo'),
      className: 'whitespace-normal',
      cell: (payment) => (
        <Link to={receiptPath(payment.id)} className="rounded-sm font-medium text-primary tabular-nums underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
          {formatReceiptNo(payment.receiptNo)}
        </Link>
      ),
    },
    {
      key: 'student',
      header: t('fields.student'),
      className: 'whitespace-normal',
      cell: (payment) => (
        <>
          <p className="font-medium">{payment.studentName}</p>
          <p className="text-xs text-muted-foreground tabular-nums">{payment.studentNo}</p>
          <p className="text-xs text-muted-foreground sm:hidden">{formatDateTime(payment.receivedAt)}</p>
        </>
      ),
    },
    {
      key: 'amount',
      header: t('fees.amount'),
      cell: (payment) => (
        <>
          <p className={payment.voided ? 'text-muted-foreground tabular-nums line-through' : 'tabular-nums'}>{formatMoney(payment.amount)}</p>
          {payment.voided ? <StatusBadge status="VOID" /> : <p className="text-xs text-muted-foreground">{t(`fees.methods.${payment.method}`)}</p>}
        </>
      ),
    },
    { key: 'when', header: t('fees.receivedAt'), className: 'hidden sm:table-cell', cell: (payment) => formatDateTime(payment.receivedAt) },
    { key: 'by', header: t('fees.receivedBy'), className: 'hidden lg:table-cell', cell: (payment) => payment.receivedBy },
  ]
  return (
    <>
      <div className="mb-4">
        <SearchInput
          label={t('fees.searchPayments')}
          value={text}
          onChange={(value) => {
            setText(value)
            setPage(0)
          }}
        />
      </div>
      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <DataTable
          columns={columns}
          query={query}
          onPageChange={setPage}
          empty={<EmptyState icon={ReceiptText} title={t(search ? 'common.noMatches' : 'fees.noPayments')} description={search ? t('common.changeFilters') : undefined} />}
        />
      </section>
    </>
  )
}
