import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import Notice from '@/components/common/Notice'
import { useChangeClosing, useDeleteTest, useOpenTest, useTakeBackTest } from '@/hooks/useOnlineTests'
import { showFormError } from '@/lib/errors'
import { formatDateTime, fromLocalInput, toLocalInput } from '@/lib/format'
import { closingSchema } from '@/validation/testSchemas'

/** Runs the change, tells the user and closes the dialog. */
function useSubmit(change, message, onDone) {
  const { t } = useTranslation()
  return async (values, helpers) => {
    helpers.setStatus(null)
    try {
      await change(values)
      toast.success(t(message))
      onDone()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
}

export function OpenTestDialog({ test, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: open } = useOpenTest()
  const submit = useSubmit(() => open(test), 'tests.opened', onClose)
  return (
    <FormDialog title={t('tests.openToClass')} description={`${test.title} · ${test.className}`} initialValues={{}} onSubmit={submit} onClose={onClose} submitLabel={t('tests.openToClass')}>
      <p className="text-sm">{t('tests.openText', { opens: formatDateTime(test.opensAt), closes: formatDateTime(test.closesAt), minutes: test.minutes })}</p>
      <Notice>{t('tests.openWarning')}</Notice>
    </FormDialog>
  )
}

export function TakeBackDialog({ test, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: takeBack } = useTakeBackTest()
  const submit = useSubmit(() => takeBack(test), 'tests.takenBack', onClose)
  return <FormDialog title={t('tests.takeBack')} description={t('tests.takeBackText')} initialValues={{}} onSubmit={submit} onClose={onClose} submitLabel={t('tests.takeBack')} />
}

export function ClosingDialog({ test, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: change } = useChangeClosing()
  const submit = useSubmit(({ closesAt }) => change({ id: test.id, version: test.version, closesAt: fromLocalInput(closesAt) }), 'common.saved', onClose)
  return (
    <FormDialog
      title={t('tests.changeClosing')}
      description={t('tests.closingText')}
      initialValues={{ closesAt: toLocalInput(test.closesAt) }}
      schema={closingSchema}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t('common.save')}
    >
      <FormField name="closesAt" label={t('tests.closes')} type="datetime-local" />
    </FormDialog>
  )
}

export function DeleteTestDialog({ test, to, onClose }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { mutateAsync: remove } = useDeleteTest()
  const submit = useSubmit(() => remove(test.id), 'tests.deleted', () => navigate(to, { replace: true }))
  return <FormDialog title={t('tests.delete')} description={t('tests.deleteText', { title: test.title })} initialValues={{}} onSubmit={submit} onClose={onClose} submitLabel={t('tests.delete')} destructive />
}
