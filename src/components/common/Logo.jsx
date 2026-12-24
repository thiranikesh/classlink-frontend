export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight ${className}`}>
      <img src="/favicon.svg" alt="" className="size-8" />
      ClassLink
    </span>
  )
}
