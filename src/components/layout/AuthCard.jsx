import InstituteLogo from '@/components/common/InstituteLogo'

/** The centred card used by login and other short public forms. An institute has a name and a logo address. */
export default function AuthCard({ institute, title, description, children, footer }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 pt-4 pb-20">
      {institute && (
        <div className="mb-6 flex flex-col items-center gap-4 text-center">
          <InstituteLogo name={institute.name} src={institute.logo} className="size-28 rounded-3xl text-4xl" />
          <p className="max-w-full text-2xl leading-tight font-bold tracking-tight text-balance wrap-anywhere sm:text-3xl">{institute.name}</p>
        </div>
      )}
      <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
        <div className="mt-6">{children}</div>
      </section>
      {footer && <div className="mt-5 text-center text-sm text-muted-foreground">{footer}</div>}
    </div>
  )
}
