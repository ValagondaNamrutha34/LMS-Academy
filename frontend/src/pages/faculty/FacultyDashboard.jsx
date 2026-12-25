import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ClipboardList, LayoutDashboard, Users, TrendingUp } from 'lucide-react';
import { api } from '../../api/client';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';

export const FACULTY_NAV = [
  { to: '/faculty', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/faculty/courses', label: 'My Courses & Lessons', icon: BookOpen },
  { to: '/faculty/exams', label: 'Quizzes & Exams', icon: ClipboardList },
  { to: '/faculty/students', label: 'Students & Results', icon: Users },
];

export default function FacultyDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/faculty/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Faculty Dashboard" subtitle="Manage assigned courses, lessons, exams, and student progress" navItems={FACULTY_NAV}>
      {loading ? (
        <LoadingSpinner text="Loading faculty dashboard..." />
      ) : !data ? (
        <div className="alert alert-error">Unable to load faculty dashboard.</div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div>
                <div className="stat-label">Assigned Courses</div>
                <div className="stat-value">{data.assignedCourses}</div>
              </div>
              <div className="stat-icon" style={{ background: '#eff6ff', color: 'var(--indigo)' }}><BookOpen size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Enrolled Students</div>
                <div className="stat-value">{data.totalStudents}</div>
              </div>
              <div className="stat-icon" style={{ background: '#ecfeff', color: 'var(--cyan)' }}><Users size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Active Exams</div>
                <div className="stat-value">{data.totalExams}</div>
              </div>
              <div className="stat-icon" style={{ background: '#fffbeb', color: 'var(--amber)' }}><ClipboardList size={22} /></div>
            </div>
            <div className="stat-card">
              <div>
                <div className="stat-label">Exam Pass Rate</div>
                <div className="stat-value">{data.passRate}%</div>
              </div>
              <div className="stat-icon" style={{ background: '#ecfdf5', color: 'var(--emerald)' }}><TrendingUp size={22} /></div>
            </div>
          </div>

          <div className="card card-pad" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--navy)' }}>Assigned Courses</h3>
              <Link to="/faculty/courses" className="btn btn-primary btn-sm">Manage Content</Link>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Category</th>
                    <th>Difficulty</th>
                    <th>Lessons</th>
                    <th>Enrolled</th>
                  </tr>
                </thead>
                <tbody>
                  {data.courses.map((c) => (
                    <tr key={c.id}>
                      <td><strong>{c.title}</strong></td>
                      <td><span className="badge badge-blue">{c.categoryName}</span></td>
                      <td>{c.difficulty}</td>
                      <td>{c.lessonCount}</td>
                      <td>{c.enrollmentCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card card-pad">
            <h3 style={{ fontSize: '1.1rem', color: 'var(--navy)', marginBottom: 14 }}>Recent Student Exam Submissions</h3>
            {data.recentResults.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No student submissions yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Course</th>
                      <th>Exam</th>
                      <th>Score</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentResults.slice(0, 8).map((r) => (
                      <tr key={r.id}>
                        <td><strong>{r.studentName}</strong></td>
                        <td>{r.courseTitle}</td>
                        <td>{r.examTitle}</td>
                        <td>{r.obtainedMarks}/{r.totalMarks} ({r.percentage}%)</td>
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
