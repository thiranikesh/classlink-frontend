import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import ErrorState from './ErrorState'

/**
 * A paged table with loading, error and empty states.
 * Columns are { key, header, cell(row), className }, and query is a TanStack Query result.
 */
export default function DataTable({ columns, query, empty, onPageChange }) {
  const { t } = useTranslation()
  const { data, error, isPending, isPlaceholderData, refetch } = query

  if (error && !data) return <ErrorState error={error} onRetry={refetch} />
  if (data && data.items.length === 0) return empty

  return (
    <div aria-busy={isPending || isPlaceholderData}>
      <Table className={cn(isPlaceholderData && 'opacity-60')}>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map(({ key, header, className }) => (
              <TableHead key={key} className={cn('px-4 text-xs font-medium text-muted-foreground', className)}>
                {header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isPending
            ? Array.from({ length: 5 }, (_, row) => (
                <TableRow key={row}>
                  {columns.map(({ key, className }) => (
                    <TableCell key={key} className={cn('px-4 py-3.5', className)}>
                      <Skeleton className="h-4 w-full max-w-36" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : data.items.map((row) => (
                <TableRow key={row.id}>
                  {columns.map(({ key, cell, className }) => (
                    <TableCell key={key} className={cn('px-4 py-3', className)}>
                      {cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
        </TableBody>
      </Table>
      {data && data.totalPages > 1 && (
        <nav aria-label={t('common.pages')} className="flex items-center justify-between border-t px-4 py-3 text-sm text-muted-foreground">
          <span>{t('common.pageOf', { page: data.page + 1, total: data.totalPages })}</span>
          <span className="flex gap-2">
            <Button variant="outline" size="icon-sm" aria-label={t('common.previousPage')} disabled={data.page === 0} onClick={() => onPageChange(data.page - 1)}>
              <ChevronLeft />
            </Button>
            <Button variant="outline" size="icon-sm" aria-label={t('common.nextPage')} disabled={data.page + 1 >= data.totalPages} onClick={() => onPageChange(data.page + 1)}>
              <ChevronRight />
            </Button>
          </span>
        </nav>
      )}
    </div>
  )
}
