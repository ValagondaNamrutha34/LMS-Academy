import { useEffect, useState } from 'react';
import { BookOpen, Plus, Trash2, Video } from 'lucide-react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import { FACULTY_NAV } from './FacultyDashboard';

export default function FacultyCourseManagePage() {
  const { showToast } = useToast();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showCourseModal, setShowCourseModal] = useState(false);
  const [courseForm, setCourseForm] = useState({ title: '', description: '', categoryId: '', difficulty: 'Beginner', duration: '10 Hours', thumbnailUrl: '' });

  const [showModuleModal, setShowModuleModal] = useState(false);
  const [moduleForm, setModuleForm] = useState({ title: '', description: '' });

  const [lessonModalModuleId, setLessonModalModuleId] = useState(null);
  const [lessonForm, setLessonForm] = useState({ title: '', description: '', videoUrl: '', transcript: '', notes: '', duration: '15 min' });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [crs, cats] = await Promise.all([api.get('/faculty/courses'), api.get('/public/categories')]);
      setCourses(crs || []);
      setCategories(cats || []);
      if (selectedCourse) {
        const detail = await api.get(`/faculty/courses/${selectedCourse.id}`);
        setSelectedCourse(detail);
      } else if (crs?.length) {
        const detail = await api.get(`/faculty/courses/${crs[0].id}`);
        setSelectedCourse(detail);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const selectCourse = async (id) => {
    const detail = await api.get(`/faculty/courses/${id}`);
    setSelectedCourse(detail);
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      const created = await api.post('/faculty/courses', { ...courseForm, categoryId: Number(courseForm.categoryId) });
      showToast('Course created!');
      setShowCourseModal(false);
      setCourseForm({ title: '', description: '', categoryId: '', difficulty: 'Beginner', duration: '10 Hours', thumbnailUrl: '' });
      const crs = await api.get('/faculty/courses');
      setCourses(crs || []);
      await selectCourse(created.id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddModule = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/faculty/courses/${selectedCourse.id}/modules`, moduleForm);
      showToast('Module added!');
      setShowModuleModal(false);
      setModuleForm({ title: '', description: '' });
      await selectCourse(selectedCourse.id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/faculty/modules/${lessonModalModuleId}/lessons`, lessonForm);
      showToast('Lesson added with video & transcript!');
      setLessonModalModuleId(null);
      setLessonForm({ title: '', description: '', videoUrl: '', transcript: '', notes: '', duration: '15 min' });
      await selectCourse(selectedCourse.id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm('Delete this lesson?')) return;
    try {
      await api.del(`/faculty/lessons/${lessonId}`);
      showToast('Lesson deleted');
      await selectCourse(selectedCourse.id);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <DashboardLayout title="My Courses & Lessons" subtitle="Add modules, video links, transcripts, and study notes" navItems={FACULTY_NAV}>
      {loading ? (
        <LoadingSpinner text="Loading your courses..." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 22 }} className="learn-layout">
          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '14px 16px', background: '#f8fafc', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '0.9rem', color: 'var(--navy)' }}>Assigned ({courses.length})</strong>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowCourseModal(true)}>
                <Plus size={14} /> New
              </button>
            </div>
            <div>
              {courses.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  onClick={() => selectCourse(c.id)}
                  className={`lesson-item ${selectedCourse?.id === c.id ? 'active' : ''}`}
                >
                  <BookOpen size={16} color="var(--indigo)" style={{ flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem', color: 'var(--navy)' }}>{c.title}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-light)' }}>{c.lessonCount} lessons &bull; {c.enrollmentCount} students</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            {!selectedCourse ? (
              <div className="card card-pad">Select or create a course to manage modules and lessons.</div>
            ) : (
              <div className="card card-pad">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
                  <div>
                    <span className="badge badge-blue" style={{ marginBottom: 6 }}>{selectedCourse.categoryName}</span>
                    <h2 style={{ fontSize: '1.45rem', color: 'var(--navy)' }}>{selectedCourse.title}</h2>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: 4 }}>{selectedCourse.description}</p>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowModuleModal(true)}>
                    <Plus size={15} /> Add Module
                  </button>
                </div>

                {selectedCourse.modules.map((m) => (
                  <div key={m.id} style={{ border: '1px solid var(--border)', borderRadius: 12, marginBottom: 16, overflow: 'hidden' }}>
                    <div style={{ background: '#f8fafc', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <strong style={{ color: 'var(--navy)', fontSize: '0.94rem' }}>{m.title}</strong>
                        <span style={{ marginLeft: 10, fontSize: '0.78rem', color: 'var(--text-light)' }}>{m.lessons.length} lessons</span>
                      </div>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setLessonModalModuleId(m.id)}>
                        <Plus size={14} /> Add Lesson
                      </button>
                    </div>
                    <div>
                      {m.lessons.length === 0 ? (
                        <div style={{ padding: 14, fontSize: '0.85rem', color: 'var(--text-light)' }}>No lessons in this module yet.</div>
                      ) : (
                        m.lessons.map((l) => (
                          <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 16px', borderBottom: '1px solid var(--border)', gap: 10 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <Video size={16} color="var(--indigo)" />
                              <div>
                                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{l.title}</div>
                                <div style={{ fontSize: '0.76rem', color: 'var(--text-light)' }}>
                                  {l.duration} &bull; {l.videoUrl ? 'Video attached' : 'No video'} &bull; {l.transcript ? 'Has transcript' : 'No transcript'}
                                </div>
                              </div>
                            </div>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteLesson(l.id)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <Modal open={showCourseModal} title="Create New Course" onClose={() => setShowCourseModal(false)}>
        <form onSubmit={handleCreateCourse}>
          <div className="form-group">
            <label className="form-label">Course Title</label>
            <input required className="form-control" value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea required className="form-control" value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select required className="form-control" value={courseForm.categoryId} onChange={(e) => setCourseForm({ ...courseForm, categoryId: e.target.value })}>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Difficulty</label>
              <select className="form-control" value={courseForm.difficulty} onChange={(e) => setCourseForm({ ...courseForm, difficulty: e.target.value })}>
                <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Duration</label>
              <input required className="form-control" value={courseForm.duration} onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Thumbnail URL</label>
              <input className="form-control" placeholder="https://..." value={courseForm.thumbnailUrl} onChange={(e) => setCourseForm({ ...courseForm, thumbnailUrl: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-block">Create Course</button>
        </form>
      </Modal>

      <Modal open={showModuleModal} title="Add Module" onClose={() => setShowModuleModal(false)}>
        <form onSubmit={handleAddModule}>
          <div className="form-group">
            <label className="form-label">Module Title</label>
            <input required className="form-control" placeholder="e.g. Module 4: Advanced Topics" value={moduleForm.title} onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-control" value={moduleForm.description} onChange={(e) => setModuleForm({ ...moduleForm, description: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary btn-block">Save Module</button>
        </form>
      </Modal>

      <Modal open={!!lessonModalModuleId} title="Add Video Lesson" onClose={() => setLessonModalModuleId(null)}>
        <form onSubmit={handleAddLesson}>
          <div className="form-group">
            <label className="form-label">Lesson Title</label>
            <input required className="form-control" value={lessonForm.title} onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">YouTube Video URL</label>
              <input className="form-control" placeholder="https://youtube.com/watch?v=..." value={lessonForm.videoUrl} onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Duration</label>
              <input className="form-control" placeholder="15 min" value={lessonForm.duration} onChange={(e) => setLessonForm({ ...lessonForm, duration: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Lesson Description</label>
            <textarea className="form-control" value={lessonForm.description} onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Transcript</label>
            <textarea className="form-control" rows={4} placeholder="Lesson transcript with timestamps..." value={lessonForm.transcript} onChange={(e) => setLessonForm({ ...lessonForm, transcript: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Study Notes</label>
            <textarea className="form-control" rows={3} placeholder="Key takeaways and revision notes..." value={lessonForm.notes} onChange={(e) => setLessonForm({ ...lessonForm, notes: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary btn-block">Publish Lesson</button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
