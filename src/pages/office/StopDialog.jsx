import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import { showFormError } from '@/lib/errors'
import { stopSchema } from '@/validation/classSchemas'
import { today } from '@/validation/studentSchemas'

/** Asks from which day something stops: a weekly time, or a student's place in the class. */
export default function StopDialog({ title, description, earliest, doneText, onStop, onClose }) {
  const { t } = useTranslation()
  const first = [today(), earliest].sort().at(-1)

  const submit = async ({ from }, helpers) => {
    helpers.setStatus(null)
    try {
      await onStop(from)
      toast.success(doneText)
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog title={title} description={description} initialValues={{ from: first }} schema={stopSchema} onSubmit={submit} onClose={onClose} submitLabel={title} destructive>
      <FormField name="from" label={t('classes.stopsFrom')} type="date" min={first} />
    </FormDialog>
  )
}
