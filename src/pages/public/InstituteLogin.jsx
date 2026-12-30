import { Form, Formik } from 'formik'
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Navigate, useNavigate } from 'react-router'
import * as Yup from 'yup'
import FormField from '@/components/common/FormField'
import AuthCard from '@/components/layout/AuthCard'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { HOME, loginPath } from '@/routes/navigation'
import { requiredText } from '@/validation/common'

/** Login on the main address. It asks for the institute, then moves to that institute's own login page. */
export default function InstituteLogin() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  if (user) return <Navigate to={HOME[user.role]} replace />

  return (
    <AuthCard title={t('home.loginTitle')} description={t('home.loginText')}>
      <Formik
        initialValues={{ code: '' }}
        validationSchema={Yup.object({ code: requiredText(20) })}
        onSubmit={({ code }) => navigate(loginPath(code.trim().toLowerCase()))}
      >
        <Form noValidate className="space-y-4">
          <FormField name="code" label={t('fields.instituteCode')} autoCapitalize="none" autoComplete="organization" />
          <Button type="submit" className="w-full">
            {t('common.continue')}
            <ArrowRight aria-hidden />
          </Button>
        </Form>
      </Formik>
    </AuthCard>
  )
}
