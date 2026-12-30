import { BookOpen, Building2, CalendarDays, ChartLine, ClipboardList, DoorOpen, FolderOpen, GraduationCap, History, LayoutDashboard, ListChecks, MessageCircleQuestion, MessageSquareText, MessagesSquare, ScanLine, Settings, UsersRound, Wallet } from 'lucide-react'
import { ADDRESS_INSTITUTE } from '@/lib/address'

export const HOME = {
  PLATFORM_ADMIN: '/platform/institutes',
  OWNER: '/owner',
  OFFICE: '/office',
  TEACHER: '/teacher',
  STUDENT: '/student',
  PARENT: '/parent',
}

const home = (to) => ({ to, label: 'nav.home', icon: LayoutDashboard, end: true })
/** Their first page is the timetable. */
const timetable = (to) => ({ to, label: 'nav.timetable', icon: CalendarDays, end: true })
const materials = (to) => ({ to, label: 'nav.materials', icon: FolderOpen })
const results = (to) => ({ to, label: 'nav.results', icon: ClipboardList })
const door = (to) => ({ to, label: 'nav.door', icon: ScanLine })
const fees = (to) => ({ to, label: 'nav.fees', icon: Wallet })
const sms = (to) => ({ to, label: 'nav.sms', icon: MessageSquareText })
/** The number of unread messages is added to this one. */
export const MESSAGES = 'nav.messages'
const messages = (to) => ({ to, label: MESSAGES, icon: MessagesSquare })

export const NAVIGATION = {
  PLATFORM_ADMIN: [{ to: '/platform/institutes', label: 'nav.institutes', icon: Building2 }],
  OWNER: [
    home('/owner'),
    door('/owner/door'),
    { to: '/owner/students', label: 'nav.students', icon: GraduationCap },
    { to: '/owner/classes', label: 'nav.classes', icon: BookOpen },
    { to: '/owner/halls', label: 'nav.halls', icon: DoorOpen },
    fees('/owner/fees'),
    { to: '/owner/staff', label: 'nav.staff', icon: UsersRound },
    messages('/owner/messages'),
    sms('/owner/sms'),
    { to: '/owner/audit-log', label: 'nav.auditLog', icon: History },
    { to: '/owner/settings', label: 'nav.settings', icon: Settings },
  ],
  OFFICE: [
    home('/office'),
    door('/office/door'),
    { to: '/office/students', label: 'nav.students', icon: GraduationCap },
    { to: '/office/classes', label: 'nav.classes', icon: BookOpen },
    { to: '/office/halls', label: 'nav.halls', icon: DoorOpen },
    fees('/office/fees'),
    sms('/office/sms'),
    { to: '/office/audit-log', label: 'nav.auditLog', icon: History },
  ],
  TEACHER: [timetable('/teacher'), { to: '/teacher/exams', label: 'nav.exams', icon: ClipboardList }, { to: '/teacher/progress', label: 'nav.progress', icon: ChartLine }, materials('/teacher/materials'), { to: '/teacher/questions', label: 'nav.questions', icon: MessageCircleQuestion }, messages('/teacher/messages')],
  STUDENT: [timetable('/student'), { to: '/student/tests', label: 'nav.tests', icon: ListChecks }, results('/student/results'), fees('/student/fees'), materials('/student/materials'), { to: '/student/questions', label: 'nav.ask', icon: MessageCircleQuestion }],
  PARENT: [timetable('/parent'), results('/parent/results'), fees('/parent/fees'), messages('/parent/messages')],
}

/** Where to log in again. On an institute's own address the path needs no code. */
export function loginPath(instituteCode) {
  if (!instituteCode) return '/platform/login'
  return instituteCode === ADDRESS_INSTITUTE ? '/login' : `/i/${instituteCode}/login`
}

export function setPasswordPath(instituteCode) {
  return instituteCode === ADDRESS_INSTITUTE ? '/set-password' : `/i/${instituteCode}/set-password`
}

const LAST_LOGIN = 'classlink.lastLogin'

export function rememberLogin(instituteCode) {
  localStorage.setItem(LAST_LOGIN, loginPath(instituteCode))
}

/** Where to send someone whose login has ended. */
export function lastLoginPath() {
  return localStorage.getItem(LAST_LOGIN) ?? '/'
}
