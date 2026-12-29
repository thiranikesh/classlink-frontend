import { ArrowLeft, Ban, Printer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import ErrorState from '@/components/common/ErrorState'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import Notice from '@/components/common/Notice'
import PageHeader from '@/components/common/PageHeader'
import Receipt from '@/components/common/Receipt'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import { useReceipt, useVoidPayment } from '@/hooks/useFees'
import { useLogo } from '@/hooks/useSettings'
import { showFormError } from '@/lib/errors'
import { formatMoney, formatReceiptNo } from '@/lib/format'
import { HOME } from '@/routes/navigation'
import { voidSchema } from '@/validation/feeSchemas'

/** A payment is never deleted. Its receipt is marked VOID and keeps its number (FEE-11). */
function VoidDialog({ payment, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: cancel } = useVoidPayment()
  const submit = async ({ reason }, helpers) => {
    helpers.setStatus(null)
    try {
      await cancel({ id: payment.id, reason })
      toast.success(t('fees.voided'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t('fees.void')}
      description={`${formatReceiptNo(payment.receiptNo)} · ${payment.studentName} · ${formatMoney(payment.amount)}`}
      initialValues={{ reason: '' }}
      schema={voidSchema}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t('fees.void')}
      destructive
    >
      <Notice>{t('fees.voidWarning')}</Notice>
      <FormField name="reason" label={t('fields.reason')} maxLength={300} />
    </FormDialog>
  )
}

export default function ReceiptPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const { user } = useAuth()
  const isStaff = ['OWNER', 'OFFICE'].includes(user.role)
  const { data, error, refetch } = useReceipt(id, !isStaff)
  const logo = useLogo(Boolean(data?.hasLogo))
  const [voiding, setVoiding] = useState(false)

  // Browsers suggest the title of the page as the name of the file.
  const fileName = data && `${t('fees.receipt')} ${formatReceiptNo(data.payment.receiptNo)}`
  useEffect(() => {
    if (!fileName) return undefined
    const before = document.title
    document.title = fileName
    return () => {
      document.title = before
    }
  }, [fileName])

  return (
    <>
      <div className="print:hidden">
        <Link to={`${HOME[user.role]}/fees`} className="mb-4 inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
          <ArrowLeft className="size-4" aria-hidden />
          {t('nav.fees')}
        </Link>
        <PageHeader title={fileName ?? t('fees.receipt')} description={t('fees.receiptText')}>
          {data && (
            <>
              {isStaff && !data.payment.voided && (
                <Button variant="outline" onClick={() => setVoiding(true)}>
                  <Ban aria-hidden />
                  {t('fees.void')}
                </Button>
              )}
              <Button onClick={() => window.print()} disabled={logo.isLoading}>
                <Printer aria-hidden />
                {t('print.button')}
              </Button>
            </>
          )}
        </PageHeader>
        {data?.voidReason && (
          <div className="mx-auto mb-4 max-w-2xl">
            <Notice>{t('fees.voidReason', { reason: data.voidReason })}</Notice>
          </div>
        )}
      </div>
      {error && !data && <ErrorState error={error} onRetry={refetch} />}
      {!error && !data && <Skeleton role="status" aria-label={t('common.loading')} className="mx-auto h-96 max-w-2xl rounded-2xl" />}
      {data && (
        <div className="mx-auto max-w-2xl rounded-2xl border bg-white p-5 shadow-sm sm:p-8 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
          <Receipt receipt={data} logo={logo.data} />
        </div>
      )}
      {voiding && <VoidDialog payment={data.payment} onClose={() => setVoiding(false)} />}
    </>
  )
}
