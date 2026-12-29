import * as Yup from 'yup'
import { isValidMark } from '@/lib/marks'
import { requiredText, wholeNumber } from './common'

export const examSchema = Yup.object({
  title: requiredText(100),
  examDate: Yup.string().required('validation.required'),
  totalMarks: wholeNumber(1, 1000),
})

export const correctionSchema = (total) =>
  Yup.object({
    absent: Yup.boolean(),
    marks: Yup.string().when('absent', {
      is: false,
      then: (schema) =>
        schema
          .trim()
          .required('validation.required')
          .test('marks', 'validation.marks', (value) => !value || isValidMark(value, total)),
    }),
    reason: requiredText(200),
  })
