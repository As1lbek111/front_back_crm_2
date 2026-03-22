import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import AppLayout from './components/layout/AppLayout'
import LoginPage from './pages/Login'
import Dashboard from './pages/Dashboard'
import UsersPage from './pages/Users'
import TeachersPage from './pages/Teachers'
import StudentsPage from './pages/Students'
import CoursesPage from './pages/Courses'
import RoomsPage from './pages/Rooms'
import GroupsPage from './pages/Groups'
import LessonsPage from './pages/Lessons'
import HomeworkPage from './pages/Homework'
import AttendancePage from './pages/Attendance'

function PrivateRoute({ children }) {
  const { isAuth } = useAuth()
  return isAuth ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { isAuth } = useAuth()
  return isAuth ? <Navigate to="/" replace /> : children
}

function AppRoutes() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: 'Onest, sans-serif',
            fontSize: '13px',
            borderRadius: '8px',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-md)',
          },
          success: { iconTheme: { primary: '#2d7a4f', secondary: '#fff' } },
          error: { iconTheme: { primary: '#c0392b', secondary: '#fff' } },
        }}
      />
      <Routes>
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="teachers" element={<TeachersPage />} />
          <Route path="students" element={<StudentsPage />} />
          <Route path="courses" element={<CoursesPage />} />
          <Route path="rooms" element={<RoomsPage />} />
          <Route path="groups" element={<GroupsPage />} />
          <Route path="lessons" element={<LessonsPage />} />
          <Route path="homework" element={<HomeworkPage />} />
          <Route path="attendance" element={<AttendancePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
