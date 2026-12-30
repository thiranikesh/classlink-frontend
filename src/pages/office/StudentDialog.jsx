import { FieldArray, Form, Formik } from 'formik'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import CardNumberField from '@/components/common/CardNumberField'
import FormError from '@/components/common/FormError'
import FormField from '@/components/common/FormField'
import SubmitButton from '@/components/common/SubmitButton'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useSaveStudent } from '@/hooks/useStudents'
import { showFormError } from '@/lib/errors'
import { formatPhone } from '@/lib/format'
import { isAdult, studentSchema, studentUpdateSchema, today } from '@/validation/studentSchemas'
import ClassPicker from './ClassPicker'
import { classesOfGrade, GRADES } from './grades'
import { LOGIN_LANGUAGES } from './loginLanguages'
import ParentFields from './ParentFields'
import StudentCard from './StudentCard'
import StudentClasses from './StudentClasses'

const MAX_PARENTS = 4
const NOT_GIVEN = 'NOT_GIVEN'

let lastKey = 0
const newParent = (language) => ({ key: `new-${++lastKey}`, fullName: '', mobile: '', relationship: 'MOTHER', language })

function initialValues(student, language) {
  const parents = student.parents?.map((parent) => ({ ...parent, key: parent.id, mobile: formatPhone(parent.mobile) }))
  return {
    fullName: student.fullName ?? '',
    dateOfBirth: student.dateOfBirth ?? '',
    gender: student.gender ?? NOT_GIVEN,
    school: student.school ?? '',
    grade: student.grade ? String(student.grade) : '',
    address: student.address ?? '',
    mobile: formatPhone(student.mobile),
    parents: parents ?? [newParent(language)],
    language,
    cardNumber: '',
    classes: [],
    primaryParent: Math.max(0, parents?.findIndex((parent) => parent.primary) ?? 0),
    active: student.status !== 'INACTIVE',
    consentGiven: false,
  }
}

function toRequest({ gender, grade, mobile, parents, primaryParent, ...values }) {
  return {
    fullName: values.fullName,
    dateOfBirth: values.dateOfBirth,
    school: values.school,
    address: values.address,
    gender: gender === NOT_GIVEN ? null : gender,
    grade: Number(grade),
    mobile: mobile.trim() || null,
    parents: parents.map((parent, index) => ({
      id: parent.id ?? null,
      fullName: parent.fullName,
      mobile: parent.mobile,
      relationship: parent.relationship,
      primary: index === primaryParent,
      language: parent.language ?? null,
    })),
  }
}

