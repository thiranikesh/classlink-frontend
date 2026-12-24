import { Plus, UsersRound } from 'lucide-react'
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
import { useStaff } from '@/hooks/useStaff'
import { formatPhone } from '@/lib/format'
import StaffDialog from './StaffDialog'

export default function Staff() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState(null)
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState(null)
  const query = useStaff({ page, role: role ?? undefined, search: useDebounced(search) || undefined })

  const columns = [
    {
      key: 'name',
      header: t('fields.fullName'),
      cell: (person) => (
        <>
          <p className="font-medium">{person.fullName}</p>
          <p className="text-xs text-muted-foreground">{person.email}</p>
        </>
      ),
    },
    { key: 'role', header: t('fields.role'), cell: (person) => t(`roles.${person.role}`) },
    { key: 'mobile', header: t('fields.mobile'), cell: (person) => formatPhone(person.mobile) },
    {
      key: 'status',
      header: t('fields.status'),
      cell: (person) => <StatusBadge status={person.status === 'ACTIVE' && !person.passwordSet ? 'NOT_JOINED' : person.status} />,
    },
    {
      key: 'edit',
      header: <span className="sr-only">{t('common.edit')}</span>,
      className: 'text-right',
      cell: (person) => (
        <Button variant="outline" size="sm" onClick={() => setEditing(person)} aria-label={t('staff.editPerson', { name: person.fullName })}>
          {t('common.edit')}
        </Button>
      ),
    },
  ]
  const add = (
    <Button onClick={() => setEditing({})}>
      <Plus aria-hidden />
      {t('staff.add')}
    </Button>
  )
  const filtered = Boolean(search || role)
  return (
    <>
      <PageHeader title={t('nav.staff')} description={t('staff.text')}>
        {add}
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput label={t('staff.search')} value={search} onChange={(value) => { setSearch(value); setPage(0) }} />
        <FilterSelect
          label={t('fields.role')}
          allLabel={t('staff.allRoles')}
          value={role}
          onChange={(value) => { setRole(value); setPage(0) }}
          options={['OFFICE', 'TEACHER'].map((value) => ({ value, label: t(`roles.${value}`) }))}
        />
      </div>
      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <DataTable
          columns={columns}
          query={query}
          onPageChange={setPage}
          empty={
            <EmptyState icon={UsersRound} title={t(filtered ? 'common.noMatches' : 'staff.empty')} description={t(filtered ? 'common.changeFilters' : 'staff.emptyText')}>
              {!filtered && add}
            </EmptyState>
          }
        />
      </section>
      {editing && <StaffDialog person={editing} onClose={() => setEditing(null)} />}
    </>
  )
}
