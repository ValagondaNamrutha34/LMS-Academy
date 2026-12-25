import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, PlayCircle, Award } from 'lucide-react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { STUDENT_NAV } from './StudentDashboard';

export default function StudentCoursesPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    api.get('/student/enrollments')
      .then(setEnrollments)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const claimCert = async (courseId) => {
    try {
      const c = await api.post(`/certificates/generate/${courseId}`);
      showToast(`Certificate issued: ${c.certificateCode}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <DashboardLayout title="My Courses" subtitle="All courses you are currently enrolled in" navItems={STUDENT_NAV}>
      {loading ? (
        <LoadingSpinner text="Loading enrolled courses..." />
      ) : enrollments.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="You have not enrolled in any courses yet"
          description="Browse the full catalog and start learning right away."
          action={<Link to="/courses" className="btn btn-primary">Explore Courses</Link>}
        />
      ) : (
        <div className="courses-grid">
          {enrollments.map((enr) => (
            <div key={enr.id} className="course-card">
              <div className="course-thumb">
                <img src={enr.thumbnailUrl} alt={enr.courseTitle} />
                <span className="course-thumb-badge">{enr.categoryName}</span>
              </div>
              <div className="course-body">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="badge badge-slate">{enr.difficulty}</span>
                  {enr.completed ? <span className="badge badge-green">Completed</span> : <span className="badge badge-blue">In Progress</span>}
                </div>
                <h3 className="course-title">{enr.courseTitle}</h3>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Instructor: {enr.facultyName}</div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                    <span>Completion</span><strong>{Math.round(enr.completionPercent)}%</strong>
                  </div>
                  <div className="progress-track">
                    <div className={`progress-fill ${enr.completed ? 'done' : ''}`} style={{ width: `${enr.completionPercent}%` }} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 8 }}>
                  <Link to={`/learn/${enr.courseId}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                    <PlayCircle size={15} /> {enr.completed ? 'Review' : 'Resume'}
                  </Link>
                  {enr.completed && (
                    <button type="button" onClick={() => claimCert(enr.courseId)} className="btn btn-success btn-sm">
                      <Award size={15} /> Cert
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
