import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Award, CheckCircle2, Circle, ExternalLink, FileText,
  NotebookPen, PlayCircle, VideoOff
} from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';

function toWatchUrl(embedUrl) {
  if (!embedUrl) return null;
  if (embedUrl.includes('/embed/')) {
    const id = embedUrl.split('/embed/')[1].split('?')[0];
    return `https://www.youtube.com/watch?v=${id}`;
  }
  return embedUrl;
}

export default function LearnPage() {
  const { courseId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [course, setCourse] = useState(null);
  const [activeLessonId, setActiveLessonId] = useState(
    searchParams.get('lessonId') ? Number(searchParams.get('lessonId')) : null
  );
  const [activeTab, setActiveTab] = useState('transcript');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadCourse = async () => {
    setLoading(true);
    try {
      const data = await api.get(`/student/courses/${courseId}/learn`);
      setCourse(data);
      const firstLesson = data.modules?.flatMap((m) => m.lessons || [])?.[0];
      if (firstLesson && !activeLessonId) {
        setActiveLessonId(firstLesson.id);
      }
    } catch (err) {
      setError(err.message || 'Could not load course');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourse();
  }, [courseId]);

  const flatLessons = useMemo(() => {
    if (!course) return [];
    return course.modules.flatMap((m) =>
      (m.lessons || []).map((l) => ({ ...l, moduleTitle: m.title }))
    );
  }, [course]);

  const currentIndex = flatLessons.findIndex((l) => l.id === activeLessonId);
  const currentLesson = currentIndex >= 0 ? flatLessons[currentIndex] : flatLessons[0];
  const prevLesson = currentIndex > 0 ? flatLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex >= 0 && currentIndex < flatLessons.length - 1 ? flatLessons[currentIndex + 1] : null;

  const toggleComplete = async (lesson) => {
    setSaving(true);
    try {
      const nextState = !lesson.completed;
      const res = await api.post(`/student/lessons/${lesson.id}/progress`, { completed: nextState });
      setCourse((prev) => ({
        ...prev,
        completionPercent: res.courseCompletionPercent,
        modules: prev.modules.map((m) => ({
          ...m,
          lessons: m.lessons.map((l) => (l.id === lesson.id ? { ...l, completed: nextState } : l)),
        })),
      }));
      showToast(nextState ? `Lesson marked complete (${Math.round(res.courseCompletionPercent)}%)` : 'Marked as incomplete');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateCert = async () => {
    try {
      const cert = await api.post(`/certificates/generate/${courseId}`);
      showToast(`Certificate ready! ID: ${cert.certificateCode}`);
      navigate('/student/certificates');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <><Navbar /><LoadingSpinner text="Loading learning workspace..." /></>;
  if (error || !course) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ padding: '60px 24px' }}>
          <div className="alert alert-error">{error || 'Course unavailable'}</div>
          <Link to={`/courses/${courseId}`} className="btn btn-primary">Go to Course Page</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div style={{ background: 'var(--navy)', color: '#fff', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link to="/student/courses" className="btn btn-ghost btn-sm" style={{ color: '#cbd5e1' }}>
              <ArrowLeft size={16} /> My Courses
            </Link>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>{course.title}</div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                {course.categoryName} &bull; Instructor: {course.facultyName}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 220 }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: '#bae6fd', marginBottom: 4 }}>
                <span>Progress</span>
                <strong>{Math.round(course.completionPercent)}%</strong>
              </div>
              <div className="progress-track" style={{ background: 'rgba(255,255,255,0.16)' }}>
                <div className={`progress-fill ${course.completionPercent >= 100 ? 'done' : ''}`} style={{ width: `${course.completionPercent}%` }} />
              </div>
            </div>
            {course.completionPercent >= 100 && (
              <button type="button" onClick={handleGenerateCert} className="btn btn-success btn-sm">
                <Award size={15} /> Certificate
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="container" style={{ paddingTop: 26, paddingBottom: 60 }}>
        {!currentLesson ? (
          <div className="card card-pad">No lessons have been added to this course yet.</div>
        ) : (
          <div className="learn-layout">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="card" style={{ overflow: 'hidden' }}>
                <div className="video-frame">
                  {currentLesson.videoUrl ? (
                    <iframe
                      key={currentLesson.videoUrl}
                      src={currentLesson.videoUrl}
                      title={currentLesson.title}
                      referrerPolicy="strict-origin-when-cross-origin"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  ) : (
                    <div className="video-placeholder">
                      <VideoOff size={40} color="#64748b" />
                      <strong>Video Lesson Unavailable</strong>
                      <span style={{ fontSize: '0.86rem', maxWidth: 360 }}>
                        No video link has been attached to this lesson yet. Please review the transcript and study notes below.
                      </span>
                    </div>
                  )}
                </div>
                {currentLesson.videoUrl && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 20px', background: '#f8fafc', borderBottom: '1px solid var(--border)', fontSize: '0.82rem', color: 'var(--text-muted)', flexWrap: 'wrap', gap: 8 }}>
                    <span>Having trouble playing inside the embedded viewer?</span>
                    <a
                      href={toWatchUrl(currentLesson.videoUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--indigo)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                    >
                      Open Video on YouTube <ExternalLink size={14} />
                    </a>
                  </div>
                )}
                <div style={{ padding: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                    <div>
                      <span className="badge badge-blue" style={{ marginBottom: 8 }}>{currentLesson.moduleTitle}</span>
                      <h1 style={{ fontSize: '1.45rem', color: 'var(--navy)' }}>{currentLesson.title}</h1>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 6 }}>{currentLesson.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => toggleComplete(currentLesson)}
                      className={`btn ${currentLesson.completed ? 'btn-success' : 'btn-primary'}`}
                    >
                      <CheckCircle2 size={17} />
                      {currentLesson.completed ? 'Completed' : 'Mark Complete'}
                    </button>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={!prevLesson}
                      onClick={() => prevLesson && setActiveLessonId(prevLesson.id)}
                    >
                      <ArrowLeft size={15} /> Previous Lesson
                    </button>
                    <button
                      type="button"
                      className="btn btn-navy btn-sm"
                      disabled={!nextLesson}
                      onClick={() => nextLesson && setActiveLessonId(nextLesson.id)}
                    >
                      Next Lesson <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="card card-pad">
                <div className="tabs">
                  <button type="button" className={`tab-btn ${activeTab === 'transcript' ? 'active' : ''}`} onClick={() => setActiveTab('transcript')}>
                    <FileText size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    Transcript
                  </button>
                  <button type="button" className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`} onClick={() => setActiveTab('notes')}>
                    <NotebookPen size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    Study Notes
                  </button>
                </div>

                {activeTab === 'transcript' ? (
                  <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font-sans)', fontSize: '0.92rem', color: 'var(--text)', lineHeight: 1.75 }}>
                    {currentLesson.transcript || 'No transcript available for this lesson.'}
                  </pre>
                ) : (
                  <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font-sans)', fontSize: '0.92rem', color: 'var(--text)', lineHeight: 1.75, background: '#f8fafc', padding: 16, borderRadius: 10 }}>
                    {currentLesson.notes || 'No study notes available for this lesson.'}
                  </pre>
                )}
              </div>
            </div>

            <aside className="lesson-sidebar">
              <div className="card" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '14px 16px', background: '#f8fafc', borderBottom: '1px solid var(--border)', fontWeight: 700, color: 'var(--navy)' }}>
                  Course Content ({flatLessons.filter((l) => l.completed).length}/{flatLessons.length})
                </div>
                {course.modules.map((m) => (
                  <div key={m.id}>
                    <div style={{ padding: '10px 14px', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-light)', textTransform: 'uppercase', letterSpacing: '0.04em', background: '#f1f5f9', borderBottom: '1px solid var(--border)' }}>
                      {m.title}
                    </div>
                    {(m.lessons || []).map((l) => (
                      <button
                        type="button"
                        key={l.id}
                        className={`lesson-item ${l.id === currentLesson.id ? 'active' : ''}`}
                        onClick={() => setActiveLessonId(l.id)}
                      >
                        {l.completed ? (
                          <CheckCircle2 size={17} color="var(--emerald)" style={{ flexShrink: 0 }} />
                        ) : l.id === currentLesson.id ? (
                          <PlayCircle size={17} color="var(--indigo)" style={{ flexShrink: 0 }} />
                        ) : (
                          <Circle size={17} color="var(--border-strong)" style={{ flexShrink: 0 }} />
                        )}
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: '0.84rem', fontWeight: l.id === currentLesson.id ? 700 : 500, color: 'var(--navy)' }}>
                            {l.title}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-light)' }}>{l.duration}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                ))}

                {course.exams.length > 0 && (
                  <div style={{ padding: 14, background: '#eff6ff' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--navy)', marginBottom: 8 }}>
                      Final Examination
                    </div>
                    {course.exams.map((ex) => (
                      <Link key={ex.id} to={`/exams/${ex.id}`} className="btn btn-primary btn-sm btn-block">
                        {ex.attempted ? 'Retake Exam' : 'Take Final Exam'}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </main>
    </>
  );
}
