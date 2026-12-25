import { useEffect, useState } from 'react';
import { Award, BookOpen, ClipboardCheck, FolderKanban, GraduationCap, LayoutDashboard, Layers, Users } from 'lucide-react';
import { api } from '../../api/client';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';

export const ADMIN_NAV = [
  { to: '/admin', label: 'Platform Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/courses', label: 'Manage Courses', icon: BookOpen },
  { to: '/admin/users', label: 'Faculty & Students', icon: Users },
  { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
  { to: '/admin/enrollments', label: 'Enrollments', icon: Layers },
  { to: '/admin/results', label: 'Exam Results', icon: ClipboardCheck },
  { to: '/admin/certificates', label: 'Certificates', icon: Award },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  const maxCatCourses = stats ? Math.max(1, ...Object.values(stats.coursesByCategory || { a: 1 })) : 1;
  const maxCatEnr = stats ? Math.max(1, ...Object.values(stats.enrollmentsByCategory || { a: 1 })) : 1;

  return (
    <DashboardLayout title="Admin Console" subtitle="Platform-wide analytics, user governance, and course management" navItems={ADMIN_NAV}>
      {loading ? (
        <LoadingSpinner text="Loading platform analytics..." />
      ) : !stats ? (
        <div className="alert alert-error">Failed to load admin statistics.</div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div><div className="stat-label">Total Students</div><div className="stat-value">{stats.totalStudents}</div></div>
              <div className="stat-icon" style={{ background: '#eff6ff', color: 'var(--indigo)' }}><Users size={22} /></div>
            </div>
            <div className="stat-card">
              <div><div className="stat-label">Total Faculty</div><div className="stat-value">{stats.totalFaculty}</div></div>
              <div className="stat-icon" style={{ background: '#ecfeff', color: 'var(--cyan)' }}><GraduationCap size={22} /></div>
            </div>
            <div className="stat-card">
              <div><div className="stat-label">Total Courses</div><div className="stat-value">{stats.totalCourses}</div></div>
              <div className="stat-icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}><BookOpen size={22} /></div>
            </div>
            <div className="stat-card">
              <div><div className="stat-label">Total Enrollments</div><div className="stat-value">{stats.totalEnrollments}</div></div>
              <div className="stat-icon" style={{ background: '#ecfdf5', color: 'var(--emerald)' }}><Layers size={22} /></div>
            </div>
            <div className="stat-card">
              <div><div className="stat-label">Passed Exams</div><div className="stat-value">{stats.passedExams}/{stats.totalExamAttempts}</div></div>
              <div className="stat-icon" style={{ background: '#fffbeb', color: 'var(--amber)' }}><ClipboardCheck size={22} /></div>
            </div>
            <div className="stat-card">
              <div><div className="stat-label">Certificates Issued</div><div className="stat-value">{stats.totalCertificates}</div></div>
              <div className="stat-icon" style={{ background: '#fef2f2', color: 'var(--rose)' }}><Award size={22} /></div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 22 }}>
            <div className="card card-pad">
              <h3 style={{ fontSize: '1.08rem', color: 'var(--navy)', marginBottom: 18 }}>Courses by Category</h3>
              {Object.entries(stats.coursesByCategory || {}).map(([name, count]) => (
                <div key={name} className="bar-row">
                  <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{name}</span>
                  <div className="bar-track"><div className="bar-fill" style={{ width: `${(count / maxCatCourses) * 100}%` }} /></div>
                  <strong style={{ textAlign: 'right' }}>{count}</strong>
                </div>
              ))}
            </div>

            <div className="card card-pad">
              <h3 style={{ fontSize: '1.08rem', color: 'var(--navy)', marginBottom: 18 }}>Enrollments by Category</h3>
              {Object.entries(stats.enrollmentsByCategory || {}).map(([name, count]) => (
                <div key={name} className="bar-row">
                  <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{name}</span>
                  <div className="bar-track"><div className="bar-fill" style={{ width: `${(count / maxCatEnr) * 100}%`, background: 'linear-gradient(90deg, #10b981, #0ea5e9)' }} /></div>
                  <strong style={{ textAlign: 'right' }}>{count}</strong>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
