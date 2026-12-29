import i18n from 'i18next'

const SINHALA = /[\u0D80-\u0DFF]/
/** Answers this short fit two in a row. */
const SHORT = 32

/** The printed words follow the language of the questions, not of the person printing. */
const languageOf = (questions) => (questions.some(({ text }) => SINHALA.test(text)) ? 'si' : 'en')

function Heading({ instituteName, test, label, t }) {
  return (
    <header className="border-b-2 border-black pb-3 text-center">
      <p className="text-lg font-bold">{instituteName}</p>
      <p className="text-sm">{test.className}</p>
      <h1 className="mt-2 text-xl font-bold wrap-anywhere">{test.title}</h1>
      {label && <p className="mt-1 font-semibold">{label}</p>}
      <p className="mt-2 flex justify-between text-sm">
        <span>{t('print.time', { minutes: test.minutes })}</span>
        <span>{t('print.total', { marks: test.totalMarks })}</span>
      </p>
    </header>
  )
}

/** A question paper for students. It never contains the correct answers. */
export function QuestionPaper({ instituteName, test, questions }) {
  const language = languageOf(questions)
  const t = i18n.getFixedT(language)
  return (
    <article lang={language} className="text-black">
      <Heading instituteName={instituteName} test={test} t={t} />
      <div className="my-5 grid grid-cols-[3fr_2fr] gap-6 text-sm">
        {['name', 'studentNo'].map((field) => (
          <p key={field} className="flex items-end gap-2">
            {t(`print.${field}`)}
            <span className="h-6 flex-1 border-b border-dotted border-black" />
          </p>
        ))}
      </div>
      <p className="mb-5 text-sm font-medium">{t('print.instruction')}</p>
      <ol className="space-y-5">
        {questions.map(({ id, text, options, marks }, i) => (
          <li key={id} className="flex break-inside-avoid gap-3">
            <span className="w-7 shrink-0 text-right font-semibold tabular-nums">{i + 1}.</span>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-4">
                <p className="min-w-0 wrap-anywhere whitespace-pre-line">{text}</p>
                <span className="shrink-0 text-sm">{t('print.marks', { marks })}</span>
              </div>
              <ol className={options.every((option) => option.length <= SHORT) ? 'mt-2 grid gap-x-6 gap-y-1.5 sm:grid-cols-2 print:grid-cols-2' : 'mt-2 space-y-1.5'}>
                {options.map((option, place) => (
                  <li key={place} className="flex gap-2">
                    <span className="shrink-0 tabular-nums">({place + 1})</span>
                    <span className="min-w-0 wrap-anywhere">{option}</span>
                  </li>
                ))}
              </ol>
            </div>
          </li>
        ))}
      </ol>
    </article>
  )
}

/** The correct answers, for the teacher. */
export function AnswerSheet({ instituteName, test, questions }) {
  const language = languageOf(questions)
  const t = i18n.getFixedT(language)
  return (
    <article lang={language} className="text-black">
      <Heading instituteName={instituteName} test={test} label={t('print.answersTitle')} t={t} />
      <table className="mt-5 w-full text-left text-sm">
        <thead>
          <tr className="border-b border-black">
            {['question', 'answer', 'explanation', 'marksHeader'].map((name) => (
              <th key={name} scope="col" className="py-2 pr-3 align-bottom">
                {t(`print.${name}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {questions.map(({ id, options, correctOption, explanation, marks }, i) => (
            <tr key={id} className="break-inside-avoid border-b border-gray-400 align-top">
              <td className="py-2 pr-3 tabular-nums">{i + 1}</td>
              <td className="py-2 pr-3 font-medium wrap-anywhere">
                ({correctOption + 1}) {options[correctOption]}
              </td>
              <td className="py-2 pr-3 wrap-anywhere whitespace-pre-line">{explanation}</td>
              <td className="py-2 tabular-nums">{marks}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  )
}
