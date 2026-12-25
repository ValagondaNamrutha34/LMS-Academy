import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import { FACULTY_NAV } from './FacultyDashboard';

export default function FacultyStudentsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/faculty/dashboard')
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Students & Results" subtitle="Monitor enrolled student progress and exam scores" navItems={FACULTY_NAV}>
      {loading ? (
        <LoadingSpinner text="Loading student progress..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card card-pad">
            <h3 style={{ fontSize: '1.1rem', color: 'var(--navy)', marginBottom: 14 }}>Enrolled Students Progress</h3>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Course</th>
                    <th>Progress</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recentEnrollments || []).map((enr) => (
                    <tr key={enr.id}>
                      <td><strong>{enr.studentName}</strong></td>
                      <td>{enr.studentEmail}</td>
                      <td>{enr.courseTitle}</td>
                      <td style={{ minWidth: 150 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="progress-track"><div className={`progress-fill ${enr.completed ? 'done' : ''}`} style={{ width: `${enr.completionPercent}%` }} /></div>
                          <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{Math.round(enr.completionPercent)}%</span>
                        </div>
                      </td>
                      <td><span className={`badge ${enr.completed ? 'badge-green' : 'badge-blue'}`}>{enr.completed ? 'Completed' : 'Learning'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card card-pad">
            <h3 style={{ fontSize: '1.1rem', color: 'var(--navy)', marginBottom: 14 }}>All Exam Results</h3>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Exam</th>
                    <th>Course</th>
                    <th>Marks</th>
                    <th>Percentage</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.recentResults || []).map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.studentName}</strong></td>
                      <td>{r.examTitle}</td>
                      <td>{r.courseTitle}</td>
                      <td>{r.obtainedMarks}/{r.totalMarks}</td>
                      <td>{r.percentage}%</td>
                      <td><span className={`badge ${r.passed ? 'badge-green' : 'badge-rose'}`}>{r.passed ? 'Passed' : 'Failed'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
