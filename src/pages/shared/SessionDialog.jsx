import { MessageSquareText } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import Notice from '@/components/common/Notice'
import { useAllHalls } from '@/hooks/useClasses'
import { useChangeSession, usePreviewChange } from '@/hooks/useTimetable'
import { showFormError } from '@/lib/errors'
import { formatLocal } from '@/lib/format'
import { lastSessionDay } from '@/lib/timetable'
import { cancelSessionSchema, moveSessionSchema } from '@/validation/classSchemas'
import { today } from '@/validation/studentSchemas'

function SmsPreview({ notice }) {
  const { t } = useTranslation()
  return (
    <div role="status" className="rounded-lg border bg-accent px-3.5 py-3 text-sm">
      <p className="flex items-center gap-2 font-medium">
        <MessageSquareText className="size-4 text-primary" aria-hidden />
        {notice.messages ? t('sessions.smsCount', { messages: notice.messages, parts: notice.parts }) : t('sessions.noSms')}
      </p>
      {notice.text && <p className="mt-2 whitespace-pre-wrap text-muted-foreground">{notice.text}</p>}
    </div>
  )
}

function MoveFields({ session, hallId }) {
  const { t } = useTranslation()
  const { data: halls } = useAllHalls()
  const hall = halls?.items.find(({ id }) => String(id) === hallId)
  // The current hall is known before the list has loaded.
  const choices = halls?.items ?? [{ id: session.hallId, name: session.hallName }]
  return (
    <>
      <FormField name="date" label={t('classes.date')} type="date" min={today()} max={lastSessionDay(today())} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="startTime" label={t('classes.startsAt')} type="time" />
        <FormField name="endTime" label={t('classes.endsAt')} type="time" />
      </div>
      <FormField
        name="hallId"
        label={t('fields.hall')}
        as="select"
        options={choices.map(({ id, name, capacity }) => ({ value: String(id), label: capacity ? t('classes.hallOption', { name, seats: capacity }) : name }))}
      />
      {hall && hall.capacity < session.capacity && (
        <Notice>{t('classes.hallTooSmall', { hall: hall.name, seats: hall.capacity, capacity: session.capacity })}</Notice>
      )}
    </>
  )
}

/** Cancels or moves one class date. The first step shows the SMS, and the second one sends it (CLS-9). */
export default function SessionDialog({ session, action, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: preview } = usePreviewChange()
  const { mutateAsync: change } = useChangeSession()
  /** The values the user has seen the SMS for. Changing them needs a new preview. */
  const [checked, setChecked] = useState(null)
  const isMove = action === 'move'
  const isChecked = (values) => checked?.values === JSON.stringify(values)
  const submitLabel = ({ values }) => {
    if (!isChecked(values)) return t('common.continue')
    return t(checked.notice.messages ? `sessions.confirm.${action}` : `sessions.${action}`)
  }

  const submit = async (values, helpers) => {
    helpers.setStatus(null)
    const request = { ...values, ...(isMove && { hallId: Number(values.hallId) }), id: session.id, version: session.version, action }
    try {
      if (!isChecked(values)) {
        setChecked({ values: JSON.stringify(values), notice: await preview(request) })
        return
      }
      await change(request)
      toast.success(t(isMove ? 'sessions.moved' : 'sessions.cancelled'))
      onClose()
    } catch (error) {
      setChecked(null)
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t(isMove ? 'sessions.move' : 'sessions.cancel')}
      description={`${session.className} · ${formatLocal(session.startsAt)}`}
      initialValues={{
        ...(isMove && {
          date: session.startsAt.slice(0, 10),
          startTime: session.startsAt.slice(11, 16),
          endTime: session.endsAt.slice(11, 16),
          hallId: String(session.hallId),
        }),
        reason: '',
      }}
      schema={isMove ? moveSessionSchema : cancelSessionSchema}
      onSubmit={submit}
      onClose={onClose}
      destructive={!isMove}
      closeLabel={t('common.back')}
      submitLabel={submitLabel}
    >
      {({ values }) => (
        <>
          {isMove && <MoveFields session={session} hallId={values.hallId} />}
          <FormField name="reason" label={t('fields.reason')} hint={t('sessions.reasonHint')} maxLength={100} />
          {!isMove && <Notice>{t('sessions.cancelWarning')}</Notice>}
          {isChecked(values) && <SmsPreview notice={checked.notice} />}
        </>
      )}
    </FormDialog>
  )
}
