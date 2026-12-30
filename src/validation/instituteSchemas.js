import * as Yup from 'yup'
import { email, mobile, oneTimeCode, phone, requiredText, wholeNumber } from './common'

export const applicationSchema = Yup.object({
  name: requiredText(150),
  code: Yup.string().required('validation.required').matches(/^[a-z][a-z0-9]{2,11}$/, 'validation.instituteCode'),
  address: requiredText(300),
  contactPhone: phone,
  ownerName: requiredText(150),
  ownerMobile: mobile,
  ownerEmail: email,
})

export const verificationSchema = Yup.object({ verificationCode: oneTimeCode })

export const reasonSchema = Yup.object({ reason: requiredText(300) })

export const limitsSchema = Yup.object({ smsLimit: wholeNumber(0, 1_000_000), aiLimit: wholeNumber(0, 1_000_000) })

export const settingsSchema = Yup.object({
  name: requiredText(150),
  address: requiredText(300),
  contactPhone: phone,
  receiptFooter: Yup.string().nullable().max(300, 'validation.tooLong'),
  dueDay: wholeNumber(1, 28),
  lateAfterMin: wholeNumber(0, 120),
  absentAfterMin: wholeNumber(5, 180).moreThan(Yup.ref('lateAfterMin'), 'validation.absentAfterLate'),
  attendanceAlertRate: wholeNumber(0, 100),
  studentAiDailyLimit: wholeNumber(0, 100),
  feeLockDays: wholeNumber(0, 90),
  absenceLockCount: wholeNumber(1, 20),
  grades: Yup.array().of(
    Yup.object({ grade: requiredText(5), minPercentage: wholeNumber(0, 100) }),
  ),
})
