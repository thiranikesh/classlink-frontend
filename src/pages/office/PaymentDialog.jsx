import { useFormikContext } from 'formik'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import ErrorState from '@/components/common/ErrorState'
import FormDialog from '@/components/common/FormDialog'
import FormField from '@/components/common/FormField'
import { Skeleton } from '@/components/ui/skeleton'
import { useRecordPayment, useUnpaidFees } from '@/hooks/useFees'
import { showFormError } from '@/lib/errors'
import { formatMoney, formatMonth } from '@/lib/format'
import { paymentSchema } from '@/validation/feeSchemas'
import StudentField from './StudentField'

const amountsOf = (fees, only) => Object.fromEntries(fees.map(({ id, balance }) => [`fee${id}`, !only || only === id ? String(balance) : '']))
const paidItems = (fees, amounts) =>
  fees.map(({ id }) => ({ feeRecordId: id, amount: Number(amounts[`fee${id}`]) })).filter(({ amount }) => amount > 0)
const totalOf = (items) => items.reduce((sum, { amount }) => sum + Math.round(amount * 100), 0) / 100

/** Lists what the student has to pay. Every fee starts with its full balance, except when one was chosen. */
function UnpaidFees({ query, feeId, onLoaded }) {
  const { t } = useTranslation()
  const { values, setFieldValue } = useFormikContext()
  const { data: fees, error, refetch } = query
  const studentId = values.student.id
  const filledFor = useRef(null)
  useEffect(() => {
    if (!fees || query.isFetching) return
    onLoaded({ studentId, fees })
    if (filledFor.current === studentId) return
    filledFor.current = studentId
    setFieldValue('amounts', amountsOf(fees, feeId), false)
  }, [fees, query.isFetching, studentId, feeId, onLoaded, setFieldValue])

  if (error && !fees) return <ErrorState error={error} onRetry={refetch} />
  if (!fees) return <Skeleton role="status" aria-label={t('common.loading')} className="h-28 rounded-lg" />
  if (!fees.length) return <p className="rounded-lg border bg-card px-3 py-4 text-center text-sm text-muted-foreground">{t('fees.nothingToPay')}</p>
  return (
    <>
      <fieldset className="min-w-0 space-y-3">
        <legend className="mb-2 text-sm font-medium">{t('fees.payingFor')}</legend>
        {fees.map((fee) => (
          <div key={fee.id} className="flex items-start justify-between gap-4 rounded-lg border bg-card px-3 py-2.5">
            <div className="min-w-0 text-sm">
              <p className="font-medium wrap-anywhere">{fee.className}</p>
              <p className="text-xs text-muted-foreground">{formatMonth(fee.month)}</p>
              <p className="text-xs text-muted-foreground tabular-nums">{t('fees.toPayAmount', { amount: formatMoney(fee.balance) })}</p>
            </div>
            <FormField
              name={`amounts.fee${fee.id}`}
              label={t('fees.amountFor', { name: fee.className, month: formatMonth(fee.month) })}
              hideLabel
              inputMode="decimal"
              autoComplete="off"
              className="w-32 shrink-0"
            />
          </div>
        ))}
        <p className="text-xs text-muted-foreground">{t('fees.leaveEmpty')}</p>
      </fieldset>
      <FormField name="method" label={t('fees.method')} as="select" options={['CASH', 'BANK_TRANSFER'].map((value) => ({ value, label: t(`fees.methods.${value}`) }))} />
      {values.method === 'BANK_TRANSFER' && <FormField name="reference" label={t('fees.reference')} maxLength={100} autoComplete="off" />}
    </>
  )
}

/** Shown only once a student is chosen, so that it can load their fees. */
function StudentFees(props) {
  const { values } = useFormikContext()
  const query = useUnpaidFees(values.student.id)
  return <UnpaidFees query={query} {...props} />
}

/** Records money the office has received (FEE-7). Give a fee to start with its student and amount. */
export default function PaymentDialog({ fee, onClose, onPaid }) {
  const { t } = useTranslation()
  const { mutateAsync: record } = useRecordPayment()
  const [loaded, setLoaded] = useState({ studentId: null, fees: [] })
  // The same key goes with every attempt, so that a double click or a lost answer does not pay twice.
  const [key] = useState(() => crypto.randomUUID())

  const submit = async ({ student, amounts, method, reference }, helpers) => {
    helpers.setStatus(null)
    // Until the fees of a newly chosen student are loaded, there is nothing to pay.
    const items = loaded.studentId === student.id ? paidItems(loaded.fees, amounts) : []
    if (!items.length) {
      helpers.setStatus(t('fees.enterAmount'))
      return
    }
    try {
      const { payment } = await record({ studentId: student.id, method, reference: method === 'CASH' ? null : reference, key, items })
      toast.success(t('fees.recorded'))
      onPaid(payment.id)
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  const student = fee ? { id: fee.studentId, fullName: fee.studentName, studentNo: fee.studentNo } : null
  return (
    <FormDialog
      title={t('fees.record')}
      description={t('fees.recordText')}
      initialValues={{ student, amounts: {}, method: 'CASH', reference: '' }}
      schema={paymentSchema(loaded.fees)}
      onSubmit={submit}
      onClose={onClose}
      submitLabel={({ values }) => {
        const total = values.student && loaded.studentId === values.student.id ? totalOf(paidItems(loaded.fees, values.amounts)) : 0
        return total > 0 ? t('fees.recordAmount', { amount: formatMoney(total) }) : t('fees.record')
      }}
    >
      {({ values }) => (
        <>
          <StudentField />
          {values.student && <StudentFees feeId={fee?.studentId === values.student.id ? fee.id : undefined} onLoaded={setLoaded} />}
        </>
      )}
    </FormDialog>
  )
}
