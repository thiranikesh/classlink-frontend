import * as Yup from 'yup'
import { mobile, requiredText } from './common'

const ADULT_AGE = 18

/** Today in Sri Lanka, as YYYY-MM-DD. */
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(new Date())

export function isAdult(dateOfBirth) {
  if (!dateOfBirth) return false
  const [year, month, day] = dateOfBirth.split('-')
  return `${String(Number(year) + ADULT_AGE).padStart(4, '0')}-${month}-${day}` <= today()
}

const parent = Yup.object({
  fullName: requiredText(150),
  mobile,
  relationship: Yup.string().required('validation.required'),
})

/** Readers write the same card with or without spaces and colons. */
const cardNumber = Yup.string().test('card', 'validation.card', (value) => !value?.trim() || /^[A-Za-z0-9]{4,32}$/.test(value.replace(/[\s:]/g, '')))

export const cardSchema = Yup.object({ number: cardNumber.trim().required('validation.required') })

const student = {
  fullName: requiredText(150),
  dateOfBirth: Yup.string()
    .required('validation.required')
    .test('past', 'validation.pastDate', (value) => Boolean(value) && value >= '1900-01-01' && value < today()),
  school: requiredText(150),
  grade: Yup.string().required('validation.required'),
  address: requiredText(300),
  mobile: Yup.string().test('mobile', 'validation.mobile', (value) => !value?.trim() || mobile.isValidSync(value)),
  parents: Yup.array().of(parent),
}

export const studentUpdateSchema = Yup.object(student)
export const studentSchema = Yup.object({ ...student, cardNumber, consentGiven: Yup.boolean().oneOf([true], 'validation.consent') })
