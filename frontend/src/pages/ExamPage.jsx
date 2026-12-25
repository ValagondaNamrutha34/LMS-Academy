import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Award, CheckCircle2, Clock, Download, Send, XCircle, ArrowLeft } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ExamPage() {
  const { examId } = useParams();
  const { showToast } = useToast();

  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [downloadingCert, setDownloadingCert] = useState(false);
  const [error, setError] = useState('');
  const autoSubmitted = useRef(false);

  const handleClaimCertificate = async (courseId) => {
    setDownloadingCert(true);
    try {
      const cert = await api.post(`/certificates/generate/${courseId}`);
      await api.downloadBlob(`/certificates/${cert.id}/download`, `LMS-Academy-${cert.certificateCode}.pdf`);
      showToast(`Certificate downloaded! ID: ${cert.certificateCode}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDownloadingCert(false);
    }
  };

  useEffect(() => {
    api.post(`/exams/take/${examId}`)
      .then((data) => {
        setExam(data);
        setSecondsLeft((data.durationMinutes || 15) * 60);
      })
      .catch((err) => setError(err.message || 'Unable to start exam'))
      .finally(() => setLoading(false));
  }, [examId]);

  useEffect(() => {
    if (secondsLeft === null || result || !exam) return;
    if (secondsLeft <= 0) {
      if (!autoSubmitted.current) {
        autoSubmitted.current = true;
        handleSubmit(true);
      }
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, result, exam]);

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleSubmit = async (isAuto = false) => {
    if (submitting || result || !exam) return;
    setSubmitting(true);
    try {
      const res = await api.post(`/exams/submit/${exam.id}`, {
        attemptId: exam.attemptId,
        answers,
      });
      setResult(res);
      showToast(
        isAuto ? 'Time is up! Your exam was automatically submitted.' : 'Exam submitted and evaluated!',
        res.passed ? 'success' : 'info'
      );
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <><Navbar /><LoadingSpinner text="Preparing your examination..." /></>;
  if (error) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ maxWidth: 680, padding: '60px 24px' }}>
          <div className="alert alert-error">{error}</div>
          <Link to="/student/exams" className="btn btn-primary"><ArrowLeft size={16} /> Back to Exams</Link>
        </div>
      </>
    );
  }

  if (result) {
    return (
      <>
        <Navbar />
        <main className="container" style={{ maxWidth: 680, padding: '54px 24px' }}>
          <div className="card card-pad" style={{ textAlign: 'center', padding: 40 }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%', margin: '0 auto 18px',
              background: result.passed ? 'var(--emerald-bg)' : 'var(--rose-bg)',
              color: result.passed ? 'var(--emerald)' : 'var(--rose)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {result.passed ? <CheckCircle2 size={38} /> : <XCircle size={38} />}
            </div>
            <span className={`badge ${result.passed ? 'badge-green' : 'badge-rose'}`} style={{ marginBottom: 10 }}>
              {result.passed ? 'PASSED' : 'NOT PASSED'}
            </span>
            <h1 style={{ fontSize: '1.9rem', color: 'var(--navy)' }}>{result.examTitle}</h1>
            <p style={{ color: 'var(--text-muted)', marginTop: 6 }}>{result.courseTitle}</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, margin: '28px 0' }}>
              <div style={{ padding: 16, borderRadius: 12, background: 'var(--surface-alt)' }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>Score</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy)' }}>
                  {result.obtainedMarks}/{result.totalMarks}
                </div>
              </div>
              <div style={{ padding: 16, borderRadius: 12, background: 'var(--surface-alt)' }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>Percentage</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: result.passed ? 'var(--emerald)' : 'var(--rose)' }}>
                  {result.percentage}%
                </div>
              </div>
              <div style={{ padding: 16, borderRadius: 12, background: 'var(--surface-alt)' }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>Correct</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy)' }}>
                  {result.correctCount}/{result.totalQuestions}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/student/exams" className="btn btn-outline">View All Results</Link>
              {result.passed && (
                <button
                  type="button"
                  disabled={downloadingCert}
                  onClick={() => handleClaimCertificate(result.courseId)}
                  className="btn btn-success"
                >
                  <Download size={17} /> {downloadingCert ? 'Generating PDF...' : 'Download PDF Certificate'}
                </button>
              )}
              <Link to={`/learn/${result.courseId}`} className="btn btn-primary">Return to Course</Link>
            </div>
          </div>
        </main>
      </>
    );
  }

  const answeredCount = Object.keys(answers).length;

  return (
    <>
      <Navbar />
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border)', position: 'sticky', top: 70, zIndex: 25 }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: '1.2rem', color: 'var(--navy)' }}>{exam.title}</h1>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {exam.courseTitle} &bull; Answered {answeredCount}/{exam.questions.length} &bull; Pass: {exam.passingMarks}/{exam.totalMarks}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className={`exam-timer ${secondsLeft <= 120 ? 'urgent' : ''}`}>
              <Clock size={16} />
              {formatTime(Math.max(0, secondsLeft || 0))}
            </div>
            <button type="button" disabled={submitting} onClick={() => handleSubmit(false)} className="btn btn-primary btn-sm">
              <Send size={15} /> {submitting ? 'Submitting...' : 'Submit Exam'}
            </button>
          </div>
        </div>
      </div>

      <main className="container" style={{ maxWidth: 820, padding: '28px 24px 80px' }}>
        {exam.questions.map((q, idx) => (
          <div key={q.id} className="card card-pad" style={{ marginBottom: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, gap: 12 }}>
              <h3 style={{ fontSize: '1.02rem', color: 'var(--navy)' }}>
                {idx + 1}. {q.questionText}
              </h3>
              <span className="badge badge-slate" style={{ flexShrink: 0 }}>{q.marks} pts</span>
            </div>

            {[['A', q.optionA], ['B', q.optionB], ['C', q.optionC], ['D', q.optionD]].map(([key, text]) => {
              const selected = answers[String(q.id)] === key;
              return (
                <label
                  key={key}
                  className={`exam-option ${selected ? 'selected' : ''}`}
                  onClick={() => setAnswers((prev) => ({ ...prev, [String(q.id)]: key }))}
                >
                  <span style={{
                    width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: '0.82rem',
                    background: selected ? 'var(--indigo)' : 'var(--surface-alt)',
                    color: selected ? '#fff' : 'var(--text-muted)',
                  }}>
                    {key}
                  </span>
                  <span style={{ fontSize: '0.92rem' }}>{text}</span>
                </label>
              );
            })}
          </div>
        ))}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
          <button type="button" disabled={submitting} onClick={() => handleSubmit(false)} className="btn btn-primary btn-lg">
            <Send size={17} /> {submitting ? 'Evaluating...' : 'Submit Final Answers'}
          </button>
        </div>
      </main>
    </>
  );
}
