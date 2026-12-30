import { History } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import DataTable from '@/components/common/DataTable'
import EmptyState from '@/components/common/EmptyState'
import FilterSelect from '@/components/common/FilterSelect'
import PageHeader from '@/components/common/PageHeader'
import SearchInput from '@/components/common/SearchInput'
import { Input } from '@/components/ui/input'
import { useAuditLog } from '@/hooks/useAuditLog'
import { useDebounced } from '@/hooks/useDebounced'
import { formatDate, formatDateTime, formatLocal, formatMoney, formatMonth, formatPhone } from '@/lib/format'

const ACTIONS = [
  'SETTINGS_CHANGED', 'ACCOUNT_CREATED', 'ACCOUNT_DEACTIVATED', 'ACCOUNT_REACTIVATED', 'ACCOUNT_ROLE_CHANGED',
  'CLASS_FEE_CHANGED', 'ENROLMENT_STARTED', 'ENROLMENT_ENDED',
  'SESSION_CANCELLED', 'SESSION_MOVED', 'PUBLISHED_MARK_CHANGED', 'CONVERSATION_READ',
  'FEE_WAIVED', 'PAYMENT_VOIDED', 'CARD_REPLACED', 'CARD_REMOVED',
  'ATTENDANCE_CHANGED', 'STUDENT_LET_IN',
  'INSTITUTE_APPROVED', 'INSTITUTE_SUSPENDED', 'INSTITUTE_REACTIVATED', 'INSTITUTE_LIMITS_CHANGED',
]

const FORMATS = {
  contactPhone: formatPhone, mobile: formatPhone, monthlyFee: formatMoney,
  month: formatMonth, startDate: formatDate, endDate: formatDate, startsAt: formatLocal, endsAt: formatLocal,
}
const VALUE_TEXTS = { role: 'roles', status: 'status', attendance: 'status', joinFeeRule: 'settings.joinFeeRules', logo: 'audit.logo', marks: 'audit.marks' }

function valueText(name, value, t) {
  if (value === null || value === undefined || value === '') return '–'
  if (typeof value === 'boolean') return t(value ? 'common.yes' : 'common.no')
  if (VALUE_TEXTS[name]) return t(`${VALUE_TEXTS[name]}.${value}`, String(value))
  return FORMATS[name]?.(value) ?? String(value)
}

function DateFilter({ label, ...props }) {
  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      {label}
      <Input type="date" className="w-40 bg-card text-foreground" {...props} />
    </label>
  )
}

function Changes({ entry }) {
  const { t } = useTranslation()
  const names = Object.keys(entry.newValues ?? {})
  return (
    <div className="space-y-1 whitespace-normal">
      {names.map((name) => (
        <p key={name}>
          <span className="text-muted-foreground">{t(`fields.${name}`, name)}: </span>
          {entry.oldValues && entry.oldValues[name] !== entry.newValues[name] && (
            <>
              <del className="text-muted-foreground">{valueText(name, entry.oldValues[name], t)}</del>
              <span aria-hidden> → </span>
            </>
          )}
          <span className="font-medium">{valueText(name, entry.newValues[name], t)}</span>
        </p>
      ))}
      {entry.reason && <p className="italic">{entry.reason}</p>}
    </div>
  )
}

export default function AuditLog() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState({ from: '', to: '', action: null, actor: '' })
  const [page, setPage] = useState(0)
  const actor = useDebounced(filters.actor)
  const query = useAuditLog({
    page,
    from: filters.from || undefined,
    to: filters.to || undefined,
    action: filters.action ?? undefined,
    actor: actor || undefined,
  })
  const change = (name) => (value) => {
    setFilters((current) => ({ ...current, [name]: value }))
    setPage(0)
  }
  const columns = [
    { key: 'when', header: t('audit.when'), cell: (entry) => <time dateTime={entry.createdAt}>{formatDateTime(entry.createdAt)}</time> },
    {
      key: 'who',
      header: t('audit.who'),
      cell: (entry) => (
        <>
          <p className="font-medium">{entry.actorName}</p>
          <p className="text-xs text-muted-foreground">{t(`roles.${entry.actorRole}`)}</p>
        </>
      ),
    },
    { key: 'action', header: t('audit.action'), cell: (entry) => t(`audit.actions.${entry.action}`) },
    { key: 'changes', header: t('audit.changes'), cell: (entry) => <Changes entry={entry} /> },
  ]
  return (
    <>
      <PageHeader title={t('nav.auditLog')} description={t('audit.text')} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput label={t('audit.search')} value={filters.actor} onChange={change('actor')} />
        <FilterSelect
          label={t('audit.action')}
          allLabel={t('audit.allActions')}
          value={filters.action}
          onChange={change('action')}
          options={ACTIONS.map((action) => ({ value: action, label: t(`audit.actions.${action}`) }))}
        />
        <DateFilter label={t('common.from')} value={filters.from} max={filters.to || undefined} onChange={(event) => change('from')(event.target.value)} />
        <DateFilter label={t('common.to')} value={filters.to} min={filters.from || undefined} onChange={(event) => change('to')(event.target.value)} />
      </div>
      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <DataTable columns={columns} query={query} onPageChange={setPage} empty={<EmptyState icon={History} title={t('audit.empty')} description={t('common.changeFilters')} />} />
      </section>
    </>
  )
}
