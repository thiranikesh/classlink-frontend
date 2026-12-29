import { useTranslation } from 'react-i18next'
import { formatDateTime, formatMoney, formatMonth, formatPhone, formatReceiptNo } from '@/lib/format'

/** A receipt on paper. The logo is an image address, or nothing. */
export default function Receipt({ receipt, logo }) {
  const { t } = useTranslation()
  const { payment, items, reference } = receipt
  const details = [
    ['receiptNo', formatReceiptNo(payment.receiptNo)],
    ['receivedAt', formatDateTime(payment.receivedAt)],
    ['student', `${payment.studentName} (${payment.studentNo})`],
    ['method', t(`fees.methods.${payment.method}`)],
    ...(reference ? [['reference', reference]] : []),
    ['receivedBy', payment.receivedBy],
  ]
  return (
    <article className="relative text-black">
      {payment.voided && (
        <p aria-hidden className="pointer-events-none absolute inset-0 grid -rotate-12 place-items-center text-7xl font-bold tracking-widest text-red-600/25 sm:text-8xl">
          {t('status.VOID')}
        </p>
      )}
      <header className="flex items-start gap-4 border-b-2 border-black pb-4">
        {logo && <img src={logo} alt="" className="size-16 shrink-0 object-contain" />}
        <div className="min-w-0">
          <p className="text-lg font-bold wrap-anywhere">{receipt.instituteName}</p>
          <p className="text-sm wrap-anywhere whitespace-pre-line">{receipt.instituteAddress}</p>
          <p className="text-sm">{formatPhone(receipt.institutePhone)}</p>
        </div>
      </header>
      <h2 className="mt-4 text-xl font-bold">
        {t('fees.receipt')}
        {payment.voided && <span className="ml-2 text-red-700">({t('status.VOID')})</span>}
      </h2>
      <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2 print:grid-cols-2">
        {details.map(([name, value]) => (
          <div key={name} className="flex gap-2">
            <dt className="shrink-0 text-gray-600">{t(name === 'student' ? 'fields.student' : `fees.${name}`)}:</dt>
            <dd className="min-w-0 font-medium wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      <table className="mt-5 w-full text-left text-sm">
        <thead>
          <tr className="border-b border-black">
            <th scope="col" className="py-2 pr-3">{t('fields.class')}</th>
            <th scope="col" className="py-2 pr-3">{t('fees.month')}</th>
            <th scope="col" className="py-2 text-right">{t('fees.amount')}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={`${item.className}${item.month}`} className="border-b border-gray-300 align-top">
              <td className="py-2 pr-3 wrap-anywhere">{item.className}</td>
              <td className="py-2 pr-3">{formatMonth(item.month)}</td>
              <td className="py-2 text-right whitespace-nowrap tabular-nums">{formatMoney(item.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="font-bold">
            <th scope="row" colSpan={2} className="py-3 pr-3">{t('fees.total')}</th>
            <td className="py-3 text-right whitespace-nowrap tabular-nums">{formatMoney(payment.amount)}</td>
          </tr>
        </tfoot>
      </table>
      {receipt.footer && <p className="mt-6 text-center text-sm wrap-anywhere whitespace-pre-line">{receipt.footer}</p>}
    </article>
  )
}
