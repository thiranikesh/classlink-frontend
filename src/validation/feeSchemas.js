import * as Yup from 'yup'
import { requiredText } from './common'

const isMoney = (value) => /^\d{1,8}(\.\d{1,2})?$/.test(value) && Number(value) > 0
const upTo = (balance) => (value) => !value || !isMoney(value) || Number(value) <= balance

/** An empty amount means that this fee is not paid now. */
export const paymentSchema = (fees) =>
  Yup.object({
    student: Yup.object().nullable().required('validation.chooseStudent'),
    amounts: Yup.object(
      Object.fromEntries(
        fees.map(({ id, balance }) => [
          `fee${id}`,
          Yup.string()
            .trim()
            .test('money', 'validation.amount', (value) => !value || isMoney(value))
            .test('balance', 'validation.aboveBalance', upTo(balance)),
        ]),
      ),
    ),
    reference: Yup.string().when('method', { is: 'BANK_TRANSFER', then: () => requiredText(100) }),
  })

export const waiverSchema = (balance) =>
  Yup.object({
    amount: Yup.string()
      .trim()
      .required('validation.required')
      .test('money', 'validation.amount', (value) => !value || isMoney(value))
      .test('balance', 'validation.aboveBalance', upTo(balance)),
    reason: requiredText(300),
  })

export const voidSchema = Yup.object({ reason: requiredText(300) })
