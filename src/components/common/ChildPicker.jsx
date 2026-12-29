import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

/** Lets a parent choose a child. Not shown when there is no choice to make. */
export default function ChildPicker({ childList, value, onChange }) {
  const { t } = useTranslation()
  if (!(childList?.length > 1)) return null
  return (
    <div role="group" aria-label={t('timetable.child')} className="mb-4 flex flex-wrap gap-2">
      {childList.map((child) => (
        <Button key={child.id} size="sm" variant={child.id === value ? 'default' : 'outline'} aria-pressed={child.id === value} onClick={() => onChange(child.id)}>
          {child.fullName}
        </Button>
      ))}
    </div>
  )
}
