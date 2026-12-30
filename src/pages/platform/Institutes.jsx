import { Building2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import DataTable from '@/components/common/DataTable'
import EmptyState from '@/components/common/EmptyState'
import FilterSelect from '@/components/common/FilterSelect'
import PageHeader from '@/components/common/PageHeader'
import SearchInput from '@/components/common/SearchInput'
import StatusBadge from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { useDebounced } from '@/hooks/useDebounced'
import { useInstitutes } from '@/hooks/useInstitutes'
import { formatDate } from '@/lib/format'
import InstituteDialog from './InstituteDialog'

export default function Institutes() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('PENDING')
  const [page, setPage] = useState(0)
  const [openId, setOpenId] = useState(null)
  const query = useInstitutes({ page, status: status ?? undefined, search: useDebounced(search) || undefined })

  const columns = [
    {
      key: 'name',
      header: t('fields.instituteName'),
      cell: (institute) => (
        <>
          <p className="font-medium">{institute.name}</p>
          <p className="text-xs text-muted-foreground">{institute.code}</p>
        </>
      ),
    },
    { key: 'applied', header: t('platform.applied'), cell: (institute) => formatDate(institute.appliedAt) },
    { key: 'status', header: t('fields.status'), cell: (institute) => <StatusBadge status={institute.status} /> },
    {
      key: 'open',
      header: <span className="sr-only">{t('common.open')}</span>,
      className: 'text-right',
      cell: (institute) => (
        <Button variant="outline" size="sm" onClick={() => setOpenId(institute.id)} aria-label={t('platform.openInstitute', { name: institute.name })}>
          {t(institute.status === 'PENDING' ? 'platform.review' : 'common.open')}
        </Button>
      ),
    },
  ]
  return (
    <>
      <PageHeader title={t('nav.institutes')} description={t('platform.text')} />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput label={t('platform.search')} value={search} onChange={(value) => { setSearch(value); setPage(0) }} />
        <FilterSelect
          label={t('fields.status')}
          allLabel={t('platform.allStatuses')}
          value={status}
          onChange={(value) => { setStatus(value); setPage(0) }}
          options={['PENDING', 'ACTIVE', 'SUSPENDED', 'REJECTED'].map((value) => ({ value, label: t(`status.${value}`) }))}
        />
      </div>
      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <DataTable
          columns={columns}
          query={query}
          onPageChange={setPage}
          empty={
            <EmptyState
              icon={Building2}
              title={t(status === 'PENDING' && !search ? 'platform.noPending' : 'common.noMatches')}
              description={t(status === 'PENDING' && !search ? 'platform.noPendingText' : 'common.changeFilters')}
            />
          }
        />
      </section>
      {openId && <InstituteDialog id={openId} onClose={() => setOpenId(null)} />}
    </>
  )
}
