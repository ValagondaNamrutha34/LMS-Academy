import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award, BookOpen, ClipboardCheck, FolderKanban, GraduationCap,
  LayoutDashboard, Layers, ShieldCheck, Users
} from 'lucide-react';
import { api } from '../../api/client';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';

export const ADMIN_NAV = [
  { to: '/admin', label: 'Command Center', icon: LayoutDashboard, end: true },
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
    <DashboardLayout
      theme="admin"
      title="Admin Command Center"
      subtitle="Platform analytics, governance, users & credential audits"
      navItems={ADMIN_NAV}
    >
      {loading ? (
        <LoadingSpinner text="Loading executive analytics..." />
      ) : !stats ? (
        <div className="alert alert-error">Failed to load admin statistics.</div>
      ) : (
        <>
          {/* Distinct Admin Executive Hero Banner */}
          <div className="dash-hero dash-hero-admin">
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#fcd34d', marginBottom: 8 }}>
                <ShieldCheck size={15} /> System Administrator • Live MySQL Analytics
              </div>
              <h1 style={{ fontSize: '1.7rem', color: '#fff', marginBottom: 6 }}>
                Executive Command Center
              </h1>
              <p style={{ color: '#cbd5e1', fontSize: '0.92rem', maxWidth: 560 }}>
                Overseeing <strong>{stats.totalCourses}</strong> courses across <strong>{stats.totalCategories}</strong> categories,
                <strong> {stats.totalStudents}</strong> students, <strong>{stats.totalFaculty}</strong> faculty, and <strong>{stats.totalCertificates}</strong> issued certificates.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/admin/courses" className="btn btn-lg" style={{ background: '#f59e0b', color: '#0f172a', fontWeight: 700 }}>
                <BookOpen size={17} /> Manage Courses
              </Link>
              <Link to="/admin/users" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>
                <Users size={17} /> Manage Users
              </Link>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card" style={{ borderTop: '3px solid #2563eb' }}>
              <div><div className="stat-label">Total Students</div><div className="stat-value">{stats.totalStudents}</div></div>
              <div className="stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}><Users size={22} /></div>
            </div>
            <div className="stat-card" style={{ borderTop: '3px solid #7c3aed' }}>
              <div><div className="stat-label">Total Faculty</div><div className="stat-value">{stats.totalFaculty}</div></div>
              <div className="stat-icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}><GraduationCap size={22} /></div>
            </div>
            <div className="stat-card" style={{ borderTop: '3px solid #0891b2' }}>
              <div><div className="stat-label">Total Courses</div><div className="stat-value">{stats.totalCourses}</div></div>
              <div className="stat-icon" style={{ background: '#ecfeff', color: '#0891b2' }}><BookOpen size={22} /></div>
            </div>
            <div className="stat-card" style={{ borderTop: '3px solid #10b981' }}>
              <div><div className="stat-label">Enrollments</div><div className="stat-value">{stats.totalEnrollments}</div></div>
              <div className="stat-icon" style={{ background: '#ecfdf5', color: '#059669' }}><Layers size={22} /></div>
            </div>
            <div className="stat-card" style={{ borderTop: '3px solid #f59e0b' }}>
              <div><div className="stat-label">Exams Passed</div><div className="stat-value">{stats.passedExams}/{stats.totalExamAttempts}</div></div>
              <div className="stat-icon" style={{ background: '#fffbeb', color: '#d97706' }}><ClipboardCheck size={22} /></div>
            </div>
            <div className="stat-card" style={{ borderTop: '3px solid #ef4444' }}>
              <div><div className="stat-label">Certificates Issued</div><div className="stat-value">{stats.totalCertificates}</div></div>
              <div className="stat-icon" style={{ background: '#fef2f2', color: '#dc2626' }}><Award size={22} /></div>
            </div>
          </div>

          {/* Admin Quick Governance Links */}
          <div className="card card-pad" style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: '1.05rem', color: 'var(--navy)', marginBottom: 14 }}>Quick Governance Actions</h3>
            <div className="quick-action-grid">
              <Link to="/admin/courses" className="quick-action-card"><BookOpen size={18} color="#d97706" /> Add / Edit Courses</Link>
              <Link to="/admin/users" className="quick-action-card"><Users size={18} color="#2563eb" /> Faculty &amp; Students</Link>
              <Link to="/admin/categories" className="quick-action-card"><FolderKanban size={18} color="#7c3aed" /> Manage Categories</Link>
              <Link to="/admin/enrollments" className="quick-action-card"><Layers size={18} color="#059669" /> View Enrollments</Link>
              <Link to="/admin/results" className="quick-action-card"><ClipboardCheck size={18} color="#0891b2" /> Monitor Exams</Link>
              <Link to="/admin/certificates" className="quick-action-card"><Award size={18} color="#dc2626" /> Audit Certificates</Link>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 22 }}>
            <div className="card card-pad">
              <h3 style={{ fontSize: '1.08rem', color: 'var(--navy)', marginBottom: 18 }}>Courses by Category</h3>
              {Object.entries(stats.coursesByCategory || {}).map(([name, count]) => (
                <div key={name} className="bar-row">
                  <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{name}</span>
                  <div className="bar-track"><div className="bar-fill" style={{ width: `${(count / maxCatCourses) * 100}%`, background: 'linear-gradient(90deg, #0f172a, #d97706)' }} /></div>
                  <strong style={{ textAlign: 'right' }}>{count}</strong>
                </div>
              ))}
            </div>

            <div className="card card-pad">
              <h3 style={{ fontSize: '1.08rem', color: 'var(--navy)', marginBottom: 18 }}>Enrollments by Category</h3>
              {Object.entries(stats.enrollmentsByCategory || {}).map(([name, count]) => (
                <div key={name} className="bar-row">
                  <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{name}</span>
                  <div className="bar-track"><div className="bar-fill" style={{ width: `${(count / maxCatEnr) * 100}%`, background: 'linear-gradient(90deg, #10b981, #f59e0b)' }} /></div>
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
