import * as Yup from 'yup'
import { requiredText, wholeNumber } from './common'
import { today } from './studentSchemas'

const MAX_PLACES = 5000
const chosen = Yup.string().required('validation.required')
const fromToday = Yup.string()
  .required('validation.required')
  .test('fromToday', 'validation.fromToday', (value) => !value || value >= today())

export const hallSchema = Yup.object({ name: requiredText(100), capacity: wholeNumber(1, MAX_PLACES) })

export const classSchema = Yup.object({
  name: requiredText(150),
  subject: requiredText(100),
  grade: chosen,
  medium: chosen,
  teacherId: chosen,
  monthlyFee: Yup.number()
    .typeError('validation.money')
    .required('validation.required')
    .min(0, 'validation.money')
    .max(99_999_999.99, 'validation.range')
    .test('cents', 'validation.money', (value) => /^\d+(\.\d{1,2})?$/.test(String(value))),
  capacity: wholeNumber(1, MAX_PLACES),
  startDate: Yup.string().required('validation.required'),
})

const time = {
  startTime: Yup.string().required('validation.required'),
  endTime: Yup.string()
    .required('validation.required')
    .test('afterStart', 'validation.endAfterStart', (value, { parent }) => !value || !parent.startTime || value > parent.startTime),
  hallId: chosen,
}

export const slotSchema = Yup.object({ dayOfWeek: chosen, ...time, from: fromToday })

/** The reason is part of the SMS, so it is kept short. */
const reason = requiredText(100)
export const cancelSessionSchema = Yup.object({ reason })
export const moveSessionSchema = Yup.object({ date: fromToday, ...time, reason })

export const enrolSchema = Yup.object({ student: Yup.object().nullable().required('validation.chooseStudent'), startDate: fromToday })
export const joinSchema = Yup.object({ classId: chosen, startDate: fromToday })
export const stopSchema = Yup.object({ from: fromToday })
