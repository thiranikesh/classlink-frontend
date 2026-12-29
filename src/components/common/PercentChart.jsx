import { useState } from 'react'
import { formatDate } from '@/lib/format'

const WIDTH = 340
const HEIGHT = 180
const LEFT = 40
const RIGHT = 16
const TOP = 12
const BOTTOM = 26
const COLOR = '#008f82'

const y = (value) => TOP + ((100 - value) / 100) * (HEIGHT - TOP - BOTTOM)

/** Joins the points, leaving a gap where a value is missing. */
const path = (points) => points.map(([px, value], i) => (value === null ? '' : `${i === 0 || points[i - 1][1] === null ? 'M' : 'L'}${px},${y(value)}`)).join('')

/**
 * Percentages over time, oldest first: { key, title, date, own, mean }. The mean is a second, dashed line. It may be
 * missing for some points, and the legend is only there when at least one has it.
 */
export default function PercentChart({ title, ownLabel, meanLabel, points: given }) {
  const [active, setActive] = useState(null)
  // One result is not a line.
  if (given.length < 2) return null

  const step = (WIDTH - LEFT - RIGHT) / given.length
  const points = given.map((point, i) => ({ mean: null, ...point, x: LEFT + step * (i + 0.5) }))
  const hasMean = points.some(({ mean }) => mean !== null)
  const shown = points[active] ?? points.at(-1)
  const text = (point) => [`${point.title}, ${formatDate(point.date)}`, `${ownLabel} ${point.own}%`, point.mean !== null && `${meanLabel} ${point.mean}%`].filter(Boolean).join(' · ')

  return (
    <figure className="max-w-md">
      <figcaption className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{title}</span>
        {hasMean && (
          <>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded" style={{ background: COLOR }} aria-hidden />
              {ownLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-4 border-t-2 border-dashed border-muted-foreground" aria-hidden />
              {meanLabel}
            </span>
          </>
        )}
      </figcaption>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="group" aria-label={title} onPointerLeave={() => setActive(null)}>
        {[0, 50, 100].map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={WIDTH - RIGHT} y1={y(tick)} y2={y(tick)} className="stroke-border" />
            <text x={LEFT - 6} y={y(tick) + 4} textAnchor="end" className="fill-muted-foreground text-[12px]">
              {tick}%
            </text>
          </g>
        ))}
        <line x1={shown.x} x2={shown.x} y1={TOP} y2={HEIGHT - BOTTOM} className="stroke-border" />
        <path d={path(points.map(({ x, mean }) => [x, mean]))} fill="none" strokeWidth="2" strokeDasharray="6 4" className="stroke-muted-foreground" />
        <path d={path(points.map(({ x, own }) => [x, own]))} fill="none" stroke={COLOR} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((point, i) => (
          <g key={point.key}>
            {point.mean !== null && <circle cx={point.x} cy={y(point.mean)} r="3" className="fill-muted-foreground" />}
            <circle cx={point.x} cy={y(point.own)} r={point === shown ? 6 : 4.5} fill={COLOR} strokeWidth="2" className="stroke-card" />
            <rect
              x={point.x - step / 2}
              y={0}
              width={step}
              height={HEIGHT}
              fill="transparent"
              role="img"
              tabIndex={0}
              aria-label={text(point)}
              className="outline-none focus-visible:stroke-ring"
              onPointerEnter={() => setActive(i)}
              onPointerDown={() => setActive(i)}
              onFocus={() => setActive(i)}
            />
          </g>
        ))}
        {[points[0], points.at(-1)].map((point, i) => (
          <text key={point.key} x={i ? WIDTH - RIGHT : LEFT} y={HEIGHT - 6} textAnchor={i ? 'end' : 'start'} className="fill-muted-foreground text-[12px]">
            {formatDate(point.date)}
          </text>
        ))}
      </svg>
      <p className="mt-1 text-xs text-muted-foreground">{text(shown)}</p>
    </figure>
  )
}
