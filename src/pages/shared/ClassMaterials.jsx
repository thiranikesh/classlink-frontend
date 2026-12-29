import { Download, ExternalLink, FileText, Image, Link2, LoaderCircle, Pencil, Plus, Presentation, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import DataTable from '@/components/common/DataTable'
import EmptyState from '@/components/common/EmptyState'
import FormDialog from '@/components/common/FormDialog'
import { Button } from '@/components/ui/button'
import { useDeleteMaterial, useDownloadMaterial, useMaterials } from '@/hooks/useMaterials'
import { errorMessage, showFormError } from '@/lib/errors'
import { formatDate, formatFileSize } from '@/lib/format'
import MaterialDialog from './MaterialDialog'

const ICONS = { PDF: FileText, DOCX: FileText, PPTX: Presentation, PNG: Image, JPG: Image, LINK: Link2 }

function Details({ material }) {
  const { t } = useTranslation()
  const { type, title, topic, description, fileSize, createdAt } = material
  const Icon = ICONS[type]
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary">
        <Icon className="size-4.5" aria-hidden />
      </span>
      <div className="min-w-0 space-y-0.5">
        <p className="font-medium wrap-anywhere">{title}</p>
        {topic && <p className="text-xs font-medium text-primary wrap-anywhere">{topic}</p>}
        {description && <p className="text-sm wrap-anywhere whitespace-pre-line text-muted-foreground">{description}</p>}
        <p className="text-xs text-muted-foreground">{[t(`materials.types.${type}`), fileSize && formatFileSize(fileSize), formatDate(createdAt)].filter(Boolean).join(' · ')}</p>
      </div>
    </div>
  )
}

function OpenButton({ material }) {
  const { t } = useTranslation()
  const { mutate: download, isPending } = useDownloadMaterial()
  if (material.link) {
    return (
      <Button asChild variant="outline" size="icon-sm">
        <a href={material.link} target="_blank" rel="noopener noreferrer" aria-label={t('materials.open', { title: material.title })}>
          <ExternalLink />
        </a>
      </Button>
    )
  }
  return (
    <Button
      variant="outline"
      size="icon-sm"
      disabled={isPending}
      aria-busy={isPending}
      aria-label={t('materials.download', { title: material.title })}
      onClick={() => download(material, { onError: (error) => toast.error(errorMessage(error, t)) })}
    >
      {isPending ? <LoaderCircle className="animate-spin" /> : <Download />}
    </Button>
  )
}

function DeleteDialog({ material, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: remove } = useDeleteMaterial()
  const submit = async (_, helpers) => {
    helpers.setStatus(null)
    try {
      await remove(material.id)
      toast.success(t('materials.deleted'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t('materials.delete')}
      description={t('materials.deleteText', { title: material.title })}
      initialValues={{}}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t('materials.delete')}
      destructive
    />
  )
}

/** The files and links of one class (CLS-11). */
export default function ClassMaterials({ classId, canManage }) {
  const { t } = useTranslation()
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const query = useMaterials({ classId, page })
  // Deleting the only item of the last page would otherwise leave an empty page.
  if (page > 0 && query.data && !query.isPlaceholderData && page >= query.data.totalPages) setPage(Math.max(query.data.totalPages - 1, 0))

  const columns = [
    { key: 'details', header: t('materials.title'), className: 'whitespace-normal [td&]:align-top', cell: (material) => <Details material={material} /> },
    {
      key: 'actions',
      header: <span className="sr-only">{t('materials.actions')}</span>,
      className: 'w-0 pl-0 text-right [td&]:align-top',
      cell: (material) => (
        <div className="flex justify-end gap-1.5 max-sm:flex-col">
          <OpenButton material={material} />
          {canManage && (
            <>
              <Button variant="ghost" size="icon-sm" aria-label={t('materials.editOne', { title: material.title })} onClick={() => setEditing(material)}>
                <Pencil />
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label={t('materials.deleteOne', { title: material.title })} onClick={() => setDeleting(material)}>
                <Trash2 className="text-destructive" />
              </Button>
            </>
          )}
        </div>
      ),
    },
  ]
  return (
    <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5">
        <h2 className="font-semibold">{t('nav.materials')}</h2>
        {canManage && (
          <Button size="sm" onClick={() => setEditing({})}>
            <Plus aria-hidden />
            {t('materials.add')}
          </Button>
        )}
      </header>
      <DataTable
        columns={columns}
        query={query}
        onPageChange={setPage}
        empty={<EmptyState icon={FileText} title={t('materials.empty')} description={t(canManage ? 'materials.emptyManage' : 'materials.emptyText')} />}
      />
      {editing && <MaterialDialog classId={classId} material={editing} onClose={() => setEditing(null)} />}
      {deleting && <DeleteDialog material={deleting} onClose={() => setDeleting(null)} />}
    </section>
  )
}
