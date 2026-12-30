import { Form, Formik } from 'formik'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import ErrorState from '@/components/common/ErrorState'
import FormError from '@/components/common/FormError'
import FormField from '@/components/common/FormField'
import StatusBadge from '@/components/common/StatusBadge'
import SubmitButton from '@/components/common/SubmitButton'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useInstitute, useInstituteLimits, useInstituteStatus } from '@/hooks/useInstitutes'
import { errorMessage, showFormError } from '@/lib/errors'
import { formatDate, formatPhone } from '@/lib/format'
import { limitsSchema, reasonSchema } from '@/validation/instituteSchemas'

function Details({ institute }) {
  const { t } = useTranslation()
  const rows = [
    ['fields.address', institute.address],
    ['fields.contactPhone', formatPhone(institute.contactPhone)],
    ['platform.owner', institute.ownerName],
    ['fields.mobile', formatPhone(institute.ownerMobile)],
    ['fields.email', institute.ownerEmail],
    ['platform.applied', formatDate(institute.appliedAt)],
    ['fields.reason', institute.rejectionReason],
  ].filter(([, value]) => value)
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground">{t(label)}</dt>
          <dd className="font-medium break-words">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Rejecting and suspending need a reason, so they open a short form first. */
function Actions({ institute }) {
  const { t } = useTranslation()
  const { mutateAsync: change, isPending } = useInstituteStatus()
  const [asking, setAsking] = useState(null)

  const run = async (action, reason) => {
    await change({ id: institute.id, action, reason })
    toast.success(t(`platform.done.${action}`))
    setAsking(null)
  }
  const runNow = (action) => run(action).catch((error) => toast.error(errorMessage(error, t)))

  if (asking) {
    return (
      <Formik
        initialValues={{ reason: '' }}
        validationSchema={reasonSchema}
        onSubmit={(values, helpers) => run(asking, values.reason).catch((error) => showFormError(error, helpers, t))}
      >
        {({ isSubmitting, status }) => (
          <Form noValidate className="space-y-3">
            <FormError message={status} />
            <FormField name="reason" label={t('fields.reason')} hint={t(`platform.reasonHint.${asking}`)} as="textarea" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setAsking(null)}>
                {t('common.cancel')}
              </Button>
              <SubmitButton busy={isSubmitting} variant="destructive">
                {t(`platform.actions.${asking}`)}
              </SubmitButton>
            </div>
          </Form>
        )}
      </Formik>
    )
  }
  return (
    <div className="flex flex-wrap justify-end gap-2">
      {institute.status === 'PENDING' && (
        <>
          <Button variant="outline" onClick={() => setAsking('reject')}>
            {t('platform.actions.reject')}
          </Button>
          <SubmitButton type="button" busy={isPending} onClick={() => runNow('approve')}>
            {t('platform.actions.approve')}
          </SubmitButton>
        </>
      )}
      {institute.status === 'ACTIVE' && (
        <Button variant="outline" onClick={() => setAsking('suspend')}>
          {t('platform.actions.suspend')}
        </Button>
      )}
      {institute.status === 'SUSPENDED' && (
        <SubmitButton type="button" busy={isPending} onClick={() => runNow('reactivate')}>
          {t('platform.actions.reactivate')}
        </SubmitButton>
      )}
    </div>
  )
}

function Limits({ institute }) {
  const { t } = useTranslation()
  const { mutateAsync: save } = useInstituteLimits()
  const submit = async (values, helpers) => {
    try {
      await save({ id: institute.id, ...values })
      toast.success(t('common.saved'))
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <Formik enableReinitialize initialValues={{ smsLimit: institute.smsLimit, aiLimit: institute.aiLimit }} validationSchema={limitsSchema} onSubmit={submit}>
      {({ isSubmitting, status, dirty }) => (
        <Form noValidate className="space-y-3 border-t pt-4">
          <FormError message={status} />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField name="smsLimit" label={t('fields.smsLimit')} type="number" min={0} />
            <FormField name="aiLimit" label={t('fields.aiLimit')} type="number" min={0} />
          </div>
          <div className="flex justify-end">
            <SubmitButton busy={isSubmitting} disabled={isSubmitting || !dirty} variant="secondary">
              {t('platform.saveLimits')}
            </SubmitButton>
          </div>
        </Form>
      )}
    </Formik>
  )
}

export default function InstituteDialog({ id, onClose }) {
  const { t } = useTranslation()
  const { data: institute, error, refetch } = useInstitute(id)
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{institute?.name ?? t('nav.institutes')}</DialogTitle>
          <DialogDescription className="flex items-center gap-2">
            {institute ? (
              <>
                {institute.code} <StatusBadge status={institute.status} />
              </>
            ) : (
              t('common.loading')
            )}
          </DialogDescription>
        </DialogHeader>
        {error && !institute && <ErrorState error={error} onRetry={refetch} />}
        {!institute && !error && <Skeleton className="h-48" />}
        {institute && (
          <div className="space-y-5">
            <Details institute={institute} />
            <Actions key={institute.status} institute={institute} />
            {institute.status !== 'REJECTED' && <Limits institute={institute} />}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
