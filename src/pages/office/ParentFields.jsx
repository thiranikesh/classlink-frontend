import { useFormikContext } from 'formik'
import { Trash2, UserCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import FormField from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import { useDebounced } from '@/hooks/useDebounced'
import { useParentByMobile } from '@/hooks/useStudents'
import { LOGIN_LANGUAGES } from './loginLanguages'

const RELATIONSHIPS = ['MOTHER', 'FATHER', 'GUARDIAN']

/** One parent in the student form. A known mobile offers the parent who is already registered (STU-4). */
export default function ParentFields({ index, onRemove }) {
  const { t } = useTranslation()
  const { values, setFieldValue } = useFormikContext()
  const parent = values.parents[index]
  const { data: found } = useParentByMobile(useDebounced(parent.mobile), !parent.id)
  const name = `parents.${index}`
  /** Registered parents already have a login, and chose its language themselves. */
  const isNewLogin = !parent.id && !found
  const sameName = found && found.fullName.toLowerCase() === parent.fullName.trim().toLowerCase()

  return (
    <fieldset className="grid gap-4 rounded-xl border bg-card p-4 sm:grid-cols-2">
      <legend className="sr-only">{t('students.parentNumber', { number: index + 1 })}</legend>
      <div className="flex items-center justify-between gap-3 sm:col-span-2">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="radio"
            name="primaryParent"
            className="size-4 accent-primary"
            checked={values.primaryParent === index}
            onChange={() => setFieldValue('primaryParent', index)}
          />
          {t('students.primaryParent')}
        </label>
        <Button type="button" variant="ghost" size="icon-sm" onClick={onRemove} aria-label={t('students.removeParent', { number: index + 1 })}>
          <Trash2 />
        </Button>
      </div>
      <FormField name={`${name}.mobile`} label={t('fields.mobile')} type="tel" placeholder="077 123 4567" />
      <FormField
        name={`${name}.relationship`}
        label={t('fields.relationship')}
        as="select"
        options={RELATIONSHIPS.map((value) => ({ value, label: t(`students.relationships.${value}`) }))}
      />
      <FormField name={`${name}.fullName`} label={t('fields.fullName')} className={isNewLogin ? undefined : 'sm:col-span-2'} />
      {isNewLogin && <FormField name={`${name}.language`} label={t('students.loginLanguage')} as="select" options={LOGIN_LANGUAGES} />}
      {found && (
        <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg bg-accent px-3 py-2 text-sm sm:col-span-2">
          <UserCheck className="size-4 text-primary" aria-hidden />
          <span className="min-w-0 flex-1">{t(sameName ? 'students.parentLinked' : 'students.parentFound', { name: found.fullName })}</span>
          {!sameName && (
            <Button type="button" size="sm" variant="outline" onClick={() => setFieldValue(`${name}.fullName`, found.fullName)}>
              {t('students.useParent')}
            </Button>
          )}
        </div>
      )}
    </fieldset>
  )
}
