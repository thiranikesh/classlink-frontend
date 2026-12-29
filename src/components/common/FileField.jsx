import { useField } from 'formik'
import { FileUp } from 'lucide-react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { formatFileSize } from '@/lib/format'

/** Chooses one file for a Formik form. */
export default function FileField({ name, label, hint, accept, onPick }) {
  const { t } = useTranslation()
  const [{ value: file }, meta, helpers] = useField(name)
  const input = useRef(null)
  const error = meta.touched && meta.error
  const id = `field-${name}`

  const pick = async (event) => {
    const [chosen] = event.target.files
    // Cleared so that choosing the same file again still counts as a change.
    event.target.value = ''
    if (!chosen) return
    await helpers.setValue(chosen)
    helpers.setTouched(true)
    onPick?.(chosen)
  }
  return (
    <div className="space-y-1.5" role="group" aria-labelledby={`${id}-label`} aria-describedby={error ? `${id}-error` : `${id}-hint`}>
      <p id={`${id}-label`} className="text-sm font-medium">
        {label}
      </p>
      <input ref={input} type="file" accept={accept} hidden onChange={pick} data-testid={id} />
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed bg-card p-3">
        <FileUp className="size-5 shrink-0 text-primary" aria-hidden />
        <p aria-live="polite" className="min-w-32 flex-1 text-sm wrap-anywhere">
          {file ? (
            <>
              {file.name} <span className="text-muted-foreground">({formatFileSize(file.size)})</span>
            </>
          ) : (
            <span className="text-muted-foreground">{t('common.noFile')}</span>
          )}
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => input.current.click()}>
          {t(file ? 'common.change' : 'common.chooseFile')}
        </Button>
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-destructive">
          {t(error)}
        </p>
      ) : (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}
