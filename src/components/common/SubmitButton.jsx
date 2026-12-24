import { LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function SubmitButton({ busy, children, ...props }) {
  return (
    <Button type="submit" disabled={busy} aria-busy={busy} {...props}>
      {busy && <LoaderCircle className="animate-spin" aria-hidden />}
      {children}
    </Button>
  )
}
