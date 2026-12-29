import { Form, Formik } from 'formik'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import FormError from './FormError'
import SubmitButton from './SubmitButton'

/** A form in a dialog. The children and the submit label may be functions of the Formik state. */
export default function FormDialog({ title, description, initialValues, schema, onSubmit, onClose, submitLabel, closeLabel, destructive, children }) {
  const { t } = useTranslation()
  const read = (part, form) => (typeof part === 'function' ? part(form) : part)
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto" onInteractOutside={(event) => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Formik initialValues={initialValues} validationSchema={schema} onSubmit={onSubmit}>
          {(form) => (
            <Form noValidate className="min-w-0 space-y-4">
              {read(children, form)}
              <FormError message={form.status} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                  {closeLabel ?? t('common.cancel')}
                </Button>
                <SubmitButton busy={form.isSubmitting} variant={destructive ? 'destructive' : undefined}>
                  {read(submitLabel, form)}
                </SubmitButton>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  )
}
