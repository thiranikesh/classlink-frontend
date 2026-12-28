import { DoorOpen, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import DataTable from '@/components/common/DataTable'
import EmptyState from '@/components/common/EmptyState'
import PageHeader from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { useHalls } from '@/hooks/useClasses'
import HallDialog from './HallDialog'

export default function Halls() {
  const { t } = useTranslation()
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState(null)
  const query = useHalls({ page })
  const columns = [
    { key: 'name', header: t('halls.name'), cell: (hall) => <span className="font-medium">{hall.name}</span> },
    { key: 'capacity', header: t('halls.seats'), cell: (hall) => <span className="tabular-nums">{hall.capacity}</span> },
    {
      key: 'edit',
      header: <span className="sr-only">{t('common.edit')}</span>,
      className: 'text-right',
      cell: (hall) => (
        <Button variant="outline" size="sm" onClick={() => setEditing(hall)} aria-label={t('halls.editHall', { name: hall.name })}>
          {t('common.edit')}
        </Button>
      ),
    },
  ]
  const add = (
    <Button onClick={() => setEditing({})}>
      <Plus aria-hidden />
      {t('halls.add')}
    </Button>
  )
  return (
    <>
      <PageHeader title={t('nav.halls')} description={t('halls.text')}>
        {add}
      </PageHeader>
      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <DataTable
          columns={columns}
          query={query}
          onPageChange={setPage}
          empty={
            <EmptyState icon={DoorOpen} title={t('halls.empty')} description={t('halls.emptyText')}>
              {add}
            </EmptyState>
          }
        />
      </section>
      {editing && <HallDialog hall={editing} onClose={() => setEditing(null)} />}
    </>
  )
}
