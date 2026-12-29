import { useFormikContext } from 'formik'
import { useTranslation } from 'react-i18next'
import ErrorState from '@/components/common/ErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import { useOpenClasses } from '@/hooks/useClasses'
import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'
import { classesOfGrade } from './grades'
import { slotText } from '@/lib/timetable'

/** Chooses classes while a student is registered, and shows what they cost together (STU-5). */
export default function ClassPicker() {
  const { t } = useTranslation()
  const { values, setFieldValue } = useFormikContext()
  const { data, error, isPending, refetch } = useOpenClasses(values.grade, Boolean(values.grade))
  const chosen = classesOfGrade(values)
  const isChosen = (item) => chosen.some(({ id }) => id === item.id)
  const toggle = (item) => setFieldValue('classes', isChosen(item) ? chosen.filter(({ id }) => id !== item.id) : [...chosen, item])

  let content
  if (!values.grade) content = <p className="text-sm text-muted-foreground">{t('students.chooseGrade')}</p>
  else if (error && !data) content = <ErrorState error={error} onRetry={refetch} />
  else if (isPending) content = <Skeleton className="h-20 rounded-xl" />
  else if (!data.items.length) content = <p className="text-sm text-muted-foreground">{t('students.noClasses')}</p>
  else {
    content = (
      <ul className="space-y-2">
        {data.items.map((item) => {
          const full = item.enrolled >= item.capacity
          return (
            <li key={item.id}>
              <label className={cn('flex items-start gap-3 rounded-xl border bg-card p-3 text-sm has-checked:border-primary has-checked:bg-accent', full && !isChosen(item) && 'opacity-60')}>
                <input type="checkbox" className="mt-0.5 size-4 accent-primary" checked={isChosen(item)} disabled={full && !isChosen(item)} onChange={() => toggle(item)} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{item.name}</span>
                  <span className="block text-xs text-muted-foreground">{[item.teacherName, ...item.slots.map((slot) => `${slotText(slot, t)} (${slot.hallName})`)].join(' · ')}</span>
                </span>
                <span className="text-right tabular-nums">
                  {formatMoney(item.monthlyFee)}
                  {full && <span className="block text-xs font-medium text-warning">{t('classes.full')}</span>}
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    )
  }
  return (
    <fieldset className="space-y-3">
      <legend className="font-semibold">{t('students.classes')}</legend>
      <p className="text-sm text-muted-foreground">{t('students.classesText')}</p>
      {content}
      {chosen.length > 0 && (
        <p role="status" className="flex justify-between rounded-lg bg-accent px-3 py-2.5 text-sm font-semibold">
          {t('students.totalFee')}
          <span className="tabular-nums">{formatMoney(chosen.reduce((sum, item) => sum + item.monthlyFee, 0))}</span>
        </p>
      )}
    </fieldset>
  )
}
