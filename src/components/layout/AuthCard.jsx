/** The centred card used by login and other short public forms. */
export default function AuthCard({ title, description, children, footer }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 pt-4 pb-20">
      <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
        <div className="mt-6">{children}</div>
      </section>
      {footer && <div className="mt-5 text-center text-sm text-muted-foreground">{footer}</div>}
    </div>
  )
}
