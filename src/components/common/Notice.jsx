import { TriangleAlert } from 'lucide-react'

/** A warning that does not stop the user. */
export default function Notice({ children }) {
  return (
    <div role="status" className="flex gap-2.5 rounded-lg border border-warning/30 bg-warning/10 px-3.5 py-3 text-sm">
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
      <div>{children}</div>
    </div>
  )
}
