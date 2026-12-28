import { Building2, GraduationCap, History, LayoutDashboard, Settings, UsersRound } from 'lucide-react'

export const HOME = {
  PLATFORM_ADMIN: '/platform/institutes',
  OWNER: '/owner',
  OFFICE: '/office',
  TEACHER: '/teacher',
  STUDENT: '/student',
  PARENT: '/parent',
}

const home = (to) => ({ to, label: 'nav.home', icon: LayoutDashboard, end: true })

export const NAVIGATION = {
  PLATFORM_ADMIN: [{ to: '/platform/institutes', label: 'nav.institutes', icon: Building2 }],
  OWNER: [
    home('/owner'),
    { to: '/owner/students', label: 'nav.students', icon: GraduationCap },
    { to: '/owner/staff', label: 'nav.staff', icon: UsersRound },
    { to: '/owner/audit-log', label: 'nav.auditLog', icon: History },
    { to: '/owner/settings', label: 'nav.settings', icon: Settings },
  ],
  OFFICE: [
    home('/office'),
    { to: '/office/students', label: 'nav.students', icon: GraduationCap },
    { to: '/office/audit-log', label: 'nav.auditLog', icon: History },
  ],
  TEACHER: [home('/teacher')],
  STUDENT: [home('/student')],
  PARENT: [home('/parent')],
}

/** Where to log in again. Each institute has its own login address. */
export function loginPath(instituteCode) {
  return instituteCode ? `/i/${instituteCode}/login` : '/platform/login'
}

const LAST_LOGIN = 'classlink.lastLogin'

export function rememberLogin(instituteCode) {
  localStorage.setItem(LAST_LOGIN, loginPath(instituteCode))
}

/** Where to send someone whose login has ended. */
export function lastLoginPath() {
  return localStorage.getItem(LAST_LOGIN) ?? '/'
}
