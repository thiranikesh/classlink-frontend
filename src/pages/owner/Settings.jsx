import { FieldArray, Form, Formik } from 'formik'
import { Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import ErrorState from '@/components/common/ErrorState'
import FormError from '@/components/common/FormError'
import FormField from '@/components/common/FormField'
import ImagePicker from '@/components/common/ImagePicker'
import PageHeader from '@/components/common/PageHeader'
import SubmitButton from '@/components/common/SubmitButton'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useChangeLogo, useLogo, useSettings, useUpdateSettings } from '@/hooks/useSettings'
import { errorMessage, showFormError } from '@/lib/errors'
import { formatPhone } from '@/lib/format'
import { settingsSchema } from '@/validation/instituteSchemas'

function Section({ title, text, children }) {
  return (
    <section className="grid gap-6 rounded-2xl border bg-card p-6 shadow-sm lg:grid-cols-[15rem_1fr]">
      <div>
        <h2 className="font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      </div>
      <div className="grid content-start gap-5 sm:grid-cols-2">{children}</div>
    </section>
  )
}

/** The logo is not part of the form, so changing it must not reset what the owner is typing. */
function toFormValues(settings) {
  const values = { ...settings, contactPhone: formatPhone(settings.contactPhone) }
  delete values.hasLogo
  return values
}

