import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import { ADMIN_NAV } from './AdminDashboard';

export function AdminEnrollmentsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/admin/enrollments').then(setRows).finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Course Enrollments" subtitle="Monitor all student enrollments and completion rates" navItems={ADMIN_NAV}>
      {loading ? <LoadingSpinner /> : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Student</th><th>Course</th><th>Category</th><th>Progress</th><th>Status</th><th>Enrolled</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.studentName}</strong><br /><span style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{r.studentEmail}</span></td>
                    <td>{r.courseTitle}</td>
                    <td><span className="badge badge-blue">{r.categoryName}</span></td>
                    <td>{Math.round(r.completionPercent)}%</td>
                    <td><span className={`badge ${r.completed ? 'badge-green' : 'badge-slate'}`}>{r.completed ? 'Completed' : 'In Progress'}</span></td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>{new Date(r.enrolledAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export function AdminResultsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/admin/results').then(setRows).finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Exam Results" subtitle="Platform-wide examination scores and pass/fail monitoring" navItems={ADMIN_NAV}>
      {loading ? <LoadingSpinner /> : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Student</th><th>Course</th><th>Exam</th><th>Score</th><th>%</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.studentName}</strong></td>
                    <td>{r.courseTitle}</td>
                    <td>{r.examTitle}</td>
                    <td>{r.obtainedMarks}/{r.totalMarks}</td>
                    <td>{r.percentage}%</td>
                    <td><span className={`badge ${r.passed ? 'badge-green' : 'badge-rose'}`}>{r.passed ? 'Passed' : 'Failed'}</span></td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>{new Date(r.evaluatedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export function AdminCertificatesPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();
  useEffect(() => {
    api.get('/admin/certificates').then(setRows).finally(() => setLoading(false));
  }, []);

  const download = async (c) => {
    try {
      await api.downloadBlob(`/certificates/${c.id}/download`, `LMS-Academy-${c.certificateCode}.pdf`);
      showToast('Certificate PDF downloaded!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <DashboardLayout title="Issued Certificates" subtitle="Audit and download all LMS Academy completion certificates" navItems={ADMIN_NAV}>
      {loading ? <LoadingSpinner /> : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Certificate ID</th><th>Student</th><th>Course</th><th>Score</th><th>Issued</th><th>PDF</th></tr></thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 600 }}>{c.certificateCode}</td>
                    <td><strong>{c.studentName}</strong></td>
                    <td>{c.courseTitle}</td>
                    <td>{c.finalScorePercent}%</td>
                    <td>{c.issuedDate}</td>
                    <td><button type="button" className="btn btn-outline btn-sm" onClick={() => download(c)}><Download size={14} /> PDF</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
