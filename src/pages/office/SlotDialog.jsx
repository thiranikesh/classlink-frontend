import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import Notice from '@/components/common/Notice'
import { useAllHalls, useSaveSlot } from '@/hooks/useClasses'
import { showFormError } from '@/lib/errors'
import { slotSchema } from '@/validation/classSchemas'
import { today } from '@/validation/studentSchemas'
import { DAYS } from '@/lib/timetable'

/** Adds a weekly time, or changes one from a chosen date on. */
export default function SlotDialog({ tuitionClass, slot, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: save } = useSaveSlot()
  const { data: halls } = useAllHalls()
  const isNew = !slot.id
  const earliest = [today(), tuitionClass.startDate, slot.validFrom ?? ''].sort().at(-1)

  const submit = async (values, helpers) => {
    helpers.setStatus(null)
    try {
      await save({ ...values, dayOfWeek: Number(values.dayOfWeek), hallId: Number(values.hallId), classId: tuitionClass.id, slotId: slot.id })
      toast.success(t(isNew ? 'classes.timeAdded' : 'common.saved'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t(isNew ? 'classes.addTime' : 'classes.changeTime')}
      description={t(isNew ? 'classes.addTimeText' : 'classes.changeTimeText')}
      initialValues={{
        dayOfWeek: slot.dayOfWeek ? String(slot.dayOfWeek) : '',
        startTime: slot.startTime?.slice(0, 5) ?? '',
        endTime: slot.endTime?.slice(0, 5) ?? '',
        hallId: slot.hallId ? String(slot.hallId) : '',
        from: earliest,
      }}
      schema={slotSchema}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t(isNew ? 'classes.addTime' : 'common.save')}
    >
      {({ values }) => {
        const hall = halls?.items.find(({ id }) => String(id) === values.hallId)
        return (
          <>
            <FormField name="dayOfWeek" label={t('classes.day')} as="select" options={DAYS.map((day) => ({ value: day, label: t(`days.${day}`) }))} />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField name="startTime" label={t('classes.startsAt')} type="time" />
              <FormField name="endTime" label={t('classes.endsAt')} type="time" />
            </div>
            <FormField
              name="hallId"
              label={t('fields.hall')}
              as="select"
              options={(halls?.items ?? []).map(({ id, name, capacity }) => ({ value: String(id), label: t('classes.hallOption', { name, seats: capacity }) }))}
              hint={halls && !halls.items.length ? t('classes.noHalls') : undefined}
            />
            {hall && hall.capacity < tuitionClass.capacity && (
              <Notice>{t('classes.hallTooSmall', { hall: hall.name, seats: hall.capacity, capacity: tuitionClass.capacity })}</Notice>
            )}
            {tuitionClass.enrolled > 0 && <p className="text-sm text-muted-foreground">{t('classes.smsNote')}</p>}
            <FormField name="from" label={t('classes.appliesFrom')} type="date" min={earliest} />
          </>
        )
      }}
    </FormDialog>
  )
}
