import { useEffect, useState } from 'react';
import { Award, Download, CheckCircle2 } from 'lucide-react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { STUDENT_NAV } from './StudentDashboard';

export default function StudentCertificatesPage() {
  const [certs, setCerts] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.get('/certificates/my').catch(() => []),
      api.get('/student/enrollments').catch(() => []),
    ]).then(([c, e]) => {
      setCerts(c || []);
      setEnrollments(e || []);
      setLoading(false);
    });
  };

  useEffect(loadData, []);

  const handleGenerate = async (courseId) => {
    try {
      await api.post(`/certificates/generate/${courseId}`);
      showToast('Certificate generated successfully!');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDownload = async (cert) => {
    try {
      await api.downloadBlob(`/certificates/${cert.id}/download`, `LMS-Academy-${cert.certificateCode}.pdf`);
      showToast('Certificate PDF downloaded!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const earnedCourseIds = new Set(certs.map((c) => c.courseId));
  const completedUnclaimed = enrollments.filter((e) => e.completed && !earnedCourseIds.has(e.courseId));

  return (
    <DashboardLayout title="My Certificates" subtitle="Download official PDF certificates for completed courses" navItems={STUDENT_NAV}>
      {loading ? (
        <LoadingSpinner text="Loading your certificates..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {completedUnclaimed.length > 0 && (
            <div className="card card-pad" style={{ borderColor: '#a7f3d0', background: '#ecfdf5' }}>
              <h3 style={{ fontSize: '1.05rem', color: '#065f46', marginBottom: 10 }}>Eligible to Claim</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {completedUnclaimed.map((e) => (
                  <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                    <span><strong>{e.courseTitle}</strong> — 100% Lessons Completed</span>
                    <button type="button" className="btn btn-success btn-sm" onClick={() => handleGenerate(e.courseId)}>
                      <Award size={15} /> Generate Certificate
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {certs.length === 0 ? (
            <EmptyState
              icon={Award}
              title="No certificates issued yet"
              description="Complete 100% of a course's lessons and pass its final exam to unlock your verified PDF certificate."
            />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
              {certs.map((cert) => (
                <div key={cert.id} className="cert-preview">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span className="badge badge-green"><CheckCircle2 size={13} /> Verified Credential</span>
                    <span style={{ fontSize: '0.76rem', fontFamily: 'var(--font-mono)', color: 'var(--text-light)' }}>{cert.certificateCode}</span>
                  </div>
                  <h3 style={{ fontSize: '1.2rem', color: 'var(--navy)' }}>{cert.courseTitle}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    Awarded to <strong>{cert.studentName}</strong>
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-muted)', margin: '14px 0', padding: '10px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
                    <span>Score: <strong>{cert.finalScorePercent}%</strong></span>
                    <span>Issued: <strong>{cert.issuedDate}</strong></span>
                  </div>
                  <button type="button" onClick={() => handleDownload(cert)} className="btn btn-primary btn-block">
                    <Download size={16} /> Download PDF Certificate
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
