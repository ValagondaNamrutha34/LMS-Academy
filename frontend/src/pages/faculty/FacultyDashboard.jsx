import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, ClipboardList, LayoutDashboard, Plus, TrendingUp, Users, Video
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';

export const FACULTY_NAV = [
  { to: '/faculty', label: 'Teaching Studio', icon: LayoutDashboard, end: true },
  { to: '/faculty/courses', label: 'My Courses & Lessons', icon: BookOpen },
  { to: '/faculty/exams', label: 'Quizzes & Exams', icon: ClipboardList },
  { to: '/faculty/students', label: 'Students & Results', icon: Users },
];

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/faculty/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      theme="faculty"
      title="Faculty Teaching Studio"
      subtitle="Curriculum authoring, video lessons, exams & student tracking"
      navItems={FACULTY_NAV}
    >
      {loading ? (
        <LoadingSpinner text="Loading your teaching studio..." />
      ) : !data ? (
        <div className="alert alert-error">Unable to load faculty dashboard.</div>
      ) : (
        <>
          {/* Distinct Faculty Hero Banner */}
          <div className="dash-hero dash-hero-faculty">
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#e9d5ff', marginBottom: 8 }}>
                <BookOpen size={15} /> Faculty Instructor {user?.department ? `• ${user.department}` : ''}
              </div>
              <h1 style={{ fontSize: '1.7rem', color: '#fff', marginBottom: 6 }}>
                Instructor Studio — {user?.fullName || 'Faculty'}
              </h1>
              <p style={{ color: '#ede9fe', fontSize: '0.92rem', maxWidth: 540 }}>
                Managing <strong>{data.assignedCourses}</strong> assigned courses, <strong>{data.totalExams}</strong> exams,
                and tracking <strong>{data.totalStudents}</strong> enrolled students.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/faculty/courses" className="btn btn-lg" style={{ background: '#fff', color: '#6d28d9' }}>
                <Video size={17} /> Manage Lessons
              </Link>
              <Link to="/faculty/exams" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                <Plus size={17} /> Create Exam
              </Link>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div><div className="stat-label">Assigned Courses</div><div className="stat-value">{data.assignedCourses}</div></div>
              <div className="stat-icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}><BookOpen size={22} /></div>
            </div>
            <div className="stat-card">
              <div><div className="stat-label">Enrolled Students</div><div className="stat-value">{data.totalStudents}</div></div>
              <div className="stat-icon" style={{ background: '#fdf4ff', color: '#a21caf' }}><Users size={22} /></div>
            </div>
            <div className="stat-card">
              <div><div className="stat-label">Published Exams</div><div className="stat-value">{data.totalExams}</div></div>
              <div className="stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}><ClipboardList size={22} /></div>
            </div>
            <div className="stat-card">
              <div><div className="stat-label">Exam Pass Rate</div><div className="stat-value">{data.passRate}%</div></div>
              <div className="stat-icon" style={{ background: '#ecfdf5', color: '#059669' }}><TrendingUp size={22} /></div>
            </div>
          </div>

          {/* Faculty Assigned Course Cards */}
          <div className="card card-pad" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: '1.12rem', color: 'var(--navy)' }}>Your Assigned Courses</h3>
              <Link to="/faculty/courses" className="btn btn-sm" style={{ background: '#7c3aed', color: '#fff' }}>Author Content</Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
              {data.courses.map((c) => (
                <div key={c.id} style={{ border: '1px solid #ede9fe', borderRadius: 12, padding: 16, background: '#faf8ff', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge" style={{ background: '#ede9fe', color: '#6d28d9' }}>{c.categoryName}</span>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-light)' }}>{c.difficulty}</span>
                  </div>
                  <h4 style={{ fontSize: '0.98rem', color: 'var(--navy)' }}>{c.title}</h4>
                  <div style={{ display: 'flex', gap: 14, fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    <span><strong>{c.lessonCount}</strong> Lessons</span>
                    <span><strong>{c.enrollmentCount}</strong> Students</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dash-split">
            <div className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ fontSize: '1.08rem', color: 'var(--navy)' }}>Recent Exam Submissions</h3>
                <Link to="/faculty/students" className="btn btn-ghost btn-sm">All Results →</Link>
              </div>
              {data.recentResults.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No student exam submissions yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead><tr><th>Student</th><th>Course</th><th>Score</th><th>Status</th></tr></thead>
                    <tbody>
                      {data.recentResults.slice(0, 7).map((r) => (
                        <tr key={r.id}>
                          <td><strong>{r.studentName}</strong></td>
                          <td>{r.courseTitle}</td>
                          <td>{r.obtainedMarks}/{r.totalMarks} ({r.percentage}%)</td>
                          <td><span className={`badge ${r.passed ? 'badge-green' : 'badge-rose'}`}>{r.passed ? 'Passed' : 'Failed'}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ fontSize: '1.08rem', color: 'var(--navy)' }}>Student Progress Feed</h3>
                <Link to="/faculty/students" className="btn btn-ghost btn-sm">All →</Link>
              </div>
              {(data.recentEnrollments || []).length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No students enrolled in your courses yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {data.recentEnrollments.slice(0, 6).map((enr) => (
                    <div key={enr.id} style={{ paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
                        <strong>{enr.studentName}</strong>
                        <span style={{ color: '#6d28d9', fontWeight: 700 }}>{Math.round(enr.completionPercent)}%</span>
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-light)', marginBottom: 6 }}>{enr.courseTitle}</div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${enr.completionPercent}%`, background: 'linear-gradient(90deg, #7c3aed, #a855f7)' }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
