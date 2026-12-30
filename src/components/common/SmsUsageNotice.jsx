import { TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'

/** Warns the owner from 80% of the monthly SMS limit. Shows nothing before that. */
export default function SmsUsageNotice({ usage }) {
  const { t } = useTranslation()
  if (!usage || usage.level === 'OK') return null
  return (
    <div role="status" className="mb-6 flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
      <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden />
      <div className="text-sm">
        <p className="font-semibold">{t(`smsUsage.${usage.level}.title`, { used: usage.used, limit: usage.limit })}</p>
        <p className="mt-0.5">{t(`smsUsage.${usage.level}.text`)}</p>
      </div>
    </div>
  )
}
