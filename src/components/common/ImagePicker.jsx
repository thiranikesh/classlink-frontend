import { ImageIcon, LoaderCircle } from 'lucide-react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

/** Shows a picture with buttons to choose or remove it. The page saves the file. */
export default function ImagePicker({ label, hint, src, busy, onPick, onRemove }) {
  const { t } = useTranslation()
  const input = useRef(null)

  const pick = (event) => {
    const [file] = event.target.files
    // Cleared so that choosing the same file again still counts as a change.
    event.target.value = ''
    if (file) onPick(file)
  }
  return (
    <div className="flex items-center gap-5" role="group" aria-label={label}>
      <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-xl border bg-background" aria-busy={busy}>
        {busy && <LoaderCircle className="size-6 animate-spin text-muted-foreground" aria-hidden />}
        {!busy && src && <img src={src} alt={label} className="size-full object-contain p-1" />}
        {!busy && !src && <ImageIcon className="size-7 text-muted-foreground" aria-hidden />}
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">{label}</p>
        <div className="flex flex-wrap gap-2">
          <input ref={input} type="file" accept="image/png,image/jpeg" hidden onChange={pick} />
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current.click()}>
            {t(src ? 'common.changeImage' : 'common.chooseImage')}
          </Button>
          {src && (
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={onRemove}>
              {t('common.remove')}
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
    </div>
  )
}
