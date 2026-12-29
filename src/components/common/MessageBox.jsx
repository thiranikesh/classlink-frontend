import { Form, Formik } from 'formik'
import { SendHorizontal } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import FormError from '@/components/common/FormError'
import FormField from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { showFormError } from '@/lib/errors'
import { MAX_MESSAGE, messageSchema } from '@/validation/messageSchemas'

/** With a keyboard, Enter sends and Shift+Enter starts a new line. On a phone, Enter always starts a new line. */
const sendsOnEnter = (event) => event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && !window.matchMedia?.('(pointer: coarse)').matches

/** The text stays in the box when it could not be sent. */
export default function MessageBox({ onSend }) {
  const { t } = useTranslation()
  const submit = async ({ text }, helpers) => {
    helpers.setStatus(null)
    try {
      await onSend(text.trim())
      helpers.resetForm()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <Formik initialValues={{ text: '' }} validationSchema={messageSchema} validateOnBlur={false} onSubmit={submit}>
      {({ isSubmitting, status, submitForm }) => (
        <Form noValidate className="space-y-2 border-t p-3">
          <FormError message={status} />
          <div className="flex items-end gap-2">
            <FormField
              name="text"
              label={t('messages.write')}
              hideLabel
              placeholder={t('messages.write')}
              as="textarea"
              maxLength={MAX_MESSAGE}
              className="min-w-0 flex-1"
              onKeyDown={(event) => {
                if (!sendsOnEnter(event)) return
                event.preventDefault()
                if (!isSubmitting) submitForm()
              }}
            />
            <Button type="submit" size="icon" disabled={isSubmitting} aria-label={t('messages.send')} title={t('messages.send')}>
              <SendHorizontal />
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  )
}
