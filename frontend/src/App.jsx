import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CertificateVerifyPage from './pages/CertificateVerifyPage';
import LearnPage from './pages/LearnPage';
import ExamPage from './pages/ExamPage';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentCoursesPage from './pages/student/StudentCoursesPage';
import StudentExamsPage from './pages/student/StudentExamsPage';
import StudentCertificatesPage from './pages/student/StudentCertificatesPage';

import FacultyDashboard from './pages/faculty/FacultyDashboard';
import FacultyCourseManagePage from './pages/faculty/FacultyCourseManagePage';
import FacultyExamsPage from './pages/faculty/FacultyExamsPage';
import FacultyStudentsPage from './pages/faculty/FacultyStudentsPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCoursesPage from './pages/admin/AdminCoursesPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import {
  AdminEnrollmentsPage,
  AdminResultsPage,
  AdminCertificatesPage,
} from './pages/admin/AdminMonitoringPages';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public */}
            <Route path="/" element={<HomePage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/:id" element={<CourseDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/certificates" element={<CertificateVerifyPage />} />
            <Route path="/verify-certificate" element={<CertificateVerifyPage />} />

            {/* Student Protected */}
            <Route path="/student" element={<ProtectedRoute allowedRoles={['ROLE_STUDENT']}><StudentDashboard /></ProtectedRoute>} />
            <Route path="/student/courses" element={<ProtectedRoute allowedRoles={['ROLE_STUDENT']}><StudentCoursesPage /></ProtectedRoute>} />
            <Route path="/student/exams" element={<ProtectedRoute allowedRoles={['ROLE_STUDENT']}><StudentExamsPage /></ProtectedRoute>} />
            <Route path="/student/certificates" element={<ProtectedRoute allowedRoles={['ROLE_STUDENT']}><StudentCertificatesPage /></ProtectedRoute>} />
            <Route path="/learn/:courseId" element={<ProtectedRoute allowedRoles={['ROLE_STUDENT']}><LearnPage /></ProtectedRoute>} />
            <Route path="/exams/:examId" element={<ProtectedRoute allowedRoles={['ROLE_STUDENT']}><ExamPage /></ProtectedRoute>} />

            {/* Faculty Protected */}
            <Route path="/faculty" element={<ProtectedRoute allowedRoles={['ROLE_FACULTY', 'ROLE_ADMIN']}><FacultyDashboard /></ProtectedRoute>} />
            <Route path="/faculty/courses" element={<ProtectedRoute allowedRoles={['ROLE_FACULTY', 'ROLE_ADMIN']}><FacultyCourseManagePage /></ProtectedRoute>} />
            <Route path="/faculty/exams" element={<ProtectedRoute allowedRoles={['ROLE_FACULTY', 'ROLE_ADMIN']}><FacultyExamsPage /></ProtectedRoute>} />
            <Route path="/faculty/students" element={<ProtectedRoute allowedRoles={['ROLE_FACULTY', 'ROLE_ADMIN']}><FacultyStudentsPage /></ProtectedRoute>} />

            {/* Admin Protected */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/courses" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']}><AdminCoursesPage /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']}><AdminUsersPage /></ProtectedRoute>} />
            <Route path="/admin/categories" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']}><AdminCategoriesPage /></ProtectedRoute>} />
            <Route path="/admin/enrollments" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']}><AdminEnrollmentsPage /></ProtectedRoute>} />
            <Route path="/admin/results" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']}><AdminResultsPage /></ProtectedRoute>} />
            <Route path="/admin/certificates" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']}><AdminCertificatesPage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