export default function Settings() {
  const { t } = useTranslation()
  const { data, error, refetch } = useSettings()
  const { mutateAsync: update } = useUpdateSettings()
  const logo = useLogo(Boolean(data?.hasLogo))
  const changeLogo = useChangeLogo()

  const saveLogo = (file) =>
    changeLogo.mutate(file, {
      onSuccess: () => toast.success(t('common.saved')),
      onError: (failure) => toast.error(errorMessage(failure, t)),
    })

  const submit = async (values, helpers) => {
    try {
      await update(values)
      toast.success(t('common.saved'))
    } catch (failure) {
      showFormError(failure, helpers, t)
    }
  }
  if (error && !data) return <ErrorState error={error} onRetry={refetch} />
  return (
    <>
      <PageHeader title={t('nav.settings')} description={t('settings.text')} />
      {!data ? (
        <div role="status" aria-label={t('common.loading')} className="space-y-5">
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      ) : (
        <Formik enableReinitialize initialValues={toFormValues(data)} validationSchema={settingsSchema} onSubmit={submit}>
          {({ isSubmitting, status, values, dirty }) => (
            <Form noValidate className="space-y-5">
              <Section title={t('settings.profile')} text={t('settings.profileText')}>
                <div className="sm:col-span-2">
                  <ImagePicker
                    label={t('fields.logo')}
                    hint={t('settings.logoHint')}
                    src={data.hasLogo ? logo.data : undefined}
                    busy={changeLogo.isPending || logo.isLoading}
                    onPick={saveLogo}
                    onRemove={() => saveLogo(null)}
                  />
                </div>
                <FormField name="name" label={t('fields.instituteName')} />
                <FormField name="contactPhone" label={t('fields.contactPhone')} type="tel" />
                <FormField name="address" label={t('fields.address')} className="sm:col-span-2" />
                <FormField name="receiptFooter" label={t('fields.receiptFooter')} as="textarea" className="sm:col-span-2" />
              </Section>
              <Section title={t('settings.fees')} text={t('settings.feesText')}>
                <FormField
                  name="joinFeeRule"
                  label={t('fields.joinFeeRule')}
                  as="select"
                  className="sm:col-span-2"
                  options={['FULL_MONTH', 'PRO_RATA', 'FREE_JOIN_MONTH'].map((value) => ({ value, label: t(`settings.joinFeeRules.${value}`) }))}
                />
                <FormField name="dueDay" label={t('fields.dueDay')} hint={t('settings.dueDayHint')} type="number" min={1} max={28} />
                <FormField name="paymentSmsEnabled" label={t('fields.paymentSmsEnabled')} hint={t('settings.paymentSmsHint')} as="switch" className="sm:col-span-2" />
                <FormField name="latePaymentSmsEnabled" label={t('fields.latePaymentSmsEnabled')} hint={t('settings.latePaymentSmsHint')} as="switch" className="sm:col-span-2" />
              </Section>
              <Section title={t('settings.attendance')} text={t('settings.attendanceText')}>
                <FormField name="lateAfterMin" label={t('fields.lateAfterMin')} type="number" min={0} />
                <FormField name="absentAfterMin" label={t('fields.absentAfterMin')} type="number" min={5} />
                <FormField name="attendanceAlertRate" label={t('fields.attendanceAlertRate')} type="number" min={0} max={100} />
                <FormField name="arrivalSmsEnabled" label={t('fields.arrivalSmsEnabled')} hint={t('settings.arrivalSmsHint')} as="switch" className="sm:col-span-2" />
                <FormField name="departureSmsEnabled" label={t('fields.departureSmsEnabled')} hint={t('settings.paymentSmsHint')} as="switch" className="sm:col-span-2" />
                <FormField name="absenceSmsEnabled" label={t('fields.absenceSmsEnabled')} hint={t('settings.absenceSmsHint')} as="switch" className="sm:col-span-2" />
              </Section>
              <Section title={t('settings.locks')} text={t('settings.locksText')}>
                <FormField name="feeLockEnabled" label={t('fields.feeLockEnabled')} hint={t('settings.feeLockHint')} as="switch" className="sm:col-span-2" />
                <FormField name="feeLockDays" label={t('fields.feeLockDays')} type="number" min={0} max={90} />
                <FormField name="absenceLockEnabled" label={t('fields.absenceLockEnabled')} hint={t('settings.absenceLockHint')} as="switch" className="sm:col-span-2" />
                <FormField name="absenceLockCount" label={t('fields.absenceLockCount')} type="number" min={1} max={20} />
              </Section>
              <Section title={t('settings.results')} text={t('settings.resultsText')}>
                <FormField name="showRank" label={t('fields.showRank')} hint={t('settings.showRankHint')} as="switch" className="sm:col-span-2" />
                <FieldArray name="grades">
                  {({ push, remove }) => (
                    <fieldset className="space-y-3 sm:col-span-2">
                      <legend className="mb-2 text-sm font-medium">{t('fields.grades')}</legend>
                      {values.grades.map((_, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <FormField name={`grades.${index}.grade`} label={t('settings.gradeName')} hideLabel={index > 0} className="w-24" />
                          <FormField name={`grades.${index}.minPercentage`} label={t('settings.gradeFrom')} hideLabel={index > 0} type="number" min={0} max={100} className="w-36" />
                          <Button type="button" variant="ghost" size="icon" className={index === 0 ? 'mt-5' : ''} disabled={values.grades.length === 1} onClick={() => remove(index)} aria-label={t('settings.removeGrade', { grade: values.grades[index].grade })}>
                            <Trash2 />
                          </Button>
                        </div>
                      ))}
                      <Button type="button" variant="outline" size="sm" disabled={values.grades.length >= 10} onClick={() => push({ grade: '', minPercentage: '' })}>
                        <Plus aria-hidden />
                        {t('settings.addGrade')}
                      </Button>
                    </fieldset>
                  )}
                </FieldArray>
              </Section>
              <Section title={t('settings.ai')} text={t('settings.aiText')}>
                <FormField name="studentAiEnabled" label={t('fields.studentAiEnabled')} hint={t('settings.studentAiHint')} as="switch" className="sm:col-span-2" />
                <FormField name="studentAiDailyLimit" label={t('fields.studentAiDailyLimit')} type="number" min={0} max={100} />
              </Section>
              <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center justify-end gap-3 bg-background/90 px-1 py-4 backdrop-blur">
                <FormError message={status} />
                <SubmitButton busy={isSubmitting} disabled={isSubmitting || !dirty}>
                  {t('common.save')}
                </SubmitButton>
              </div>
            </Form>
          )}
        </Formik>
      )}
    </>
  )
}
