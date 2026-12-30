import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import { useSaveHall } from '@/hooks/useClasses'
import { showFormError } from '@/lib/errors'
import { hallSchema } from '@/validation/classSchemas'

export default function HallDialog({ hall, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: save } = useSaveHall()
  const isNew = !hall.id

  const submit = async (values, helpers) => {
    helpers.setStatus(null)
    try {
      await save({ ...values, capacity: Number(values.capacity), id: hall.id, version: hall.version })
      toast.success(t(isNew ? 'halls.added' : 'common.saved'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t(isNew ? 'halls.add' : 'halls.edit')}
      description={t('halls.dialogText')}
      initialValues={{ name: hall.name ?? '', capacity: hall.capacity ?? '' }}
      schema={hallSchema}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t(isNew ? 'halls.add' : 'common.save')}
    >
      <FormField name="name" label={t('halls.name')} />
      <FormField name="capacity" label={t('halls.seats')} type="number" min={1} inputMode="numeric" />
    </FormDialog>
  )
}
