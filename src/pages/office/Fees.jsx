import { HandCoins, Wallet } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import DataTable from '@/components/common/DataTable'
import EmptyState from '@/components/common/EmptyState'
import FilterSelect from '@/components/common/FilterSelect'
import PageHeader from '@/components/common/PageHeader'
import SearchInput from '@/components/common/SearchInput'
import StatTiles from '@/components/common/StatTiles'
import StatusBadge from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { useClasses } from '@/hooks/useClasses'
import { useDebounced } from '@/hooks/useDebounced'
import { useFees, useFeeSummary } from '@/hooks/useFees'
import { formatDate, formatMoney, formatMonth } from '@/lib/format'
import { HOME } from '@/routes/navigation'
import { today } from '@/validation/studentSchemas'
import PaymentDialog from './PaymentDialog'
import Payments from './Payments'
import WaiverDialog from './WaiverDialog'

const TO_PAY = 'TO_PAY'
const STATUSES = ['OVERDUE', 'UNPAID', 'PARTLY_PAID', 'PAID', 'WAIVED', 'FREE']

/** This month and the 11 before it, such as 2026-12. */
function recentMonths() {
  const [year, month] = today().split('-').map(Number)
  return Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(year, month - 1 - i, 1)).toISOString().slice(0, 7))
}

function MonthlyFees({ onPay, onWaive }) {
  const { t } = useTranslation()
  const [months] = useState(recentMonths)
  const [filters, setFilters] = useState({ search: '', month: months[0], classId: null, status: null })
  const [page, setPage] = useState(0)
  const search = useDebounced(filters.search)
  const { data: classes } = useClasses({ size: 100 })
  const { month, classId, status } = filters
  const query = useFees({
    page,
    search: search || undefined,
    month: month ?? undefined,
    classId: classId ?? undefined,
    toPay: status === TO_PAY || undefined,
    status: status && status !== TO_PAY ? status : undefined,
  })
  const { data: summary } = useFeeSummary({ month: month ?? undefined, classId: classId ?? undefined })
  const change = (name) => (value) => {
    setFilters((current) => ({ ...current, [name]: value }))
    setPage(0)
  }
  const actions = (fee) => (
    <>
      <Button size="sm" onClick={() => onPay(fee)} aria-label={t('fees.payFor', { name: fee.studentName, className: fee.className })}>
        {t('fees.pay')}
      </Button>
      <Button size="sm" variant="outline" onClick={() => onWaive(fee)} aria-label={t('fees.waiveFor', { name: fee.studentName, className: fee.className })}>
        {t('fees.waiveShort')}
      </Button>
    </>
  )
  const columns = [
    {
      key: 'student',
      header: t('fields.student'),
      className: 'whitespace-normal',
      cell: (fee) => (
        <>
          <p className="font-medium">{fee.studentName}</p>
          <p className="text-xs text-muted-foreground tabular-nums">{fee.studentNo}</p>
          <p className="mt-1 text-xs text-muted-foreground md:hidden">
            {fee.className} · {formatMonth(fee.month)}
          </p>
        </>
      ),
    },
    {
      key: 'class',
      header: t('fields.class'),
      className: 'hidden whitespace-normal md:table-cell',
      cell: (fee) => (
        <>
          <p>{fee.className}</p>
          <p className="text-xs text-muted-foreground">{formatMonth(fee.month)}</p>
        </>
      ),
    },
    { key: 'amount', header: t('fees.fee'), className: 'hidden lg:table-cell', cell: (fee) => <span className="tabular-nums">{formatMoney(fee.amount)}</span> },
    {
      key: 'balance',
      header: t('fees.toPay'),
      cell: (fee) => (
        <>
          <p className="mb-1 tabular-nums">{fee.balance > 0 ? formatMoney(fee.balance) : '–'}</p>
          <StatusBadge status={fee.status} />
          {/* There is no room for another column on a phone. */}
          {fee.balance > 0 && <div className="mt-2 flex flex-col items-start gap-1.5 sm:hidden">{actions(fee)}</div>}
        </>
      ),
    },
    { key: 'due', header: t('fees.dueDate'), className: 'hidden sm:table-cell', cell: (fee) => (fee.balance > 0 ? formatDate(fee.dueDate) : '–') },
    {
      key: 'actions',
      header: <span className="sr-only">{t('fees.record')}</span>,
      className: 'hidden text-right sm:table-cell',
      cell: (fee) => fee.balance > 0 && <div className="flex justify-end gap-1.5">{actions(fee)}</div>,
    },
  ]
  const filtered = Boolean(search || classId || status)
  return (
    <>
      {month && summary && (
        <div className="mb-4">
          <StatTiles
            inline
            items={['billed', 'collected', 'waivedTotal', 'outstanding'].map((name) => ({ label: t(`fees.${name}`), value: <span className="text-base whitespace-nowrap sm:text-2xl">{formatMoney(summary[name === 'waivedTotal' ? 'waived' : name])}</span> }))}
          />
        </div>
      )}
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput label={t('fees.search')} value={filters.search} onChange={change('search')} />
        <FilterSelect label={t('fees.month')} allLabel={t('fees.allMonths')} value={month} onChange={change('month')} options={months.map((value) => ({ value, label: formatMonth(value) }))} />
        <FilterSelect
          label={t('fields.class')}
          allLabel={t('students.allClasses')}
          value={classId}
          onChange={change('classId')}
          options={(classes?.items ?? []).map((item) => ({ value: String(item.id), label: item.name }))}
        />
        <FilterSelect
          label={t('fields.status')}
          allLabel={t('students.allStatuses')}
          value={status}
          onChange={change('status')}
          options={[{ value: TO_PAY, label: t('fees.notFullyPaid') }, ...STATUSES.map((value) => ({ value, label: t(`status.${value}`) }))]}
        />
      </div>
      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <DataTable
          columns={columns}
          query={query}
          onPageChange={setPage}
          empty={<EmptyState icon={Wallet} title={t(filtered ? 'common.noMatches' : 'fees.empty')} description={t(filtered ? 'common.changeFilters' : 'fees.emptyText')} />}
        />
      </section>
    </>
  )
}

export default function Fees() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('monthly')
  const [paying, setPaying] = useState(null)
  const [waiving, setWaiving] = useState(null)
  const receiptPath = (id) => `${HOME[user.role]}/fees/receipts/${id}`
  return (
    <>
      <PageHeader title={t('nav.fees')} description={t('fees.text')}>
        <Button onClick={() => setPaying({})}>
          <HandCoins aria-hidden />
          {t('fees.record')}
        </Button>
      </PageHeader>
      <div role="group" aria-label={t('nav.fees')} className="mb-4 flex flex-wrap gap-2">
        {['monthly', 'payments'].map((name) => (
          <Button key={name} size="sm" variant={tab === name ? 'secondary' : 'ghost'} aria-pressed={tab === name} onClick={() => setTab(name)}>
            {t(`fees.tabs.${name}`)}
          </Button>
        ))}
      </div>
      {tab === 'monthly' ? <MonthlyFees onPay={setPaying} onWaive={setWaiving} /> : <Payments receiptPath={receiptPath} />}
      {paying && <PaymentDialog fee={paying.id ? paying : undefined} onClose={() => setPaying(null)} onPaid={(id) => navigate(receiptPath(id))} />}
      {waiving && <WaiverDialog fee={waiving} onClose={() => setWaiving(null)} />}
    </>
  )
}
