import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

/** Moves between pages of a list. Nothing is shown when there is only one. */
export default function Pager({ page, totalPages, onChange }) {
  const { t } = useTranslation()
  if (!(totalPages > 1)) return null
  return (
    <nav aria-label={t('common.pages')} className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
      <span>{t('common.pageOf', { page: page + 1, total: totalPages })}</span>
      <span className="flex gap-2">
        <Button variant="outline" size="icon-sm" aria-label={t('common.previousPage')} disabled={page === 0} onClick={() => onChange(page - 1)}>
          <ChevronLeft />
        </Button>
        <Button variant="outline" size="icon-sm" aria-label={t('common.nextPage')} disabled={page + 1 >= totalPages} onClick={() => onChange(page + 1)}>
          <ChevronRight />
        </Button>
      </span>
    </nav>
  )
}
