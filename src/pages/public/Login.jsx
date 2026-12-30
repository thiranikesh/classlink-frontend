import { Form, Formik } from 'formik'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import FormError from '@/components/common/FormError'
import FormField from '@/components/common/FormField'
import SubmitButton from '@/components/common/SubmitButton'
import AuthCard from '@/components/layout/AuthCard'
import { useAuth } from '@/hooks/useAuth'
import { useInstituteProfile } from '@/hooks/useInstituteProfile'
import { ADDRESS_INSTITUTE } from '@/lib/address'
import { showFormError } from '@/lib/errors'
import { HOME, setPasswordPath } from '@/routes/navigation'
import { loginSchema } from '@/validation/accountSchemas'

/** Used by institutes, where the address has a code, and by platform admins, where it has none. */
export default function Login() {
  const { t } = useTranslation()
  const { code = ADDRESS_INSTITUTE } = useParams()
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const { data: institute } = useInstituteProfile(code)
  if (user) return <Navigate to={HOME[user.role]} replace />

  const submit = async (values, helpers) => {
    try {
      const loggedIn = await login({ ...values, instituteCode: code ?? undefined })
      navigate(HOME[loggedIn.role], { replace: true })
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <AuthCard
      institute={institute}
      title={t('auth.loginTitle')}
      description={code ? !institute && t('auth.loginText', { code }) : t('auth.platformLoginText')}
      footer={
        code && (
          <Link to={setPasswordPath(code)} className="font-medium text-primary hover:underline">
            {t('auth.setPasswordLink')}
          </Link>
        )
      }
    >
      <Formik initialValues={{ username: '', password: '' }} validationSchema={loginSchema} onSubmit={submit}>
        {({ isSubmitting, status }) => (
          <Form noValidate className="space-y-4">
            <FormError message={status} />
            <FormField name="username" label={t('fields.username')} hint={code && t('auth.usernameHint')} autoComplete="username" autoCapitalize="none" />
            <FormField name="password" label={t('fields.password')} type="password" autoComplete="current-password" />
            <SubmitButton busy={isSubmitting} className="w-full">
              {t('auth.login')}
            </SubmitButton>
          </Form>
        )}
      </Formik>
    </AuthCard>
  )
}
