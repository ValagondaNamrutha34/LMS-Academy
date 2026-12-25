import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Award, BookOpen, CheckCircle2, ClipboardCheck, Copy, Download, Eye,
  Lock, PlayCircle, Search, ShieldCheck
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';

export default function CertificateVerifyPage() {
  const { user, getDashboardPath } = useAuth();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  // Student real progress & certs
  const [certs, setCerts] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [results, setResults] = useState([]);
  const [loadingStudent, setLoadingStudent] = useState(false);
  const [generatingId, setGeneratingId] = useState(null);
  const [previewCert, setPreviewCert] = useState(null);

  // Public verification lookup
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyError, setVerifyError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const loadStudentCertData = async () => {
    if (user?.role !== 'ROLE_STUDENT') return;
    setLoadingStudent(true);
    try {
      const [c, e, r] = await Promise.all([
        api.get('/certificates/my').catch(() => []),
        api.get('/student/enrollments').catch(() => []),
        api.get('/student/results').catch(() => []),
      ]);
      setCerts(c || []);
      setEnrollments(e || []);
      setResults(r || []);
    } finally {
      setLoadingStudent(false);
    }
  };

  useEffect(() => {
    loadStudentCertData();
  }, [user?.userId, user?.role]);

  const runVerify = async (targetCode) => {
    const clean = (targetCode || '').trim();
    if (!clean) return;
    setVerifying(true);
    setVerifyError('');
    setVerifyResult(null);
    try {
      const data = await api.get(`/certificates/verify/${encodeURIComponent(clean)}`);
      setVerifyResult(data);
    } catch (err) {
      setVerifyError(err.message || 'Certificate not found');
    } finally {
      setVerifying(false);
    }
  };

  useEffect(() => {
    const initial = searchParams.get('code');
    if (initial) runVerify(initial);
  }, []);

  const handleVerify = (e) => {
    e.preventDefault();
    runVerify(code);
  };

  const handleClaimAndDownload = async (courseId) => {
    setGeneratingId(courseId);
    try {
      const cert = await api.post(`/certificates/generate/${courseId}`);
      showToast(`Certificate ready! ID: ${cert.certificateCode}`);
      await loadStudentCertData();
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
      showToast('PDF Certificate downloaded!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard?.writeText(text);
    showToast('Copied to clipboard!', 'info');
  };

  const certByCourse = new Map(certs.map((c) => [c.courseId, c]));
  const bestPassedByCourse = new Map();
  for (const r of results) {
    if (r.passed) {
      const prev = bestPassedByCourse.get(r.courseId);
      if (!prev || r.percentage > prev.percentage) {
        bestPassedByCourse.set(r.courseId, r);
      }
    }
  }

  return (
    <>
      <Navbar />

      {/* Header Banner */}
      <section style={{ background: 'linear-gradient(135deg, #0b1120, #1e3a8a)', color: '#fff', padding: '44px 0 48px' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#7dd3fc', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
              <Award size={15} /> LMS Academy Credentials
            </div>
            <h1 style={{ fontSize: '2.15rem', color: '#fff' }}>Course Certificates &amp; Verification</h1>
            <p style={{ color: '#cbd5e1', marginTop: 8, maxWidth: 600 }}>
              Complete all lessons and pass the final exam to automatically unlock and download your official, verifiable PDF certificate.
            </p>
          </div>
          {!user && (
            <div style={{ display: 'flex', gap: 10 }}>
              <Link to="/login" className="btn btn-cyan">Sign In to My Certificates</Link>
              <Link to="/courses" className="btn btn-outline" style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>Browse Courses</Link>
            </div>
          )}
          {user && (
            <Link to={getDashboardPath()} className="btn btn-cyan">Go to Dashboard</Link>
          )}
        </div>
      </section>

      <main className="container" style={{ paddingTop: 38, paddingBottom: 70, display: 'flex', flexDirection: 'column', gap: 34 }}>

        {/* How It Works (Always clear for guests) */}
        {!user && (
          <section>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18 }}>
              <div className="card card-pad" style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div className="stat-icon" style={{ background: '#eff6ff', color: 'var(--indigo)' }}><BookOpen size={21} /></div>
                <div>
                  <h3 style={{ fontSize: '1rem', color: 'var(--navy)' }}>1. Complete 100% Lessons</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 4 }}>Watch each video lesson, review notes, and mark every lesson complete.</p>
                </div>
              </div>
              <div className="card card-pad" style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div className="stat-icon" style={{ background: '#ecfeff', color: 'var(--cyan)' }}><ClipboardCheck size={21} /></div>
                <div>
                  <h3 style={{ fontSize: '1rem', color: 'var(--navy)' }}>2. Pass Final Exam</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 4 }}>Score the required passing marks on the timed MCQ final assessment.</p>
                </div>
              </div>
              <div className="card card-pad" style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div className="stat-icon" style={{ background: '#ecfdf5', color: 'var(--emerald)' }}><Download size={21} /></div>
                <div>
                  <h3 style={{ fontSize: '1rem', color: 'var(--navy)' }}>3. Download PDF Certificate</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 4 }}>Instantly download your branded PDF with a unique verification ID.</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Signed-in Student Certificate Wallet */}
        {user?.role === 'ROLE_STUDENT' && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {loadingStudent ? (
              <LoadingSpinner text="Loading your certificates and course progress..." />
            ) : (
              <>
                <div className="card card-pad">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                    <div>
                      <h2 style={{ fontSize: '1.3rem', color: 'var(--navy)' }}>Your Earned Certificates ({certs.length})</h2>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Download official PDFs or share your verification ID with recruiters.</p>
                    </div>
                  </div>

                  {certs.length === 0 ? (
                    <div style={{ background: 'var(--surface-alt)', borderRadius: 12, padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      No certificates unlocked yet. Finish your enrolled course checklist below to claim your first certificate!
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: 18 }}>
                      {certs.map((cert) => (
                        <div key={cert.id} className="cert-preview">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                            <span className="badge badge-green"><CheckCircle2 size={13} /> Verified</span>
                            <span style={{ fontSize: '0.74rem', fontFamily: 'var(--font-mono)', color: 'var(--text-light)' }}>{cert.certificateCode}</span>
                          </div>
                          <h3 style={{ fontSize: '1.15rem', color: 'var(--navy)' }}>{cert.courseTitle}</h3>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>
                            Awarded to <strong>{cert.studentName}</strong> &bull; Score: <strong>{cert.finalScorePercent}%</strong>
                          </p>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-light)', margin: '10px 0 14px' }}>
                            Issued {cert.issuedDate} &bull; Instructor: {cert.facultyName}
                          </div>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button type="button" onClick={() => handleDownload(cert)} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                              <Download size={14} /> Download PDF
                            </button>
                            <button type="button" onClick={() => setPreviewCert(cert)} className="btn btn-outline btn-sm" title="Preview certificate">
                              <Eye size={14} /> Preview
                            </button>
                            <button type="button" onClick={() => handleCopy(cert.certificateCode)} className="btn btn-ghost btn-sm" title="Copy ID">
                              <Copy size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Course Completion Eligibility Tracker */}
                <div className="card card-pad">
                  <div style={{ marginBottom: 16 }}>
                    <h2 style={{ fontSize: '1.3rem', color: 'var(--navy)' }}>Course Completion &amp; Download Eligibility</h2>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Track what is required to unlock and download each enrolled course certificate.</p>
                  </div>

                  {enrollments.length === 0 ? (
                    <div style={{ background: 'var(--surface-alt)', borderRadius: 12, padding: 24, textAlign: 'center' }}>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 12 }}>You are not enrolled in any courses yet.</p>
                      <Link to="/courses" className="btn btn-primary btn-sm">Explore 24 Courses</Link>
                    </div>
                  ) : (
                    <div className="table-wrap">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Course</th>
                            <th>Lessons Progress</th>
                            <th>Final Exam</th>
                            <th>Certificate Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {enrollments.map((enr) => {
                            const lessonsDone = enr.completionPercent >= 100;
                            const passedExam = bestPassedByCourse.get(enr.courseId);
                            const existingCert = certByCourse.get(enr.courseId);
                            const eligible = lessonsDone && !!passedExam;

                            return (
                              <tr key={enr.id}>
                                <td>
                                  <strong>{enr.courseTitle}</strong>
                                  <div style={{ fontSize: '0.76rem', color: 'var(--text-light)' }}>{enr.categoryName}</div>
                                </td>
                                <td style={{ minWidth: 165 }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', marginBottom: 4 }}>
                                    <span>{lessonsDone ? 'Complete' : 'In Progress'}</span>
                                    <strong>{Math.round(enr.completionPercent)}%</strong>
                                  </div>
                                  <div className="progress-track">
                                    <div className={`progress-fill ${lessonsDone ? 'done' : ''}`} style={{ width: `${enr.completionPercent}%` }} />
                                  </div>
                                </td>
                                <td>
                                  {passedExam ? (
                                    <span className="badge badge-green"><CheckCircle2 size={13} /> Passed ({passedExam.percentage}%)</span>
                                  ) : (
                                    <span className="badge badge-amber"><Lock size={12} /> Not Passed</span>
                                  )}
                                </td>
                                <td>
                                  {existingCert ? (
                                    <button type="button" className="btn btn-success btn-sm" onClick={() => handleDownload(existingCert)}>
                                      <Download size={14} /> Download PDF
                                    </button>
                                  ) : eligible ? (
                                    <button
                                      type="button"
                                      disabled={generatingId === enr.courseId}
                                      className="btn btn-primary btn-sm"
                                      onClick={() => handleClaimAndDownload(enr.courseId)}
                                    >
                                      <Award size={14} /> {generatingId === enr.courseId ? 'Generating...' : 'Claim & Download PDF'}
                                    </button>
                                  ) : !lessonsDone ? (
                                    <Link to={`/learn/${enr.courseId}`} className="btn btn-outline btn-sm">
                                      <PlayCircle size={14} /> Continue Course
                                    </Link>
                                  ) : (
                                    <Link to="/student/exams" className="btn btn-outline btn-sm">
                                      <ClipboardCheck size={14} /> Take Final Exam
                                    </Link>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        )}

        {/* Recruiter / Public Verification Section */}
        <section className="card card-pad" style={{ borderTop: '4px solid var(--navy)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <ShieldCheck size={22} color="var(--indigo)" />
            <h2 style={{ fontSize: '1.25rem', color: 'var(--navy)' }}>Employer &amp; Public Credential Verification</h2>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 16 }}>
            Have a Certificate ID from a graduate&apos;s resume or PDF? Enter it below to verify authenticity against the LMS Academy database.
          </p>

          <form onSubmit={handleVerify} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
            <div className="search-input-wrap" style={{ flex: 1, minWidth: 240 }}>
              <Search size={17} />
              <input
                type="text"
                className="form-control"
                placeholder="Enter Certificate ID (e.g. LMSA-2026-1-STU001)"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
            <button type="submit" disabled={verifying} className="btn btn-primary">
              {verifying ? 'Verifying...' : 'Verify Credential'}
            </button>
          </form>

          {verifyError && <div className="alert alert-error">{verifyError}</div>}

          {verifyResult && (
            <div className="cert-preview" style={{ marginTop: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#047857', fontWeight: 700 }}>
                  <CheckCircle2 size={20} /> Authentic LMS Academy Certificate
                </span>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setPreviewCert(verifyResult)}>
                  <Eye size={14} /> View Certificate
                </button>
              </div>
              <h3 style={{ fontSize: '1.45rem', color: 'var(--navy)' }}>{verifyResult.studentName}</h3>
              <p style={{ color: 'var(--text-muted)', margin: '4px 0 14px' }}>
                Successfully completed <strong>{verifyResult.courseTitle}</strong> ({verifyResult.categoryName})
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, fontSize: '0.86rem', borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                <div><span style={{ color: 'var(--text-light)' }}>Certificate ID</span><br /><strong style={{ fontFamily: 'var(--font-mono)' }}>{verifyResult.certificateCode}</strong></div>
                <div><span style={{ color: 'var(--text-light)' }}>Issued Date</span><br /><strong>{verifyResult.issuedDate}</strong></div>
                <div><span style={{ color: 'var(--text-light)' }}>Final Exam Score</span><br /><strong>{verifyResult.finalScorePercent}%</strong></div>
                <div><span style={{ color: 'var(--text-light)' }}>Instructor</span><br /><strong>{verifyResult.facultyName}</strong></div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Realistic Certificate Visual Preview Modal */}
      <Modal open={!!previewCert} title="Official Certificate Preview" onClose={() => setPreviewCert(null)} maxWidth={720}>
        {previewCert && (
          <div>
            <div style={{
              background: '#fafbff',
              border: '4px solid #131b3a',
              outline: '2px solid #0ea5e9',
              outlineOffset: '-10px',
              borderRadius: 6,
              padding: '42px 36px',
              textAlign: 'center',
              position: 'relative',
            }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.05rem', color: '#131b3a', letterSpacing: '0.06em' }}>
                LMS ACADEMY
              </div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#0ea5e9', letterSpacing: '0.14em', marginTop: 4, marginBottom: 18 }}>
                CERTIFIED LEARNING &amp; PROFESSIONAL DEVELOPMENT
              </div>
              <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '2rem', color: '#131b3a', marginBottom: 10 }}>
                Certificate of Completion
              </h2>
              <p style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: 12 }}>This is proudly presented to</p>
              <div style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', fontWeight: 700, fontSize: '1.9rem', color: '#2563eb', borderBottom: '1px solid #cbd5e1', display: 'inline-block', padding: '0 28px 6px', marginBottom: 14 }}>
                {previewCert.studentName}
              </div>
              <p style={{ fontSize: '0.86rem', color: '#475569', maxWidth: 480, margin: '0 auto 10px' }}>
                for successfully completing all required modules, video lessons, and passing the final examination for
              </p>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.35rem', color: '#131b3a', marginBottom: 8 }}>
                {previewCert.courseTitle}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 28 }}>
                Category: {previewCert.categoryName} &bull; Final Score: <strong>{previewCert.finalScorePercent}%</strong>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, fontSize: '0.8rem', borderTop: '1px solid #e2e8f0', paddingTop: 14 }}>
                <div>
                  <div style={{ fontWeight: 700, color: '#131b3a' }}>{previewCert.issuedDate}</div>
                  <div style={{ fontSize: '0.66rem', color: '#94a3b8', letterSpacing: '0.08em' }}>DATE ISSUED</div>
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#0e7490', fontSize: '0.72rem' }}>{previewCert.certificateCode}</div>
                  <div style={{ fontSize: '0.66rem', color: '#94a3b8', letterSpacing: '0.08em' }}>CERTIFICATE ID</div>
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: '#131b3a' }}>{previewCert.facultyName}</div>
                  <div style={{ fontSize: '0.66rem', color: '#94a3b8', letterSpacing: '0.08em' }}>INSTRUCTOR</div>
                </div>
              </div>
            </div>

            {user && (user.role === 'ROLE_ADMIN' || user.role === 'ROLE_FACULTY' || user.email === previewCert.studentEmail) && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
                <button type="button" className="btn btn-primary" onClick={() => handleDownload(previewCert)}>
                  <Download size={16} /> Download Official PDF
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Footer />
    </>
  );
}
