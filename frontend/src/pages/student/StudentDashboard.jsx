import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award, BookOpen, CheckCircle2, ClipboardCheck, Download,
  GraduationCap, LayoutDashboard, PlayCircle, TrendingUp
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export const STUDENT_NAV = [
  { to: '/student', label: 'Learning Home', icon: LayoutDashboard, end: true },
  { to: '/student/courses', label: 'My Courses', icon: BookOpen },
  { to: '/student/exams', label: 'Exams & Results', icon: ClipboardCheck },
  { to: '/student/certificates', label: 'Certificates', icon: Award },
];

export default function StudentDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/dashboard')
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const downloadCert = async (cert) => {
    try {
      await api.downloadBlob(`/certificates/${cert.id}/download`, `LMS-Academy-${cert.certificateCode}.pdf`);
      showToast('Certificate PDF downloaded!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const nextCourse = data?.enrollments?.find((e) => !e.completed) || data?.enrollments?.[0];

  return (
    <DashboardLayout
      theme="student"
      title="Student Learning Studio"
      subtitle="Enrollments, lessons, exams, and certificates"
      navItems={STUDENT_NAV}
    >
      {loading ? (
        <LoadingSpinner text="Loading your learning studio..." />
      ) : !data ? (
        <div className="alert alert-error">Unable to load dashboard data.</div>
      ) : (
        <>
          {/* Distinct Student Hero Banner */}
          <div className="dash-hero dash-hero-student">
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#bae6fd', marginBottom: 8 }}>
                <GraduationCap size={15} /> Student Portal {user?.enrollmentNumber ? `• ${user.enrollmentNumber}` : ''}
              </div>
              <h1 style={{ fontSize: '1.7rem', color: '#fff', marginBottom: 6 }}>
                Welcome back, {user?.fullName?.split(' ')[0] || 'Learner'}!
              </h1>
              <p style={{ color: '#dbeafe', fontSize: '0.92rem', maxWidth: 520 }}>
                You have completed <strong>{data.completedCount}</strong> of <strong>{data.enrolledCount}</strong> enrolled courses
                with an average progress of <strong>{data.averageProgress}%</strong>.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {nextCourse && (
                <Link to={`/learn/${nextCourse.courseId}`} className="btn btn-lg" style={{ background: '#fff', color: '#1d4ed8' }}>
                  <PlayCircle size={17} /> {nextCourse.completed ? 'Review Course' : 'Resume Learning'}
                </Link>
              )}
              <Link to="/courses" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}>
                Browse Catalog
              </Link>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div><div className="stat-label">Enrolled Courses</div><div className="stat-value">{data.enrolledCount}</div></div>
              <div className="stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}><BookOpen size={22} /></div>
            </div>
            <div className="stat-card">
              <div><div className="stat-label">Average Progress</div><div className="stat-value">{data.averageProgress}%</div></div>
              <div className="stat-icon" style={{ background: '#ecfeff', color: '#0891b2' }}><TrendingUp size={22} /></div>
            </div>
            <div className="stat-card">
              <div><div className="stat-label">Exams Passed</div><div className="stat-value">{data.examsPassed}/{data.examsTaken}</div></div>
              <div className="stat-icon" style={{ background: '#ecfdf5', color: '#059669' }}><CheckCircle2 size={22} /></div>
            </div>
            <div className="stat-card">
              <div><div className="stat-label">Certificates Earned</div><div className="stat-value">{data.certificatesCount}</div></div>
              <div className="stat-icon" style={{ background: '#fffbeb', color: '#d97706' }}><Award size={22} /></div>
            </div>
          </div>

          <div className="card card-pad" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h3 style={{ fontSize: '1.12rem', color: 'var(--navy)' }}>My Active Courses</h3>
              <Link to="/student/courses" className="btn btn-outline btn-sm">View All ({data.enrolledCount})</Link>
            </div>
            {data.enrollments.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No courses enrolled yet"
                description="Explore 24 courses and start learning with videos, transcripts, and exams."
                action={<Link to="/courses" className="btn btn-primary btn-sm">Browse Catalog</Link>}
              />
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 16 }}>
                {data.enrollments.slice(0, 6).map((enr) => (
                  <div key={enr.id} style={{ border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ height: 112, position: 'relative', background: '#1e293b' }}>
                      <img src={enr.thumbnailUrl} alt={enr.courseTitle} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <span className="course-thumb-badge">{enr.categoryName}</span>
                    </div>
                    <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="badge badge-slate">{enr.difficulty}</span>
                        {enr.completed && <span className="badge badge-green">Completed</span>}
                      </div>
                      <h4 style={{ fontSize: '0.96rem', color: 'var(--navy)' }}>{enr.courseTitle}</h4>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                          <span>Lesson Progress</span><strong>{Math.round(enr.completionPercent)}%</strong>
                        </div>
                        <div className="progress-track">
                          <div className={`progress-fill ${enr.completed ? 'done' : ''}`} style={{ width: `${enr.completionPercent}%` }} />
                        </div>
                      </div>
                      <Link to={`/learn/${enr.courseId}`} className="btn btn-primary btn-sm" style={{ marginTop: 'auto' }}>
                        <PlayCircle size={14} /> {enr.completed ? 'Review Lessons' : 'Continue Learning'}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dash-split">
            <div className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ fontSize: '1.08rem', color: 'var(--navy)' }}>Recent Exam Results</h3>
                <Link to="/student/exams" className="btn btn-ghost btn-sm">All Exams →</Link>
              </div>
              {data.recentResults.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No exams attempted yet. Enroll and test your knowledge!</p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr><th>Exam</th><th>Score</th><th>%</th><th>Result</th></tr>
                    </thead>
                    <tbody>
                      {data.recentResults.slice(0, 6).map((r) => (
                        <tr key={r.id}>
                          <td><strong>{r.courseTitle}</strong><br /><span style={{ fontSize: '0.76rem', color: 'var(--text-light)' }}>{r.examTitle}</span></td>
                          <td>{r.obtainedMarks}/{r.totalMarks}</td>
                          <td><strong>{r.percentage}%</strong></td>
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
                <h3 style={{ fontSize: '1.08rem', color: 'var(--navy)' }}>Certificate Wallet</h3>
                <Link to="/student/certificates" className="btn btn-ghost btn-sm">Manage →</Link>
              </div>
              {data.certificates.length === 0 ? (
                <div style={{ background: 'var(--surface-alt)', borderRadius: 12, padding: 20, textAlign: 'center', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  Complete 100% of a course and pass its exam to unlock PDF certificates here.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {data.certificates.map((cert) => (
                    <div key={cert.id} style={{ padding: 14, borderRadius: 12, border: '1px solid #bfdbfe', background: 'linear-gradient(135deg, #eff6ff, #ffffff)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span className="badge badge-green">Verified</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-light)' }}>{cert.certificateCode}</span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--navy)', marginBottom: 8 }}>{cert.courseTitle}</div>
                      <button type="button" onClick={() => downloadCert(cert)} className="btn btn-primary btn-sm btn-block">
                        <Download size={14} /> Download PDF Certificate
                      </button>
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