/** The classes and card are given apart from the student, because they change while the form is open. */
export default function StudentDialog({ student, classes = [], cardNumber, onClose }) {
  const { t, i18n } = useTranslation()
  const language = i18n.language.toUpperCase()
  const { mutateAsync: save } = useSaveStudent()
  /** The name and birthday that were already registered, until the user changes them or saves anyway (STU-8). */
  const [duplicate, setDuplicate] = useState(null)
  /** The classes that overlap each other, until the user changes them or saves anyway (CLS-5). */
  const [overlap, setOverlap] = useState(null)
  const isNew = !student.id
  const identity = (values) => `${values.fullName.trim().toLowerCase()}|${values.dateOfBirth}`
  const classIds = (values) => classesOfGrade(values).map(({ id }) => id)
  const mustConfirm = (values) => duplicate === identity(values) || (overlap !== null && overlap === classIds(values).join())

  const submit = async (values, helpers) => {
    helpers.setStatus(null)
    if (!values.parents.length && !isAdult(values.dateOfBirth)) {
      helpers.setStatus(t('errors.PARENT_REQUIRED'))
      return
    }
    try {
      const saved = await save(
        isNew
          ? {
              ...toRequest(values),
              language: values.language,
              consentGiven: values.consentGiven,
              allowDuplicate: duplicate === identity(values),
              cardNumber: values.cardNumber.trim() || null,
              classIds: classIds(values),
              allowOverlap: overlap === classIds(values).join(),
            }
          : { ...toRequest(values), id: student.id, version: student.version, status: values.active ? 'ACTIVE' : 'INACTIVE' },
      )
      toast.success(isNew ? t('students.added', { studentNo: saved.studentNo }) : t('common.saved'))
      onClose()
    } catch (error) {
      // Each answer is kept, so confirming one does not ask for the other again.
      if (error.code === 'POSSIBLE_DUPLICATE') setDuplicate(identity(values))
      if (error.code === 'TIMETABLE_OVERLAP') setOverlap(classIds(values).join())
      showFormError(error, helpers, t)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto sm:max-w-2xl" onInteractOutside={(event) => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{t(isNew ? 'students.add' : 'students.edit')}</DialogTitle>
          <DialogDescription>{isNew ? t('students.addText') : student.studentNo}</DialogDescription>
        </DialogHeader>
        {/* Outside the form, because its own dialogs have forms too. */}
        {!isNew && <StudentClasses student={student} classes={classes} />}
        {!isNew && <StudentCard student={student} cardNumber={cardNumber} />}
        <Formik initialValues={initialValues(student, language)} validationSchema={isNew ? studentSchema : studentUpdateSchema} onSubmit={submit}>
          {({ values, isSubmitting, status, setFieldValue }) => (
            <Form noValidate className="space-y-6">
              <section className="grid gap-4 sm:grid-cols-2">
                <FormField name="fullName" label={t('fields.fullName')} className="sm:col-span-2" />
                <FormField name="dateOfBirth" label={t('fields.dateOfBirth')} type="date" max={today()} />
                <FormField
                  name="gender"
                  label={t('students.genderOptional')}
                  as="select"
                  options={[NOT_GIVEN, 'FEMALE', 'MALE'].map((value) => ({ value, label: t(`students.genders.${value}`) }))}
                />
                <FormField name="school" label={t('fields.school')} />
                <FormField
                  name="grade"
                  label={t('fields.grade')}
                  as="select"
                  options={GRADES.map((grade) => ({ value: grade, label: t('students.gradeNumber', { grade }) }))}
                />
                <FormField name="address" label={t('fields.address')} className="sm:col-span-2" />
                <FormField name="mobile" label={t('students.mobileOptional')} type="tel" placeholder="077 123 4567" hint={t('students.mobileHint')} />
                {isNew && <FormField name="language" label={t('students.loginLanguage')} as="select" options={LOGIN_LANGUAGES} />}
              </section>

              <FieldArray name="parents">
                {({ push, remove }) => (
                  <section className="space-y-3">
                    <div>
                      <h3 className="font-semibold">{t('students.parents')}</h3>
                      <p className="text-sm text-muted-foreground">{t('students.parentsText')}</p>
                    </div>
                    {values.parents.map((parent, index) => (
                      <ParentFields
                        key={parent.key}
                        index={index}
                        onRemove={() => {
                          remove(index)
                          if (index === values.primaryParent) setFieldValue('primaryParent', 0)
                          else if (index < values.primaryParent) setFieldValue('primaryParent', values.primaryParent - 1)
                        }}
                      />
                    ))}
                    {values.parents.length < MAX_PARENTS && (
                      <Button type="button" variant="outline" size="sm" onClick={() => push(newParent(language))}>
                        <Plus aria-hidden />
                        {t('students.addParent')}
                      </Button>
                    )}
                  </section>
                )}
              </FieldArray>

              {isNew && <ClassPicker />}
              {isNew && <CardNumberField name="cardNumber" label={t('cards.optional')} hint={t('cards.numberHint')} keepOpenOnEnter />}

              {isNew ? (
                <FormField name="consentGiven" label={t('students.consent')} hint={t('students.consentHint')} as="switch" />
              ) : (
                <FormField name="active" label={t('students.active')} hint={t('students.activeHint')} as="switch" />
              )}
              <FormError message={status} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                  {t('common.cancel')}
                </Button>
                <SubmitButton busy={isSubmitting}>
                  {t(!isNew ? 'common.save' : mustConfirm(values) ? 'students.addAnyway' : 'students.add')}
                </SubmitButton>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  )
}
