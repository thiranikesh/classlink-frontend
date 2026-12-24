import { useField } from 'formik'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

/** Joins a Formik value to a shadcn/ui input, with its label, hint and translated error. */
export default function FormField({ name, label, hint, options, as = 'input', hideLabel, className, ...props }) {
  const { t } = useTranslation()
  const [field, meta, helpers] = useField(name)
  const error = meta.touched && typeof meta.error === 'string' ? meta.error : null
  const id = `field-${name}`
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined
  const shared = { id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy }

  let control
  if (as === 'select') {
    control = (
      <Select name={name} value={field.value} onValueChange={(value) => value && helpers.setValue(value)}>
        <SelectTrigger {...shared} className="w-full bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )
  } else if (as === 'switch') {
    control = <Switch {...shared} checked={field.value} onCheckedChange={(value) => helpers.setValue(value)} />
  } else {
    const Component = as === 'textarea' ? Textarea : Input
    control = <Component {...field} value={field.value ?? ''} {...shared} {...props} className="bg-card" />
  }

  return (
    <div className={cn(as === 'switch' ? 'flex items-start justify-between gap-6' : 'space-y-1.5', className)}>
      <div className="space-y-1">
        <Label htmlFor={id} className={hideLabel ? 'sr-only' : undefined}>
          {label}
        </Label>
        {as === 'switch' && hint && (
          <p id={`${id}-hint`} className="text-sm text-muted-foreground">
            {hint}
          </p>
        )}
      </div>
      {control}
      {as !== 'switch' && hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-destructive">
          {t(error)}
        </p>
      )}
    </div>
  )
}
