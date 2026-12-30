import { cn } from '@/lib/utils'

/** The first letters of the first two words. A Sinhala letter with its vowel sign counts as one. */
function initials(name) {
  const letters = new Intl.Segmenter()
  return name.trim().split(/\s+/).slice(0, 2).map((word) => [...letters.segment(word)][0]?.segment ?? '').join('').toUpperCase()
}

/** Src is an image address, null when the institute has no logo, or undefined while it loads. */
export default function InstituteLogo({ name, src, className }) {
  return (
    <span aria-hidden className={cn('grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border bg-white text-lg font-bold text-primary shadow-sm', className)}>
      {src ? <img src={src} alt="" className="size-full object-contain p-1" /> : src === null && initials(name)}
    </span>
  )
}
