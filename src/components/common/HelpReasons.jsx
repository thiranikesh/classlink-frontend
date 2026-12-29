import { TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'

/** Why a student may need help. Nothing is shown when there is no reason. */
export default function HelpReasons({ progress }) {
  const { t } = useTranslation()
  if (!progress.reasons.length) return null
  return (
    <ul className="space-y-0.5 text-xs font-medium text-warning">
      {progress.reasons.map((reason) => (
        <li key={reason} className="flex items-start gap-1.5">
          <TriangleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
          {t(`progress.reasons.${reason}`, { points: Math.abs(progress.change ?? 0) })}
        </li>
      ))}
    </ul>
  )
}
