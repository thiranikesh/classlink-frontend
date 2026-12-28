import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

export default function SearchInput({ label, value, onChange }) {
  return (
    <div className="relative w-full sm:w-72">
      <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" aria-hidden />
      <Input type="search" aria-label={label} placeholder={label} value={value} onChange={(event) => onChange(event.target.value)} className="bg-card pl-9" />
    </div>
  )
}
