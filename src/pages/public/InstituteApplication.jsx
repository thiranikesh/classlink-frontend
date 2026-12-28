import { Form, Formik } from 'formik'
import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { applyForInstitute, requestApplicationCode } from '@/api/instituteApi'
import EmptyState from '@/components/common/EmptyState'
import FormError from '@/components/common/FormError'
import FormField from '@/components/common/FormField'
import SubmitButton from '@/components/common/SubmitButton'
import AuthCard from '@/components/layout/AuthCard'
import { Button } from '@/components/ui/button'
import { showFormError } from '@/lib/errors'
import { applicationSchema, verificationSchema } from '@/validation/instituteSchemas'

const EMPTY = { name: '', code: '', address: '', contactPhone: '', ownerName: '', ownerMobile: '', ownerEmail: '' }

/** Details first, then a code sent to the owner's mobile, then confirmation. */
export default function InstituteApplication() {
  const { t, i18n } = useTranslation()
  const [details, setDetails] = useState(EMPTY)
  const [step, setStep] = useState('details')

  const sendCode = async (values, helpers) => {
    try {
      await requestApplicationCode(values.ownerMobile)
      setDetails(values)
      setStep('verify')
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  const apply = async ({ verificationCode }, helpers) => {
    try {
      await applyForInstitute({ ...details, language: i18n.language.toUpperCase(), verificationCode })
      setStep('done')
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }

  if (step === 'done') {
    return (
      <div className="mx-auto my-auto w-full max-w-lg px-5 pb-20">
        <section className="rounded-2xl border bg-card shadow-sm">
          <EmptyState icon={CircleCheck} title={t('apply.doneTitle')} description={t('apply.doneText')}>
            <Button asChild variant="outline">
              <Link to="/">{t('common.home')}</Link>
            </Button>
          </EmptyState>
        </section>
      </div>
    )
  }
  if (step === 'verify') {
    return (
      <AuthCard title={t('apply.verifyTitle')} description={t('apply.verifyText', { mobile: details.ownerMobile })}>
        <Formik key="verify" initialValues={{ verificationCode: '' }} validationSchema={verificationSchema} onSubmit={apply}>
          {({ isSubmitting, status }) => (
            <Form noValidate className="space-y-4">
              <FormError message={status} />
              <FormField name="verificationCode" label={t('fields.code')} inputMode="numeric" autoComplete="one-time-code" maxLength={6} />
              <SubmitButton busy={isSubmitting} className="w-full">
                {t('apply.send')}
              </SubmitButton>
              <Button type="button" variant="ghost" className="w-full" onClick={() => setStep('details')}>
                {t('apply.changeDetails')}
              </Button>
            </Form>
          )}
        </Formik>
      </AuthCard>
    )
  }
  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-4 pb-16">
      <h1 className="text-2xl font-semibold tracking-tight">{t('apply.title')}</h1>
      <p className="mt-1.5 mb-7 max-w-xl text-muted-foreground">{t('apply.text')}</p>
      <Formik key="details" initialValues={details} validationSchema={applicationSchema} onSubmit={sendCode}>
        {({ isSubmitting, status }) => (
          <Form noValidate className="space-y-6">
            <fieldset className="grid gap-5 rounded-2xl border bg-card p-6 shadow-sm sm:grid-cols-2">
              <legend className="sr-only">{t('apply.institute')}</legend>
              <h2 className="font-semibold sm:col-span-2">{t('apply.institute')}</h2>
              <FormField name="name" label={t('fields.instituteName')} autoComplete="organization" />
              <FormField name="code" label={t('fields.instituteCode')} hint={t('apply.codeHint')} autoCapitalize="none" />
              <FormField name="address" label={t('fields.address')} autoComplete="street-address" className="sm:col-span-2" />
              <FormField name="contactPhone" label={t('fields.contactPhone')} type="tel" placeholder="011 234 5678" />
            </fieldset>
            <fieldset className="grid gap-5 rounded-2xl border bg-card p-6 shadow-sm sm:grid-cols-2">
              <legend className="sr-only">{t('apply.owner')}</legend>
              <h2 className="font-semibold sm:col-span-2">{t('apply.owner')}</h2>
              <FormField name="ownerName" label={t('fields.fullName')} autoComplete="name" />
              <FormField name="ownerMobile" label={t('fields.mobile')} hint={t('apply.mobileHint')} type="tel" autoComplete="tel" placeholder="077 123 4567" />
              <FormField name="ownerEmail" label={t('fields.email')} hint={t('apply.emailHint')} type="email" autoComplete="email" className="sm:col-span-2" />
            </fieldset>
            <FormError message={status} />
            <SubmitButton busy={isSubmitting} size="lg">
              {t('apply.sendCode')}
            </SubmitButton>
          </Form>
        )}
      </Formik>
    </div>
  )
}
