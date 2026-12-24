import { Form, Formik } from 'formik'
import { ArrowRight, BellRing, CalendarDays, ChartLine, ReceiptText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useNavigate } from 'react-router'
import * as Yup from 'yup'
import FormField from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { HOME, loginPath } from '@/routes/navigation'
import { requiredText } from '@/validation/common'

const FEATURES = [
  { key: 'timetable', icon: CalendarDays },
  { key: 'fees', icon: ReceiptText },
  { key: 'sms', icon: BellRing },
  { key: 'progress', icon: ChartLine },
]

export default function Home() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  if (user) return <Navigate to={HOME[user.role]} replace />

  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-5 py-10 lg:grid-cols-[1.25fr_1fr]">
      <div>
        <h1 className="max-w-xl text-4xl leading-[1.12] font-semibold tracking-tight text-balance sm:text-5xl">{t('home.title')}</h1>
        <p className="mt-5 max-w-lg text-lg text-muted-foreground">{t('home.description')}</p>
        <ul className="mt-9 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {FEATURES.map(({ key, icon: Icon }) => (
            <li key={key} className="flex gap-3">
              <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
              <span>
                <span className="block font-medium">{t(`home.features.${key}.title`)}</span>
                <span className="text-sm text-muted-foreground">{t(`home.features.${key}.text`)}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="space-y-4">
        <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
          <h2 className="text-lg font-semibold">{t('home.loginTitle')}</h2>
          <p className="mt-1 mb-5 text-sm text-muted-foreground">{t('home.loginText')}</p>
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
        </section>
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-sidebar p-6 text-sidebar-foreground">
          <div>
            <h2 className="font-semibold text-white">{t('home.applyTitle')}</h2>
            <p className="mt-0.5 text-sm">{t('home.applyText')}</p>
          </div>
          <Button asChild className="bg-highlight text-sidebar hover:bg-highlight/90">
            <Link to="/apply">{t('home.apply')}</Link>
          </Button>
        </section>
      </div>
    </div>
  )
}
