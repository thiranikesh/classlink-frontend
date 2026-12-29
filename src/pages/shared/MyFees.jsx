import { ReceiptText, UsersRound, Wallet } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import ChildPicker from '@/components/common/ChildPicker'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import PageHeader from '@/components/common/PageHeader'
import Pager from '@/components/common/Pager'
import StatusBadge from '@/components/common/StatusBadge'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import { useMyFees, useMyPayments } from '@/hooks/useFees'
import { useChildren } from '@/hooks/useTimetable'
import { formatDate, formatMoney, formatMonth, formatReceiptNo } from '@/lib/format'
import { HOME } from '@/routes/navigation'

/** The most the backend gives at once. */
const ALL = 100

function FeeCard({ fee }) {
  const { t } = useTranslation()
  return (
    <li className="rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold wrap-anywhere">{fee.className}</p>
          <p className="text-xs text-muted-foreground">{formatMonth(fee.month)}</p>
        </div>
        <StatusBadge status={fee.status} />
      </div>
      <p className="mt-2 text-xl font-semibold tabular-nums">{formatMoney(fee.amount)}</p>
      {fee.balance > 0 && (
        <p className="mt-1 text-sm text-muted-foreground">
          {fee.balance < fee.amount && <span className="block tabular-nums">{t('fees.toPayAmount', { amount: formatMoney(fee.balance) })}</span>}
          {t('fees.dueOn', { date: formatDate(fee.dueDate) })}
        </p>
      )}
    </li>
  )
}

function PaymentList({ studentId }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [page, setPage] = useState(0)
  const { data, error, refetch } = useMyPayments({ studentId, page }, true)
  let content
  if (error && !data) content = <ErrorState error={error} onRetry={refetch} />
  else if (!data) content = <Skeleton className="h-24 rounded-2xl" />
  else if (!data.items.length) content = <p className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground shadow-sm">{t('fees.noPayments')}</p>
  else {
    content = (
      <>
        <ul className="divide-y overflow-hidden rounded-2xl border bg-card shadow-sm">
          {data.items.map((payment) => (
            <li key={payment.id}>
              <Link to={`${HOME[user.role]}/fees/receipts/${payment.id}`} className="flex items-center gap-3 px-4 py-3 outline-none hover:bg-accent focus-visible:bg-accent">
                <ReceiptText className="size-5 shrink-0 text-primary" aria-hidden />
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block font-medium">
                    {t('fees.receipt')} {formatReceiptNo(payment.receiptNo)}
                  </span>
                  <span className="block text-xs text-muted-foreground">{formatDate(payment.receivedAt)}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className={payment.voided ? 'block text-sm text-muted-foreground tabular-nums line-through' : 'text-sm font-medium tabular-nums'}>{formatMoney(payment.amount)}</span>
                  {payment.voided && <StatusBadge status="VOID" />}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Pager page={data.page} totalPages={data.totalPages} onChange={setPage} />
      </>
    )
  }
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-semibold">{t('fees.tabs.payments')}</h2>
      {content}
    </section>
  )
}

/** Fees and receipts for students, and for parents who choose a child (FEE-14). */
export default function MyFees() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const isParent = user.role === 'PARENT'
  const [childId, setChildId] = useState(null)
  const children = useChildren(isParent)
  const studentId = isParent ? (childId ?? children.data?.[0]?.id) : undefined
  const { data, error, refetch } = useMyFees({ studentId, size: ALL }, !isParent || studentId !== undefined)

  let content
  if (isParent && children.error && !children.data) content = <ErrorState error={children.error} onRetry={children.refetch} />
  else if (isParent && children.data?.length === 0) content = <EmptyState icon={UsersRound} title={t('timetable.noChildren')} />
  else if (error && !data) content = <ErrorState error={error} onRetry={refetch} />
  else if (!data) content = <Skeleton role="status" aria-label={t('common.loading')} className="h-64 rounded-2xl" />
  else if (!data.items.length) {
    content = (
      <div className="rounded-2xl border bg-card shadow-sm">
        <EmptyState icon={Wallet} title={t('fees.empty')} description={t('fees.myEmptyText')} />
      </div>
    )
  } else {
    const total = data.items.reduce((sum, { balance }) => sum + Math.round(balance * 100), 0) / 100
    content = (
      <>
        <div className="mb-4 rounded-2xl bg-sidebar p-5 text-sidebar-foreground">
          <p className="text-sm">{t(total > 0 ? 'fees.totalToPay' : 'fees.allPaid')}</p>
          <p className="mt-1 text-3xl font-semibold text-white tabular-nums">{formatMoney(total)}</p>
          {total > 0 && <p className="mt-1 text-sm">{t('fees.payAtOffice')}</p>}
        </div>
        <ul className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((fee) => (
            <FeeCard key={fee.id} fee={fee} />
          ))}
        </ul>
        <PaymentList key={studentId} studentId={studentId} />
      </>
    )
  }
  return (
    <>
      <PageHeader title={t('nav.fees')} description={t('fees.myText')} />
      <ChildPicker childList={children.data} value={studentId} onChange={setChildId} />
      {content}
    </>
  )
}
