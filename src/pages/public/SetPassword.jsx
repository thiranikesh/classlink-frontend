import { Form, Formik } from 'formik'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { requestPasswordCode, setPassword } from '@/api/authApi'
import FormError from '@/components/common/FormError'
import FormField from '@/components/common/FormField'
import SubmitButton from '@/components/common/SubmitButton'
import AuthCard from '@/components/layout/AuthCard'
import { Button } from '@/components/ui/button'
import { useInstituteProfile } from '@/hooks/useInstituteProfile'
import { ADDRESS_INSTITUTE } from '@/lib/address'
import { showFormError } from '@/lib/errors'
import { loginPath } from '@/routes/navigation'
import { passwordCodeSchema, setPasswordSchema } from '@/validation/accountSchemas'

/** Sets a first password, or replaces a forgotten one, with a code sent by SMS. */
export default function SetPassword() {
  const { t } = useTranslation()
  const { code: instituteCode = ADDRESS_INSTITUTE } = useParams()
  const navigate = useNavigate()
  const { data: institute } = useInstituteProfile(instituteCode)
  const [username, setUsername] = useState(null)

  const requestCode = async (values, helpers) => {
    try {
      await requestPasswordCode({ instituteCode, username: values.username })
      setUsername(values.username)
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  const save = async ({ code, newPassword }, helpers) => {
    try {
      await setPassword({ instituteCode, username, code, newPassword })
      toast.success(t('auth.passwordSaved'))
      navigate(loginPath(instituteCode))
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  const backToLogin = (
    <Link to={loginPath(instituteCode)} className="font-medium text-primary hover:underline">
      {t('auth.backToLogin')}
    </Link>
  )

  if (username === null) {
    return (
      <AuthCard institute={institute} title={t('auth.setPasswordTitle')} description={t('auth.setPasswordText')} footer={backToLogin}>
        <Formik key="request" initialValues={{ username: '' }} validationSchema={passwordCodeSchema} onSubmit={requestCode}>
          {({ isSubmitting, status }) => (
            <Form noValidate className="space-y-4">
              <FormError message={status} />
              <FormField name="username" label={t('fields.username')} hint={t('auth.usernameHint')} autoComplete="username" autoCapitalize="none" />
              <SubmitButton busy={isSubmitting} className="w-full">
                {t('auth.sendCode')}
              </SubmitButton>
            </Form>
          )}
        </Formik>
      </AuthCard>
    )
  }
  return (
    <AuthCard institute={institute} title={t('auth.enterCodeTitle')} description={t('auth.enterCodeText')} footer={backToLogin}>
      <Formik key="save" initialValues={{ code: '', newPassword: '', confirmPassword: '' }} validationSchema={setPasswordSchema} onSubmit={save}>
        {({ isSubmitting, status }) => (
          <Form noValidate className="space-y-4">
            <FormError message={status} />
            <FormField name="code" label={t('fields.code')} inputMode="numeric" autoComplete="one-time-code" maxLength={6} />
            <FormField name="newPassword" label={t('fields.newPassword')} hint={t('auth.passwordHint')} type="password" autoComplete="new-password" />
            <FormField name="confirmPassword" label={t('fields.confirmPassword')} type="password" autoComplete="new-password" />
            <SubmitButton busy={isSubmitting} className="w-full">
              {t('auth.savePassword')}
            </SubmitButton>
            <Button type="button" variant="ghost" className="w-full" onClick={() => setUsername(null)}>
              {t('auth.newCode')}
            </Button>
          </Form>
        )}
      </Formik>
    </AuthCard>
  )
}
