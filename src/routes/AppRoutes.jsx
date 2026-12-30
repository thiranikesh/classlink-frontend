import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import PublicLayout from '@/components/layout/PublicLayout'
import { useAuth } from '@/hooks/useAuth'
import { ADDRESS_INSTITUTE, HAS_INSTITUTE_ADDRESSES } from '@/lib/address'
import Home from '@/pages/public/Home'
import InstituteApplication from '@/pages/public/InstituteApplication'
import InstituteLogin from '@/pages/public/InstituteLogin'
import Login from '@/pages/public/Login'
import NotFound from '@/pages/public/NotFound'
import SetPassword from '@/pages/public/SetPassword'
import Welcome from '@/pages/shared/Welcome'
import InstituteRedirect from './InstituteRedirect'
import ProtectedRoute from './ProtectedRoute'

// Loaded when first opened, so people do not download pages for other roles.
const ClassDetails = lazy(() => import('@/pages/office/ClassDetails'))
const Classes = lazy(() => import('@/pages/office/Classes'))
const Door = lazy(() => import('@/pages/office/Door'))
const Fees = lazy(() => import('@/pages/office/Fees'))
const Halls = lazy(() => import('@/pages/office/Halls'))
const SmsHistory = lazy(() => import('@/pages/office/SmsHistory'))
const Students = lazy(() => import('@/pages/office/Students'))
const Settings = lazy(() => import('@/pages/owner/Settings'))
const Staff = lazy(() => import('@/pages/owner/Staff'))
const Institutes = lazy(() => import('@/pages/platform/Institutes'))
const ExamDetails = lazy(() => import('@/pages/shared/ExamDetails'))
const Materials = lazy(() => import('@/pages/shared/Materials'))
const Messages = lazy(() => import('@/pages/shared/Messages'))
const MyFees = lazy(() => import('@/pages/shared/MyFees'))
const PrintTest = lazy(() => import('@/pages/shared/PrintTest'))
const ReceiptPage = lazy(() => import('@/pages/shared/ReceiptPage'))
const Results = lazy(() => import('@/pages/shared/Results'))
const TestDetails = lazy(() => import('@/pages/shared/TestDetails'))
const Timetable = lazy(() => import('@/pages/shared/Timetable'))
const AuditLog = lazy(() => import('@/pages/shared/AuditLog'))
const AskQuestion = lazy(() => import('@/pages/student/AskQuestion'))
const MyTests = lazy(() => import('@/pages/student/MyTests'))
const TakeTest = lazy(() => import('@/pages/student/TakeTest'))
const TestReview = lazy(() => import('@/pages/student/TestReview'))
const Progress = lazy(() => import('@/pages/teacher/Progress'))
const StudentProgress = lazy(() => import('@/pages/teacher/StudentProgress'))
const StudentQuestions = lazy(() => import('@/pages/teacher/StudentQuestions'))
const Exams = lazy(() => import('@/pages/teacher/Exams'))

export default function AppRoutes() {
  const { changeLanguage } = useAuth()
  return (
    <Routes>
      <Route element={<PublicLayout onLanguageChange={changeLanguage} />}>
        {ADDRESS_INSTITUTE ? (
          <>
            <Route index element={<Navigate to="/login" replace />} />
            <Route path="login" element={<Login />} />
            <Route path="set-password" element={<SetPassword />} />
          </>
        ) : (
          <>
            <Route index element={<Home />} />
            <Route path="login" element={<InstituteLogin />} />
            <Route path="apply" element={<InstituteApplication />} />
            <Route path="platform/login" element={<Login />} />
          </>
        )}
        <Route path="i/:code/login" element={HAS_INSTITUTE_ADDRESSES ? <InstituteRedirect path="/login" /> : <Login />} />
        <Route path="i/:code/set-password" element={HAS_INSTITUTE_ADDRESSES ? <InstituteRedirect path="/set-password" /> : <SetPassword />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      {!ADDRESS_INSTITUTE && (
        <Route path="platform" element={<ProtectedRoute role="PLATFORM_ADMIN" />}>
          <Route path="institutes" element={<Institutes />} />
        </Route>
      )}
      <Route path="owner" element={<ProtectedRoute role="OWNER" />}>
        <Route index element={<Welcome />} />
        <Route path="door" element={<Door />} />
        <Route path="students" element={<Students />} />
        <Route path="classes" element={<Classes />} />
        <Route path="classes/:id" element={<ClassDetails />} />
        <Route path="halls" element={<Halls />} />
        <Route path="fees" element={<Fees />} />
        <Route path="fees/receipts/:id" element={<ReceiptPage />} />
        <Route path="exams/:id" element={<ExamDetails />} />
        <Route path="tests/:id" element={<TestDetails />} />
        <Route path="tests/:id/print" element={<PrintTest />} />
        <Route path="staff" element={<Staff />} />
        <Route path="messages" element={<Messages />} />
        <Route path="messages/:id" element={<Messages />} />
        <Route path="sms" element={<SmsHistory />} />
        <Route path="audit-log" element={<AuditLog />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="office" element={<ProtectedRoute role="OFFICE" />}>
        <Route index element={<Welcome />} />
        <Route path="door" element={<Door />} />
        <Route path="students" element={<Students />} />
        <Route path="classes" element={<Classes />} />
        <Route path="classes/:id" element={<ClassDetails />} />
        <Route path="halls" element={<Halls />} />
        <Route path="fees" element={<Fees />} />
        <Route path="fees/receipts/:id" element={<ReceiptPage />} />
        <Route path="exams/:id" element={<ExamDetails />} />
        <Route path="tests/:id" element={<TestDetails />} />
        <Route path="tests/:id/print" element={<PrintTest />} />
        <Route path="sms" element={<SmsHistory />} />
        <Route path="audit-log" element={<AuditLog />} />
      </Route>
      <Route path="teacher" element={<ProtectedRoute role="TEACHER" />}>
        <Route index element={<Timetable />} />
        <Route path="exams" element={<Exams />} />
        <Route path="exams/:id" element={<ExamDetails />} />
        <Route path="tests/:id" element={<TestDetails />} />
        <Route path="tests/:id/print" element={<PrintTest />} />
        <Route path="materials" element={<Materials />} />
        <Route path="progress" element={<Progress />} />
        <Route path="progress/:classId/students/:studentId" element={<StudentProgress />} />
        <Route path="questions" element={<StudentQuestions />} />
        <Route path="messages" element={<Messages />} />
        <Route path="messages/new" element={<Messages isNew />} />
        <Route path="messages/:id" element={<Messages />} />
      </Route>
      <Route path="student" element={<ProtectedRoute role="STUDENT" />}>
        <Route index element={<Timetable />} />
        <Route path="tests" element={<MyTests />} />
        <Route path="tests/:id" element={<TakeTest />} />
        <Route path="tests/:id/review" element={<TestReview />} />
        <Route path="results" element={<Results />} />
        <Route path="fees" element={<MyFees />} />
        <Route path="fees/receipts/:id" element={<ReceiptPage />} />
        <Route path="materials" element={<Materials />} />
        <Route path="questions" element={<AskQuestion />} />
      </Route>
      <Route path="parent" element={<ProtectedRoute role="PARENT" />}>
        <Route index element={<Timetable />} />
        <Route path="results" element={<Results />} />
        <Route path="fees" element={<MyFees />} />
        <Route path="fees/receipts/:id" element={<ReceiptPage />} />
        <Route path="messages" element={<Messages />} />
        <Route path="messages/new" element={<Messages isNew />} />
        <Route path="messages/:id" element={<Messages />} />
      </Route>
    </Routes>
  )
}
