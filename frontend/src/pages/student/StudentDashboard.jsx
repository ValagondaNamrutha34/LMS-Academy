import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, CheckCircle2, ClipboardCheck, LayoutDashboard, PlayCircle, TrendingUp } from 'lucide-react';
import { api } from '../../api/client';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export const STUDENT_NAV = [
  { to: '/student', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/student/courses', label: 'My Courses', icon: BookOpen },
  { to: '/student/exams', label: 'Exams & Results', icon: ClipboardCheck },
  { to: '/student/certificates', label: 'Certificates', icon: Award },
];

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Student Dashboard" subtitle="Track your courses, progress, exams, and certificates" navItems={STUDENT_NAV}>
      {loading ? (
        <LoadingSpinner text="Loading your dashboard..." />
      ) : !data ? (
        <div className="alert alert-error">Unable to load dashboard data.</div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Enrolled Courses</div>
                <div className="stat-value">{data.enrolledCount}</div>
              </div>
              <div className="stat-icon" style={{ background: '#eff6ff', color: 'var(--indigo)' }}><BookOpen size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Avg Completion</div>
                <div className="stat-value">{data.averageProgress}%</div>
              </div>
              <div className="stat-icon" style={{ background: '#ecfeff', color: 'var(--cyan)' }}><TrendingUp size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Exams Passed</div>
                <div className="stat-value">{data.examsPassed}/{data.examsTaken}</div>
              </div>
              <div className="stat-icon" style={{ background: '#ecfdf5', color: 'var(--emerald)' }}><CheckCircle2 size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Certificates Earned</div>
                <div className="stat-value">{data.certificatesCount}</div>
              </div>
              <div className="stat-icon" style={{ background: '#fffbeb', color: 'var(--amber)' }}><Award size={22} /></div>
            </div>
          </div>

          <div className="card card-pad" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontSize: '1.12rem', color: 'var(--navy)' }}>Continue Learning</h3>
              <Link to="/courses" className="btn btn-outline btn-sm">Browse More Courses</Link>
            </div>
            {data.enrollments.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No courses enrolled yet"
                description="Explore our catalog of 24 courses and start learning today."
                action={<Link to="/courses" className="btn btn-primary btn-sm">Browse Catalog</Link>}
              />
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                {data.enrollments.slice(0, 6).map((enr) => (
                  <div key={enr.id} style={{ border: '1px solid var(--border)', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <span className="badge badge-blue">{enr.categoryName}</span>
                      {enr.completed && <span className="badge badge-green">Completed</span>}
                    </div>
                    <h4 style={{ fontSize: '1rem', color: 'var(--navy)' }}>{enr.courseTitle}</h4>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                        <span>Progress</span><strong>{Math.round(enr.completionPercent)}%</strong>
                      </div>
                      <div className="progress-track">
                        <div className={`progress-fill ${enr.completed ? 'done' : ''}`} style={{ width: `${enr.completionPercent}%` }} />
                      </div>
                    </div>
                    <Link to={`/learn/${enr.courseId}`} className="btn btn-primary btn-sm" style={{ marginTop: 4 }}>
                      <PlayCircle size={15} /> {enr.completed ? 'Review Course' : 'Continue Learning'}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card card-pad">
            <h3 style={{ fontSize: '1.12rem', color: 'var(--navy)', marginBottom: 14 }}>Recent Exam Results</h3>
            {data.recentResults.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No exams attempted yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Exam</th>
                      <th>Course</th>
                      <th>Score</th>
                      <th>Percentage</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentResults.map((r) => (
                      <tr key={r.id}>
                        <td><strong>{r.examTitle}</strong></td>
                        <td>{r.courseTitle}</td>
                        <td>{r.obtainedMarks}/{r.totalMarks}</td>
                        <td>{r.percentage}%</td>
                        <td><span className={`badge ${r.passed ? 'badge-green' : 'badge-rose'}`}>{r.passed ? 'Passed' : 'Failed'}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
