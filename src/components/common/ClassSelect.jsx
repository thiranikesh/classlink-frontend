import { useTranslation } from 'react-i18next'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

/** Chooses one of the user's classes. Closed classes say so. */
export default function ClassSelect({ classes, value, onChange }) {
  const { t } = useTranslation()
  return (
    <Select value={String(value)} onValueChange={(next) => next && onChange(Number(next))}>
      <SelectTrigger aria-label={t('fields.class')} className="w-full bg-card sm:w-80">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {classes.map(({ id, name, status = 'ACTIVE' }) => (
          <SelectItem key={id} value={String(id)}>
            {status === 'ACTIVE' ? name : `${name} (${t(`status.${status}`)})`}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
