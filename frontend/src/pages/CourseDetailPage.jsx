import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Award, BookOpen, CheckCircle2, Clock, ExternalLink, FileText, PlayCircle,
  ShieldCheck, Users
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';

function toWatchUrl(embedUrl) {
  if (!embedUrl) return null;
  if (embedUrl.includes('/embed/')) {
    const id = embedUrl.split('/embed/')[1].split('?')[0];
    return `https://www.youtube.com/watch?v=${id}`;
  }
  return embedUrl;
}

export default function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState('');
  const [previewLesson, setPreviewLesson] = useState(null);

  const loadCourse = () => {
    setLoading(true);
    api.get(`/public/courses/${id}`)
      .then(setCourse)
      .catch((err) => setError(err.message || 'Course not found'))
      .finally(() => setLoading(false));
  };

  useEffect(loadCourse, [id, user?.userId]);

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/courses/${id}` } });
      return;
    }
    if (user.role !== 'ROLE_STUDENT') {
      showToast('Only student accounts can enroll in courses.', 'info');
      return;
    }
    setEnrolling(true);
    try {
      await api.post(`/student/enroll/${id}`);
      showToast('Successfully enrolled! Ready to learn.');
      loadCourse();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <><Navbar /><LoadingSpinner text="Loading course details..." /><Footer /></>;
  if (error || !course) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ padding: '60px 24px' }}>
          <div className="alert alert-error">{error || 'Course not found'}</div>
          <Link to="/courses" className="btn btn-outline"><ArrowLeft size={16} /> Back to Courses</Link>
        </div>
        <Footer />
      </>
    );
  }

  const totalLessons = course.modules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);

  return (
    <>
      <Navbar />
      <section style={{ background: 'linear-gradient(135deg, #0b1120, #162a5c)', color: '#fff', padding: '44px 0 54px' }}>
        <div className="container">
          <Link to="/courses" style={{ color: '#93c5fd', fontSize: '0.86rem', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 18 }}>
            <ArrowLeft size={15} /> Back to Catalog
          </Link>
          <div style={{ display: 'grid', gridTemplateColumns: '1.35fr 0.65fr', gap: 36, alignItems: 'center' }} className="hero-grid">
            <div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                <span className="badge" style={{ background: 'rgba(14,165,233,0.2)', color: '#7dd3fc' }}>{course.categoryName}</span>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.14)', color: '#fff' }}>{course.difficulty}</span>
              </div>
              <h1 style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.55rem)', color: '#fff', marginBottom: 14 }}>{course.title}</h1>
              <p style={{ color: '#cbd5e1', fontSize: '1.02rem', marginBottom: 20 }}>{course.description}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, fontSize: '0.88rem', color: '#e2e8f0' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Clock size={16} /> {course.duration}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><BookOpen size={16} /> {course.modules.length} Modules &bull; {totalLessons} Lessons</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Users size={16} /> {course.enrollmentCount} Enrolled</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><ShieldCheck size={16} /> {course.exams.length} Final Exam</span>
              </div>
            </div>

            <div className="card" style={{ overflow: 'hidden', color: 'var(--text)' }}>
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                style={{ width: '100%', height: 170, objectFit: 'cover', display: 'block', background: '#1e293b' }}
              />
              <div style={{ padding: 20 }}>
                {course.enrolled ? (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 600, marginBottom: 6 }}>
                      <span>Your Progress</span>
                      <span style={{ color: 'var(--indigo)' }}>{Math.round(course.completionPercent)}%</span>
                    </div>
                    <div className="progress-track" style={{ marginBottom: 14 }}>
                      <div className={`progress-fill ${course.completionPercent >= 100 ? 'done' : ''}`} style={{ width: `${course.completionPercent}%` }} />
                    </div>
                    <Link to={`/learn/${course.id}`} className="btn btn-primary btn-block btn-lg">
                      <PlayCircle size={18} /> Continue Learning
                    </Link>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                      Free enrollment with full access to video lessons, transcripts, exams, and PDF certificate.
                    </div>
                    <button
                      type="button"
                      onClick={handleEnroll}
                      disabled={enrolling}
                      className="btn btn-primary btn-block btn-lg"
                    >
                      {enrolling ? 'Enrolling...' : user ? 'Enroll Now — Free' : 'Sign In to Enroll'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="container learn-layout" style={{ paddingTop: 40, paddingBottom: 60 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card card-pad">
            <h2 style={{ fontSize: '1.3rem', marginBottom: 14, color: 'var(--navy)' }}>What You&apos;ll Learn</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
              {course.objectives.map((obj, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: '0.9rem' }}>
                  <CheckCircle2 size={18} color="var(--emerald)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{obj}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad">
            <h2 style={{ fontSize: '1.3rem', marginBottom: 16, color: 'var(--navy)' }}>Course Curriculum</h2>
            {course.modules.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>Modules will be published shortly.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {course.modules.map((m) => (
                  <div key={m.id} style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
                    <div style={{ background: '#f8fafc', padding: '12px 16px', fontWeight: 700, fontSize: '0.94rem', color: 'var(--navy)', borderBottom: '1px solid var(--border)' }}>
                      {m.title}
                    </div>
                    <div>
                      {m.lessons.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => {
                            if (course.enrolled && user?.role === 'ROLE_STUDENT') {
                              navigate(`/learn/${course.id}?lessonId=${l.id}`);
                            } else {
                              setPreviewLesson(l);
                            }
                          }}
                          className="lesson-item"
                          style={{ justifyContent: 'space-between', fontSize: '0.88rem' }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, color: 'var(--navy)', fontWeight: 500 }}>
                            {l.completed ? <CheckCircle2 size={16} color="var(--emerald)" /> : <PlayCircle size={16} color="var(--indigo)" />}
                            {l.title}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                            <span className="badge badge-blue" style={{ fontSize: '0.7rem' }}>
                              {course.enrolled && user?.role === 'ROLE_STUDENT' ? 'Watch' : 'Preview'}
                            </span>
                            <span style={{ color: 'var(--text-light)', fontSize: '0.8rem' }}>{l.duration}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card card-pad">
            <h3 style={{ fontSize: '1.05rem', marginBottom: 10, color: 'var(--navy)' }}>Instructor</h3>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--indigo)' }}>{course.facultyName}</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 8 }}>
              {course.facultyDesignation}{course.facultyDepartment ? ` • ${course.facultyDepartment}` : ''}
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>{course.facultyBio || 'Dedicated LMS Academy faculty instructor.'}</p>
          </div>

          <div className="card card-pad">
            <h3 style={{ fontSize: '1.05rem', marginBottom: 10, color: 'var(--navy)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={17} color="var(--indigo)" /> Included Assessments
            </h3>
            {course.exams.length === 0 ? (
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>No exam published yet.</p>
            ) : (
              course.exams.map((ex) => (
                <div key={ex.id} style={{ padding: 12, borderRadius: 10, background: 'var(--surface-alt)', marginBottom: 10 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{ex.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    {ex.questionCount} Questions &bull; {ex.durationMinutes} min &bull; Pass: {ex.passingMarks}/{ex.totalMarks}
                  </div>
                  {course.enrolled && user?.role === 'ROLE_STUDENT' && (
                    <Link to={`/exams/${ex.id}`} className="btn btn-primary btn-sm" style={{ marginTop: 10 }}>
                      {ex.attempted ? 'Retake Exam' : 'Start Exam'}
                    </Link>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="card card-pad" style={{ background: 'linear-gradient(135deg, #eff6ff, #ecfeff)', borderColor: '#bfdbfe' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <Award size={22} color="var(--indigo)" />
              <h3 style={{ fontSize: '1rem', color: 'var(--navy)' }}>Verified PDF Certificate</h3>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Complete 100% of lessons and pass the final exam to unlock your downloadable LMS Academy certificate.
            </p>
          </div>
        </aside>
      </main>
      <Modal
        open={!!previewLesson}
        title={previewLesson?.title || 'Lesson Preview'}
        onClose={() => setPreviewLesson(null)}
        maxWidth={760}
      >
        {previewLesson && (
          <div>
            <div className="video-frame" style={{ marginBottom: 14 }}>
              {previewLesson.videoUrl ? (
                <iframe
                  src={previewLesson.videoUrl}
                  title={previewLesson.title}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <div className="video-placeholder">
                  <strong>Video preview unavailable</strong>
                </div>
              )}
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 14 }}>{previewLesson.description}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              {previewLesson.videoUrl && (
                <a
                  href={toWatchUrl(previewLesson.videoUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  Open on YouTube <ExternalLink size={14} />
                </a>
              )}
              <button type="button" className="btn btn-primary btn-sm" onClick={() => { setPreviewLesson(null); handleEnroll(); }}>
                {user ? 'Enroll to Save Progress' : 'Sign In to Enroll'}
              </button>
            </div>
          </div>
        )}
      </Modal>
      <Footer />
    </>
  );
}
