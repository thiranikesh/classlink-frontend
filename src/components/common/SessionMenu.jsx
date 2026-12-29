import { CalendarClock, CalendarX, EllipsisVertical } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

/** Offers to move or cancel one class date. Gives the chosen action: move or cancel. */
export default function SessionMenu({ label, onChoose }) {
  const { t } = useTranslation()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={label}>
          <EllipsisVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onChoose('move')}>
          <CalendarClock aria-hidden />
          {t('sessions.move')}
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={() => onChoose('cancel')}>
          <CalendarX aria-hidden />
          {t('sessions.cancel')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
