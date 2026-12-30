import { cn } from '@/lib/utils'

/** Four headline figures: { label, value, note }. On wide screens, inline puts them in one row. */
export default function StatTiles({ items, inline = false }) {
  return (
    <dl className={cn('grid grid-cols-2 gap-3', inline && 'lg:grid-cols-4')}>
      {items.map(({ label, value, note }) => (
        <div key={label} className="rounded-2xl border bg-card p-4 shadow-sm">
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
          {note && <dd className="mt-0.5 text-xs text-muted-foreground">{note}</dd>}
        </div>
      ))}
    </dl>
  )
}
