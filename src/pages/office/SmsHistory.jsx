import { MessageSquareText } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import DataTable from '@/components/common/DataTable'
import EmptyState from '@/components/common/EmptyState'
import FilterSelect from '@/components/common/FilterSelect'
import PageHeader from '@/components/common/PageHeader'
import SearchInput from '@/components/common/SearchInput'
import StatusBadge from '@/components/common/StatusBadge'
import { useDebounced } from '@/hooks/useDebounced'
import { useSmsHistory } from '@/hooks/useSmsHistory'
import { formatDateTime, formatPhone } from '@/lib/format'

const STATUSES = ['QUEUED', 'SENDING', 'SENT', 'FAILED', 'UNCONFIRMED', 'NOT_SENT_LIMIT']

/** Every SMS of the institute, newest first (SMS-8). */
export default function SmsHistory() {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const [status, setStatus] = useState(null)
  const [page, setPage] = useState(0)
  const mobile = useDebounced(text)
  const query = useSmsHistory({ page, mobile: mobile || undefined, status: status ?? undefined })
  const isFiltered = Boolean(mobile || status)
  const columns = [
    {
      key: 'message',
      header: t('sms.message'),
      className: 'whitespace-normal',
      cell: (sms) => (
        <>
          <p className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground md:hidden">
            <span className="tabular-nums">{formatPhone(sms.recipient)}</span>
            <span>{formatDateTime(sms.time)}</span>
            <StatusBadge status={sms.status} />
          </p>
          {sms.text ? <p className="max-w-prose break-words">{sms.text}</p> : <p className="text-muted-foreground italic">{t('sms.codeHidden')}</p>}
        </>
      ),
    },
    { key: 'to', header: t('sms.to'), className: 'hidden md:table-cell', cell: (sms) => <span className="tabular-nums">{formatPhone(sms.recipient)}</span> },
    { key: 'time', header: t('sms.time'), className: 'hidden md:table-cell', cell: (sms) => <time dateTime={sms.time}>{formatDateTime(sms.time)}</time> },
    { key: 'status', header: t('fields.status'), className: 'hidden md:table-cell', cell: (sms) => <StatusBadge status={sms.status} /> },
  ]
  const change = (setValue) => (value) => {
    setValue(value)
    setPage(0)
  }
  return (
    <>
      <PageHeader title={t('nav.sms')} description={t('sms.description')} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput label={t('sms.search')} value={text} onChange={change(setText)} />
        <FilterSelect
          label={t('fields.status')}
          allLabel={t('sms.allStatuses')}
          value={status}
          onChange={change(setStatus)}
          options={STATUSES.map((value) => ({ value, label: t(`status.${value}`) }))}
        />
      </div>
      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <DataTable
          columns={columns}
          query={query}
          onPageChange={setPage}
          empty={<EmptyState icon={MessageSquareText} title={t(isFiltered ? 'common.noMatches' : 'sms.empty')} description={t(isFiltered ? 'common.changeFilters' : 'sms.emptyText')} />}
        />
      </section>
    </>
  )
}
