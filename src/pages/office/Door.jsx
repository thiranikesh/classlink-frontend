import { ScanLine } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import EmptyState from '@/components/common/EmptyState'
import FormError from '@/components/common/FormError'
import Notice from '@/components/common/Notice'
import PageHeader from '@/components/common/PageHeader'
import TapCard from '@/components/common/TapCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useTap, useUnmarkedClasses } from '@/hooks/useAttendance'
import { errorMessage } from '@/lib/errors'
import { formatLocal, formatTime } from '@/lib/format'
import AttendanceDialog from '@/pages/shared/AttendanceDialog'
import LetInDialog from './LetInDialog'

const SHOWN = 8

/** Attendance was probably not taken for these, so nobody was marked absent (ATT-8). */
function UnmarkedClasses({ onShow }) {
  const { t } = useTranslation()
  const { data } = useUnmarkedClasses()
  if (!data?.length) return null
  return (
    <div className="mb-5">
      <Notice>
        <p className="font-medium">{t('door.unmarked')}</p>
        <ul className="mt-1">
          {data.map((item) => (
            <li key={item.sessionId}>
              <button type="button" className="text-left underline underline-offset-4 wrap-anywhere" onClick={() => onShow(item.sessionId)}>
                {item.className} · {formatLocal(item.startsAt)}
              </button>
            </li>
          ))}
        </ul>
      </Notice>
    </div>
  )
}

/**
 * Marks students as they come and go (ATT-1). A card reader types the number and presses Enter, so the field keeps
 * the focus and the page is ready for the next student without a click.
 */
export default function Door() {
  const { t } = useTranslation()
  const { mutateAsync: send } = useTap()
  const input = useRef(null)
  const lastTap = useRef(0)
  const [code, setCode] = useState('')
  const [tap, setTap] = useState(null)
  const [error, setError] = useState(null)
  const [recent, setRecent] = useState([])
  const [shownClass, setShownClass] = useState(null)
  const [lettingIn, setLettingIn] = useState(null)

  const mark = async (values) => {
    const number = ++lastTap.current
    // Two students may tap one after the other. The answer shown is always the one to the last tap.
    const show = (result, failure) => {
      if (number !== lastTap.current) return
      setTap(result)
      setError(failure)
    }
    input.current?.focus()
    try {
      const result = await send(values)
      show({ ...result, code: values.code }, null)
      if (['ARRIVED', 'LEFT'].includes(result.result)) setRecent((before) => [{ ...result, number }, ...before].slice(0, SHOWN))
    } catch (failure) {
      show(null, errorMessage(failure, t))
    }
  }
  const submit = (event) => {
    event.preventDefault()
    if (!code.trim()) return
    setCode('')
    mark({ code: code.trim() })
  }
  return (
    <>
      <PageHeader title={t('nav.door')} description={t('door.text')} />
      <UnmarkedClasses onShow={setShownClass} />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <form onSubmit={submit} className="rounded-2xl border bg-card p-5 shadow-sm">
            <label htmlFor="door-code" className="text-sm font-medium">
              {t('door.code')}
            </label>
            <div className="mt-2 flex flex-wrap gap-3 sm:flex-nowrap">
              <Input
                id="door-code"
                ref={input}
                autoFocus
                autoComplete="off"
                spellCheck={false}
                maxLength={100}
                value={code}
                onChange={(event) => setCode(event.target.value)}
                aria-describedby="door-hint"
                className="h-12 bg-background text-lg md:text-lg"
              />
              <Button type="submit" size="lg" className="h-12 max-sm:w-full">
                <ScanLine aria-hidden />
                {t('door.mark')}
              </Button>
            </div>
            <p id="door-hint" className="mt-2 text-xs text-muted-foreground">
              {t('door.hint')}
            </p>
          </form>
          <FormError message={error} />
          <div role="status">
            {tap ? (
              <TapCard tap={tap} onChoose={(sessionId) => mark({ code: tap.code, sessionId })} onShowClass={setShownClass} onLetIn={() => setLettingIn(tap)} />
            ) : (
              !error && (
                <div className="rounded-2xl border border-dashed">
                  <EmptyState icon={ScanLine} title={t('door.ready')} description={t('door.readyText')} />
                </div>
              )
            )}
          </div>
        </div>
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold">{t('door.recent')}</h2>
          {recent.length ? (
            <ul className="mt-3 divide-y text-sm">
              {recent.map((item) => (
                <li key={item.number} className="py-2">
                  <p className="font-medium wrap-anywhere">{item.studentName}</p>
                  <p className="text-xs text-muted-foreground">
                    {t(item.result === 'LEFT' ? 'door.left' : 'door.arrived', { time: formatTime((item.leftAt ?? item.arrivedAt).slice(11)) })} · {item.session.className}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">{t('door.noRecent')}</p>
          )}
        </section>
      </div>
      {lettingIn && (
        <LetInDialog
          tap={lettingIn}
          onDone={() => {
            setLettingIn(null)
            mark({ code: lettingIn.code, sessionId: lettingIn.session?.id })
          }}
          onClose={() => setLettingIn(null)}
        />
      )}
      {shownClass && <AttendanceDialog sessionId={shownClass} onClose={() => setShownClass(null)} />}
    </>
  )
}
