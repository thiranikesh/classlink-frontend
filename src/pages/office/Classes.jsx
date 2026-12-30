import { BookOpen, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import DataTable from '@/components/common/DataTable'
import EmptyState from '@/components/common/EmptyState'
import FilterSelect from '@/components/common/FilterSelect'
import PageHeader from '@/components/common/PageHeader'
import SearchInput from '@/components/common/SearchInput'
import StatusBadge from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { useClasses } from '@/hooks/useClasses'
import { useDebounced } from '@/hooks/useDebounced'
import { formatMoney } from '@/lib/format'
import ClassDialog from './ClassDialog'
import { GRADES } from './grades'
import { hallNames, slotText } from '@/lib/timetable'

function ClassTime({ slot }) {
  const { t } = useTranslation()
  return (
    <div className="[&+&]:mt-1.5">
      <p>{slotText(slot, t)}</p>
      <p className="text-xs text-muted-foreground">{slot.hallName}</p>
    </div>
  )
}

export default function Classes() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [filters, setFilters] = useState({ search: '', grade: null, status: null })
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState(null)
  const search = useDebounced(filters.search)
  const query = useClasses({
    page,
    search: search || undefined,
    grade: filters.grade ?? undefined,
    status: filters.status ?? undefined,
  })
  const change = (name) => (value) => {
    setFilters((current) => ({ ...current, [name]: value }))
    setPage(0)
  }
  const columns = [
    {
      key: 'name',
      header: t('fields.class'),
      className: 'whitespace-normal',
      cell: (item) => (
        <>
          <Link to={String(item.id)} className="rounded-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
            {item.name}
          </Link>
          <p className="text-xs text-muted-foreground">
            {item.subject} · {t('students.gradeNumber', { grade: item.grade })}
          </p>
          <p className="text-xs text-muted-foreground lg:hidden">{hallNames(item.slots) || t('classes.noHall')}</p>
        </>
      ),
    },
    { key: 'teacher', header: t('fields.teacher'), className: 'hidden md:table-cell', cell: (item) => item.teacherName },
    {
      key: 'times',
      header: t('classes.timesAndHall'),
      className: 'hidden lg:table-cell',
      cell: (item) => (item.slots.length ? item.slots.map((slot) => <ClassTime key={slot.id} slot={slot} />) : '–'),
    },
    { key: 'fee', header: t('fields.monthlyFee'), className: 'hidden sm:table-cell', cell: (item) => <span className="tabular-nums">{formatMoney(item.monthlyFee)}</span> },
    {
      key: 'seats',
      header: t('classes.seats'),
      cell: (item) => (
        <>
          <p className="tabular-nums">{t('classes.seatsTaken', { taken: item.enrolled, capacity: item.capacity })}</p>
          {item.enrolled >= item.capacity && <p className="text-xs font-medium text-warning">{t('classes.full')}</p>}
        </>
      ),
    },
    { key: 'status', header: t('fields.status'), className: 'hidden sm:table-cell', cell: (item) => <StatusBadge status={item.status} /> },
    {
      key: 'edit',
      header: <span className="sr-only">{t('common.edit')}</span>,
      className: 'text-right',
      cell: (item) => (
        <Button variant="outline" size="sm" onClick={() => setEditing(item)} aria-label={t('classes.editOne', { name: item.name })}>
          {t('common.edit')}
        </Button>
      ),
    },
  ]
  const add = (
    <Button onClick={() => setEditing({})}>
      <Plus aria-hidden />
      {t('classes.add')}
    </Button>
  )
  const filtered = Boolean(filters.search || filters.grade || filters.status)
  return (
    <>
      <PageHeader title={t('nav.classes')} description={t('classes.text')}>
        {add}
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput label={t('classes.search')} value={filters.search} onChange={change('search')} />
        <FilterSelect
          label={t('fields.grade')}
          allLabel={t('students.allGrades')}
          value={filters.grade}
          onChange={change('grade')}
          options={GRADES.map((grade) => ({ value: grade, label: t('students.gradeNumber', { grade }) }))}
        />
        <FilterSelect
          label={t('fields.status')}
          allLabel={t('students.allStatuses')}
          value={filters.status}
          onChange={change('status')}
          options={['ACTIVE', 'INACTIVE'].map((status) => ({ value: status, label: t(`status.${status}`) }))}
        />
      </div>
      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <DataTable
          columns={columns}
          query={query}
          onPageChange={setPage}
          empty={
            <EmptyState
              icon={BookOpen}
              title={t(filtered ? 'common.noMatches' : 'classes.empty')}
              description={t(filtered ? 'common.changeFilters' : 'classes.emptyText')}
            >
              {!filtered && add}
            </EmptyState>
          }
        />
      </section>
      {editing && <ClassDialog tuitionClass={editing} onSaved={editing.id ? undefined : (saved) => navigate(String(saved.id))} onClose={() => setEditing(null)} />}
    </>
  )
}
