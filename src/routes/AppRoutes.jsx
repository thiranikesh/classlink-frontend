import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import PublicLayout from '@/components/layout/PublicLayout'
import { useAuth } from '@/hooks/useAuth'
import Home from '@/pages/public/Home'
import InstituteApplication from '@/pages/public/InstituteApplication'
import Login from '@/pages/public/Login'
import NotFound from '@/pages/public/NotFound'
import SetPassword from '@/pages/public/SetPassword'
import Welcome from '@/pages/shared/Welcome'
import ProtectedRoute from './ProtectedRoute'

// Loaded when first opened, so people do not download pages for other roles.
const Students = lazy(() => import('@/pages/office/Students'))
const Settings = lazy(() => import('@/pages/owner/Settings'))
const Staff = lazy(() => import('@/pages/owner/Staff'))
const Institutes = lazy(() => import('@/pages/platform/Institutes'))
const AuditLog = lazy(() => import('@/pages/shared/AuditLog'))

export default function AppRoutes() {
  const { changeLanguage } = useAuth()
  return (
    <Routes>
      <Route element={<PublicLayout onLanguageChange={changeLanguage} />}>
        <Route index element={<Home />} />
        <Route path="apply" element={<InstituteApplication />} />
        <Route path="platform/login" element={<Login />} />
        <Route path="i/:code/login" element={<Login />} />
        <Route path="i/:code/set-password" element={<SetPassword />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="platform" element={<ProtectedRoute role="PLATFORM_ADMIN" />}>
        <Route path="institutes" element={<Institutes />} />
      </Route>
      <Route path="owner" element={<ProtectedRoute role="OWNER" />}>
        <Route index element={<Welcome />} />
        <Route path="students" element={<Students />} />
        <Route path="staff" element={<Staff />} />
        <Route path="audit-log" element={<AuditLog />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="office" element={<ProtectedRoute role="OFFICE" />}>
        <Route index element={<Welcome />} />
        <Route path="students" element={<Students />} />
        <Route path="audit-log" element={<AuditLog />} />
      </Route>
      <Route path="teacher" element={<ProtectedRoute role="TEACHER" />}>
        <Route index element={<Welcome />} />
      </Route>
      <Route path="student" element={<ProtectedRoute role="STUDENT" />}>
        <Route index element={<Welcome />} />
      </Route>
      <Route path="parent" element={<ProtectedRoute role="PARENT" />}>
        <Route index element={<Welcome />} />
      </Route>
    </Routes>
  )
}
