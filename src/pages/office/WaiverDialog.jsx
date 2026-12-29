import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import Notice from '@/components/common/Notice'
import { useWaiveFee } from '@/hooks/useFees'
import { showFormError } from '@/lib/errors'
import { formatMoney, formatMonth } from '@/lib/format'
import { waiverSchema } from '@/validation/feeSchemas'

/** Lets a student off all or part of a fee. The reason goes into the change history (FEE-12). */
export default function WaiverDialog({ fee, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: waive } = useWaiveFee()
  const submit = async ({ amount, reason }, helpers) => {
    helpers.setStatus(null)
    try {
      await waive({ id: fee.id, amount: Number(amount), balance: fee.balance, reason })
      toast.success(t('fees.waived'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog
      title={t('fees.waive')}
      description={`${fee.studentName} · ${fee.className} · ${formatMonth(fee.month)}`}
      initialValues={{ amount: String(fee.balance), reason: '' }}
      schema={waiverSchema(fee.balance)}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={t('fees.waive')}
    >
      <Notice>{t('fees.waiveWarning')}</Notice>
      <FormField name="amount" label={t('fees.amountLabel')} hint={t('fees.toPayAmount', { amount: formatMoney(fee.balance) })} inputMode="decimal" autoComplete="off" />
      <FormField name="reason" label={t('fields.reason')} maxLength={300} />
    </FormDialog>
  )
}
