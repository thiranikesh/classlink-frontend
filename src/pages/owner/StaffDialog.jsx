import { Form, Formik } from 'formik'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormError from '@/components/common/FormError'
import FormField from '@/components/common/FormField'
import SubmitButton from '@/components/common/SubmitButton'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useSaveStaff } from '@/hooks/useStaff'
import { showFormError } from '@/lib/errors'
import { formatPhone } from '@/lib/format'
import { staffSchema } from '@/validation/accountSchemas'

export default function StaffDialog({ person, onClose }) {
  const { t, i18n } = useTranslation()
  const { mutateAsync: save } = useSaveStaff()
  const isNew = !person.id

  const submit = async ({ active, email, ...values }, helpers) => {
    try {
      await save(
        isNew
          ? { ...values, email, language: i18n.language.toUpperCase() }
          : { ...values, id: person.id, status: active ? 'ACTIVE' : 'INACTIVE' },
      )
      toast.success(t(isNew ? 'staff.added' : 'common.saved'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t(isNew ? 'staff.add' : 'staff.edit')}</DialogTitle>
          <DialogDescription>{t(isNew ? 'staff.addText' : 'staff.editText')}</DialogDescription>
        </DialogHeader>
        <Formik
          initialValues={{
            fullName: person.fullName ?? '',
            email: person.email ?? '',
            mobile: formatPhone(person.mobile),
            role: person.role ?? 'TEACHER',
            active: person.status !== 'INACTIVE',
          }}
          validationSchema={staffSchema}
          onSubmit={submit}
        >
          {({ isSubmitting, status }) => (
            <Form noValidate className="space-y-4">
              <FormError message={status} />
              <FormField name="fullName" label={t('fields.fullName')} />
              <FormField name="email" label={t('fields.email')} type="email" disabled={!isNew} hint={t('staff.emailHint')} />
              <FormField name="mobile" label={t('fields.mobile')} type="tel" placeholder="077 123 4567" />
              <FormField name="role" label={t('fields.role')} as="select" options={['TEACHER', 'OFFICE'].map((value) => ({ value, label: t(`roles.${value}`) }))} />
              {!isNew && <FormField name="active" label={t('staff.active')} hint={t('staff.activeHint')} as="switch" />}
              <DialogFooter>
                <SubmitButton busy={isSubmitting}>{t(isNew ? 'staff.add' : 'common.save')}</SubmitButton>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  )
}
