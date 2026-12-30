import { CreditCard } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import CardNumberField from '@/components/common/CardNumberField'
import FormDialog from '@/components/common/FormDialog'
import Notice from '@/components/common/Notice'
import { Button } from '@/components/ui/button'
import { useGiveCard, useRemoveCard } from '@/hooks/useStudents'
import { showFormError } from '@/lib/errors'
import { cardSchema } from '@/validation/studentSchemas'

function GiveDialog({ student, cardNumber, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: give } = useGiveCard()
  const submit = async ({ number }, helpers) => {
    helpers.setStatus(null)
    try {
      await give({ id: student.id, number })
      toast.success(t('cards.given'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  const title = t(cardNumber ? 'cards.replace' : 'cards.give')
  return (
    <FormDialog title={title} description={student.fullName} initialValues={{ number: '' }} schema={cardSchema} onSubmit={submit} onClose={onClose} submitLabel={title}>
      {cardNumber && <Notice>{t('cards.replaceWarning', { number: cardNumber })}</Notice>}
      <CardNumberField name="number" label={t('cards.number')} hint={t('cards.numberHint')} autoFocus />
    </FormDialog>
  )
}

function RemoveDialog({ student, cardNumber, onClose }) {
  const { t } = useTranslation()
  const { mutateAsync: remove } = useRemoveCard()
  const submit = async (_, helpers) => {
    helpers.setStatus(null)
    try {
      await remove(student.id)
      toast.success(t('cards.removed'))
      onClose()
    } catch (error) {
      showFormError(error, helpers, t)
    }
  }
  return (
    <FormDialog title={t('cards.remove')} description={student.fullName} initialValues={{}} onSubmit={submit} onClose={onClose} submitLabel={t('cards.remove')} destructive>
      <Notice>{t('cards.removeWarning', { number: cardNumber })}</Notice>
    </FormDialog>
  )
}

/** The smart card of one student. Changes are saved at once, apart from the student's own details (STU-7). */
export default function StudentCard({ student, cardNumber }) {
  const { t } = useTranslation()
  const [dialog, setDialog] = useState(null)
  const Dialog = dialog === 'remove' ? RemoveDialog : GiveDialog
  return (
    <section aria-label={t('cards.title')} className="space-y-3">
      <div>
        <h3 className="font-semibold">{t('cards.title')}</h3>
        <p className="text-sm text-muted-foreground">{t('cards.text')}</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-3 py-2.5 text-sm">
        <p className="flex min-w-0 items-center gap-2">
          <CreditCard className="size-4 shrink-0 text-primary" aria-hidden />
          {cardNumber ? <span className="font-medium wrap-anywhere tabular-nums">{cardNumber}</span> : <span className="text-muted-foreground">{t('cards.none')}</span>}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setDialog('give')}>
            {t(cardNumber ? 'cards.replace' : 'cards.give')}
          </Button>
          {cardNumber && (
            <Button size="sm" variant="outline" onClick={() => setDialog('remove')}>
              {t('cards.remove')}
            </Button>
          )}
        </div>
      </div>
      {dialog && <Dialog student={student} cardNumber={cardNumber} onClose={() => setDialog(null)} />}
    </section>
  )
}
