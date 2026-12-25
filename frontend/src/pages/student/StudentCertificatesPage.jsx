import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, ClipboardCheck, Copy, Download, Eye, Lock, PlayCircle } from 'lucide-react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import { STUDENT_NAV } from './StudentDashboard';

export default function StudentCertificatesPage() {
  const [certs, setCerts] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generatingId, setGeneratingId] = useState(null);
  const [previewCert, setPreviewCert] = useState(null);
  const { showToast } = useToast();

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.get('/certificates/my').catch(() => []),
      api.get('/student/enrollments').catch(() => []),
      api.get('/student/results').catch(() => []),
    ]).then(([c, e, r]) => {
      setCerts(c || []);
      setEnrollments(e || []);
      setResults(r || []);
      setLoading(false);
    });
  };

  useEffect(loadData, []);

  const handleClaimAndDownload = async (courseId) => {
    setGeneratingId(courseId);
    try {
      const cert = await api.post(`/certificates/generate/${courseId}`);
      showToast(`Certificate unlocked: ${cert.certificateCode}`);
      loadData();
      await api.downloadBlob(`/certificates/${cert.id}/download`, `LMS-Academy-${cert.certificateCode}.pdf`);
      showToast('PDF Certificate downloaded!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setGeneratingId(null);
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

  const certByCourse = new Map(certs.map((c) => [c.courseId, c]));
  const bestPassedByCourse = new Map();
  for (const r of results) {
    if (r.passed) {
      const prev = bestPassedByCourse.get(r.courseId);
      if (!prev || r.percentage > prev.percentage) bestPassedByCourse.set(r.courseId, r);
    }
  }

  return (
    <DashboardLayout title="My Certificates" subtitle="Complete courses & pass exams to download official PDF certificates" navItems={STUDENT_NAV}>
      {loading ? (
        <LoadingSpinner text="Loading your certificates..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {certs.length === 0 ? (
            <EmptyState
              icon={Award}
              title="No certificates issued yet"
              description="Complete 100% of a course's lessons and pass its final exam to unlock your downloadable PDF certificate."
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
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" onClick={() => handleDownload(cert)} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                      <Download size={15} /> Download PDF
                    </button>
                    <button type="button" onClick={() => setPreviewCert(cert)} className="btn btn-outline btn-sm">
                      <Eye size={15} /> Preview
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      title="Copy Certificate ID"
                      onClick={() => {
                        navigator.clipboard?.writeText(cert.certificateCode);
                        showToast('Certificate ID copied!', 'info');
                      }}
                    >
                      <Copy size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {enrollments.length > 0 && (
            <div className="card card-pad">
              <h3 style={{ fontSize: '1.12rem', color: 'var(--navy)', marginBottom: 14 }}>All Enrolled Courses — Certificate Checklist</h3>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Lessons</th>
                      <th>Final Exam</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrollments.map((enr) => {
                      const done = enr.completionPercent >= 100;
                      const passed = bestPassedByCourse.get(enr.courseId);
                      const existing = certByCourse.get(enr.courseId);
                      return (
                        <tr key={enr.id}>
                          <td><strong>{enr.courseTitle}</strong></td>
                          <td style={{ minWidth: 150 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', marginBottom: 4 }}>
                              <span>{done ? 'Complete' : 'Learning'}</span><strong>{Math.round(enr.completionPercent)}%</strong>
                            </div>
                            <div className="progress-track">
                              <div className={`progress-fill ${done ? 'done' : ''}`} style={{ width: `${enr.completionPercent}%` }} />
                            </div>
                          </td>
                          <td>
                            {passed ? (
                              <span className="badge badge-green"><CheckCircle2 size={13} /> Passed ({passed.percentage}%)</span>
                            ) : (
                              <span className="badge badge-amber"><Lock size={12} /> Required</span>
                            )}
                          </td>
                          <td>
                            {existing ? (
                              <button type="button" className="btn btn-success btn-sm" onClick={() => handleDownload(existing)}>
                                <Download size={14} /> Download PDF
                              </button>
                            ) : done && passed ? (
                              <button type="button" disabled={generatingId === enr.courseId} className="btn btn-primary btn-sm" onClick={() => handleClaimAndDownload(enr.courseId)}>
                                <Award size={14} /> {generatingId === enr.courseId ? 'Generating...' : 'Claim & Download'}
                              </button>
                            ) : !done ? (
                              <Link to={`/learn/${enr.courseId}`} className="btn btn-outline btn-sm">
                                <PlayCircle size={14} /> Continue Course
                              </Link>
                            ) : (
                              <Link to="/student/exams" className="btn btn-outline btn-sm">
                                <ClipboardCheck size={14} /> Take Exam
                              </Link>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={!!previewCert} title="Official Certificate Preview" onClose={() => setPreviewCert(null)} maxWidth={700}>
        {previewCert && (
          <div>
            <div style={{
              background: '#fafbff',
              border: '4px solid #131b3a',
              outline: '2px solid #0ea5e9',
              outlineOffset: '-10px',
              borderRadius: 6,
              padding: '38px 32px',
              textAlign: 'center',
            }}>
              <div style={{ fontWeight: 800, color: '#131b3a', letterSpacing: '0.06em' }}>LMS ACADEMY</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#0ea5e9', letterSpacing: '0.14em', margin: '4px 0 16px' }}>
                CERTIFIED LEARNING &amp; PROFESSIONAL DEVELOPMENT
              </div>
              <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '1.9rem', color: '#131b3a', marginBottom: 10 }}>Certificate of Completion</h2>
              <p style={{ fontSize: '0.86rem', color: '#64748b', marginBottom: 10 }}>This is proudly presented to</p>
              <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontWeight: 700, fontSize: '1.8rem', color: '#2563eb', borderBottom: '1px solid #cbd5e1', display: 'inline-block', padding: '0 24px 5px', marginBottom: 12 }}>
                {previewCert.studentName}
              </div>
              <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: 10 }}>for successfully completing all lessons and passing the final examination for</p>
              <div style={{ fontWeight: 800, fontSize: '1.3rem', color: '#131b3a', marginBottom: 18 }}>{previewCert.courseTitle}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, fontSize: '0.78rem', borderTop: '1px solid #e2e8f0', paddingTop: 12 }}>
                <div><strong>{previewCert.issuedDate}</strong><br /><span style={{ color: '#94a3b8' }}>DATE</span></div>
                <div><strong style={{ fontFamily: 'var(--font-mono)', color: '#0e7490', fontSize: '0.7rem' }}>{previewCert.certificateCode}</strong><br /><span style={{ color: '#94a3b8' }}>CERTIFICATE ID</span></div>
                <div><strong>{previewCert.facultyName}</strong><br /><span style={{ color: '#94a3b8' }}>INSTRUCTOR</span></div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button type="button" className="btn btn-primary" onClick={() => handleDownload(previewCert)}>
                <Download size={16} /> Download Official PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
