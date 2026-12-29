import * as Yup from 'yup'
import { requiredText, wholeNumber } from './common'

export const MIN_OPTIONS = 2
export const MAX_OPTIONS = 5
export const MAX_QUESTIONS = 50

export const testSchema = Yup.object({
  title: requiredText(100),
  opensAt: Yup.string().required('validation.required'),
  // Both look like 2026-12-29T16:00, so they can be compared as texts.
  closesAt: Yup.string()
    .required('validation.required')
    .test('after', 'validation.closeAfterOpen', (value, { parent }) => !value || !parent.opensAt || value > parent.opensAt),
  minutes: wholeNumber(1, 300),
})

/** The most the AI writes at once. */
export const MAX_AI_QUESTIONS = 10

export const aiSchema = (most) => Yup.object({ topic: requiredText(200), count: wholeNumber(1, most), marks: wholeNumber(1, 20) })

export const closingSchema = Yup.object({ closesAt: Yup.string().required('validation.required') })

const option = requiredText(300).test(
  'different',
  'validation.sameAnswer',
  (value, { parent }) => !value || parent.filter((other) => other?.trim() === value).length < 2,
)

export const questionSchema = Yup.object({
  text: requiredText(1000),
  options: Yup.array().of(option).min(MIN_OPTIONS).max(MAX_OPTIONS),
  correctOption: Yup.number().nullable().required('validation.correctAnswer'),
  marks: wholeNumber(1, 20),
  explanation: Yup.string().trim().max(1000, 'validation.tooLong'),
})
