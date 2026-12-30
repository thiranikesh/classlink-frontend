import { useTranslation } from 'react-i18next'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import { useLetIn } from '@/hooks/useAttendance'
import { showFormError } from '@/lib/errors'
import { reasonSchema } from '@/validation/instituteSchemas'

/** Lets a locked student in for today (ATT-18). */
export default function LetInDialog({ tap, onDone, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: letIn } = useLetIn()
  const submit = async ({ reason }, helpers) => {
    helpers.setStatus(null)
    try {
      await letIn({ studentId: tap.studentId, reason })
      onDone()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t('door.letIn')}
      description={`${tap.studentName} · ${tap.studentNo}`}
      initialValues={{ reason: '' }}
      schema={reasonSchema}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t('door.letIn')}
    >
      <p className="text-sm text-muted-foreground">{t('door.letInText')}</p>
      <FormField name="reason" label={t('fields.reason')} maxLength={300} />
    </FormDialog>
  )
}
