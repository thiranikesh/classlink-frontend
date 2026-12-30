import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

/** Smaller changes than this are ordinary. */
const STEADY = 5

/** The latest mark compared with the average of the earlier ones, in percentage points. */
export default function Trend({ change }) {
  const { t } = useTranslation()
  if (change === null) return null
  const direction = change >= STEADY ? 'up' : change <= -STEADY ? 'down' : 'steady'
  const Icon = { up: ArrowUpRight, down: ArrowDownRight, steady: ArrowRight }[direction]
  return (
    <span className={cn('inline-flex items-center gap-0.5 text-xs font-medium tabular-nums', { up: 'text-success', down: 'text-destructive', steady: 'text-muted-foreground' }[direction])}>
      <Icon className="size-3.5" aria-hidden />
      <span className="sr-only">{t(`progress.${direction}`)}</span>
      {change > 0 ? `+${change}` : change}
    </span>
  )
}
