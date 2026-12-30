import { GraduationCap, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import DataTable from '@/components/common/DataTable'
import EmptyState from '@/components/common/EmptyState'
import FilterSelect from '@/components/common/FilterSelect'
import PageHeader from '@/components/common/PageHeader'
import SearchInput from '@/components/common/SearchInput'
import StatusBadge from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { useOpenClasses } from '@/hooks/useClasses'
import { useDebounced } from '@/hooks/useDebounced'
import { useStudents } from '@/hooks/useStudents'
import { formatPhone } from '@/lib/format'
import { hallNames } from '@/lib/timetable'
import { GRADES } from './grades'
import StudentDialog from './StudentDialog'

/** Tells the office who still has to set a password before logging in. */
function NoPassword({ person }) {
  const { t } = useTranslation()
  return person.passwordSet ? null : <p className="mt-1 text-xs text-muted-foreground">{t('status.NOT_JOINED')}</p>
}

function ClassHalls({ student }) {
  const { t } = useTranslation()
  return student.classes?.map((item) => (
    <div key={item.enrolmentId} className="text-xs [&+&]:mt-1.5 md:text-sm">
      <p>{item.className}</p>
      <p className="text-xs text-muted-foreground">{hallNames(item.slots) || t('classes.noHall')}</p>
    </div>
  ))
}

export default function Students() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState({ search: '', grade: null, classId: null, status: null })
  const { data: classes } = useOpenClasses()
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState(null)
  const search = useDebounced(filters.search)
  const query = useStudents({
    page,
    search: search || undefined,
    grade: filters.grade ?? undefined,
    classId: filters.classId ?? undefined,
    status: filters.status ?? undefined,
  })
  const change = (name) => (value) => {
    setFilters((current) => ({ ...current, [name]: value }))
    setPage(0)
  }

  const columns = [
    {
      key: 'name',
      header: t('students.student'),
      className: 'whitespace-normal',
      cell: (student) => (
        <>
          <p className="font-medium">{student.fullName}</p>
          <p className="text-xs text-muted-foreground tabular-nums">{student.studentNo}</p>
          <div className="mt-1 md:hidden">
            <ClassHalls student={student} />
          </div>
        </>
      ),
    },
    { key: 'grade', header: t('fields.grade'), className: 'hidden sm:table-cell', cell: (student) => t('students.gradeNumber', { grade: student.grade }) },
    {
      key: 'classes',
      header: t('students.classesAndHalls'),
      className: 'hidden whitespace-normal md:table-cell',
      cell: (student) => (student.classes?.length ? <ClassHalls student={student} /> : '–'),
    },
    { key: 'school', header: t('fields.school'), className: 'hidden xl:table-cell', cell: (student) => student.school },
    {
      key: 'contact',
      header: t('students.contact'),
      className: 'hidden sm:table-cell',
      cell: (student) => {
        const parent = student.parents.find((person) => person.primary)
        return parent ? (
          <>
            <p>{parent.fullName}</p>
            <p className="text-xs text-muted-foreground tabular-nums">{formatPhone(parent.mobile)}</p>
            {student.status === 'ACTIVE' && <NoPassword person={parent} />}
          </>
        ) : (
          formatPhone(student.mobile) || '–'
        )
      },
    },
    {
      key: 'status',
      header: t('fields.status'),
      className: 'hidden sm:table-cell',
      cell: (student) => (
        <>
          <StatusBadge status={student.status} />
          {student.status === 'ACTIVE' && <NoPassword person={student} />}
        </>
      ),
    },
    {
      key: 'edit',
      header: <span className="sr-only">{t('common.edit')}</span>,
      className: 'text-right',
      cell: (student) => (
        <Button variant="outline" size="sm" onClick={() => setEditing(student)} aria-label={t('students.editStudent', { name: student.fullName })}>
          {t('common.edit')}
        </Button>
      ),
    },
  ]
  const add = (
    <Button onClick={() => setEditing({})}>
      <Plus aria-hidden />
      {t('students.add')}
    </Button>
  )
  /** Newer than the student the dialog was opened with. */
  const current = query.data?.items.find(({ id }) => id === editing?.id) ?? editing
  const filtered = Boolean(filters.search || filters.grade || filters.classId || filters.status)
  return (
    <>
      <PageHeader title={t('nav.students')} description={t('students.text')}>
        {add}
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput label={t('students.search')} value={filters.search} onChange={change('search')} />
        <FilterSelect
          label={t('fields.grade')}
          allLabel={t('students.allGrades')}
          value={filters.grade}
          onChange={change('grade')}
          options={GRADES.map((grade) => ({ value: grade, label: t('students.gradeNumber', { grade }) }))}
        />
        <FilterSelect
          label={t('fields.class')}
          allLabel={t('students.allClasses')}
          value={filters.classId}
          onChange={change('classId')}
          options={(classes?.items ?? []).map((item) => ({ value: String(item.id), label: item.name }))}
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
              icon={GraduationCap}
              title={t(filtered ? 'common.noMatches' : 'students.empty')}
              description={t(filtered ? 'common.changeFilters' : 'students.emptyText')}
            >
              {!filtered && add}
            </EmptyState>
          }
        />
      </section>
      {editing && <StudentDialog student={editing} classes={current.classes} cardNumber={current.cardNumber} onClose={() => setEditing(null)} />}
    </>
  )
}
