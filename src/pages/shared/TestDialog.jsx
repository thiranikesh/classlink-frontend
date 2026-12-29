import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import { useSaveTest } from '@/hooks/useOnlineTests'
import { showFormError } from '@/lib/errors'
import { fromLocalInput, toLocalInput } from '@/lib/format'
import { testSchema } from '@/validation/testSchemas'

const HOUR = 3_600_000

/** The next full hour, some hours later. */
const hoursFromNow = (hours) => toLocalInput((Math.ceil(Date.now() / HOUR) + hours) * HOUR)

/** Title and times. The questions are kept as they are. Gives the saved test to onSaved, when there is one. */
export default function TestDialog({ classId, test, questions = [], onSaved, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: save } = useSaveTest()

  const submit = async (values, helpers) => {
    helpers.setStatus(null)
    try {
      const saved = await save({
        title: values.title,
        opensAt: fromLocalInput(values.opensAt),
        closesAt: fromLocalInput(values.closesAt),
        minutes: Number(values.minutes),
        id: test?.id,
        version: test?.version ?? 0,
        classId: test ? undefined : classId,
        questions,
      })
      toast.success(t(test ? 'common.saved' : 'tests.added'))
      onClose()
      onSaved?.(saved.test)
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t(test ? 'tests.edit' : 'tests.add')}
      description={t('tests.dialogText')}
      initialValues={{
        title: test?.title ?? '',
        opensAt: test ? toLocalInput(test.opensAt) : hoursFromNow(0),
        closesAt: test ? toLocalInput(test.closesAt) : hoursFromNow(24),
        minutes: test?.minutes ?? 30,
      }}
      schema={testSchema}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t(test ? 'common.save' : 'tests.add')}
    >
      <FormField name="title" label={t('exams.title')} maxLength={100} />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="opensAt" label={t('tests.opens')} type="datetime-local" />
        <FormField name="closesAt" label={t('tests.closes')} type="datetime-local" />
      </div>
      <FormField name="minutes" label={t('tests.minutes')} hint={t('tests.minutesHint')} type="number" min={1} max={300} inputMode="numeric" />
    </FormDialog>
  )
}
