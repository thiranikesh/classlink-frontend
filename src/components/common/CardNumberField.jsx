import { useFormikContext } from 'formik'
import { Shuffle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import FormField from './FormField'

/** Eight characters, like the number that a reader gives for a card. */
const randomNumber = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase()

/** Takes the number from a reader, which types it and presses Enter, or from the keyboard. */
export default function CardNumberField({ name, label, hint, keepOpenOnEnter, ...props }) {
  const { t } = useTranslation()
  const { setFieldValue } = useFormikContext()
  return (
    <div className="space-y-2">
      <FormField
        name={name}
        label={label}
        hint={hint}
        autoComplete="off"
        maxLength={60}
        onKeyDown={keepOpenOnEnter ? (event) => event.key === 'Enter' && event.preventDefault() : undefined}
        {...props}
      />
      <Button type="button" size="sm" variant="outline" onClick={() => setFieldValue(name, randomNumber())}>
        <Shuffle aria-hidden />
        {t('cards.create')}
      </Button>
    </div>
  )
}
