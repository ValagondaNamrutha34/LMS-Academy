import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import { FACULTY_NAV } from './FacultyDashboard';

export default function FacultyExamsPage() {
  const { showToast } = useToast();
  const [exams, setExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showExamModal, setShowExamModal] = useState(false);
  const [examForm, setExamForm] = useState({ courseId: '', title: '', description: '', durationMinutes: 20, passingMarks: 60 });

  const [qModalExamId, setQModalExamId] = useState(null);
  const [qForm, setQForm] = useState({ questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 'A', marks: 20 });

  const loadData = () => {
    setLoading(true);
    Promise.all([api.get('/exams/manage'), api.get('/faculty/courses')])
      .then(([ex, crs]) => {
        setExams(ex || []);
        setCourses(crs || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(loadData, []);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    try {
      await api.post('/exams/manage', {
        ...examForm,
        courseId: Number(examForm.courseId),
        durationMinutes: Number(examForm.durationMinutes),
        passingMarks: Number(examForm.passingMarks),
      });
      showToast('Exam created!');
      setShowExamModal(false);
      setExamForm({ courseId: '', title: '', description: '', durationMinutes: 20, passingMarks: 60 });
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/exams/manage/${qModalExamId}/questions`, { ...qForm, marks: Number(qForm.marks) });
      showToast('Question added!');
      setQForm({ questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 'A', marks: 20 });
      setQModalExamId(null);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteExam = async (id) => {
    if (!window.confirm('Delete this exam and all its questions?')) return;
    try {
      await api.del(`/exams/manage/${id}`);
      showToast('Exam deleted');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteQuestion = async (qId) => {
    try {
      await api.del(`/exams/manage/questions/${qId}`);
      showToast('Question removed');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <DashboardLayout title="Quizzes & Exams" subtitle="Create MCQ exams and manage question banks for your courses" navItems={FACULTY_NAV}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 18 }}>
        <button type="button" className="btn btn-primary" onClick={() => setShowExamModal(true)}>
          <Plus size={16} /> Create Exam
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading exams..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {exams.map((ex) => (
            <div key={ex.id} className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
                <div>
                  <span className="badge badge-blue" style={{ marginBottom: 6 }}>{ex.courseTitle}</span>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--navy)' }}>{ex.title}</h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    {ex.questions.length} Questions &bull; {ex.durationMinutes} min &bull; Total: {ex.totalMarks} pts &bull; Pass: {ex.passingMarks} pts
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setQModalExamId(ex.id)}>
                    <Plus size={14} /> Add Question
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteExam(ex.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {ex.questions.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {ex.questions.map((q, i) => (
                    <div key={q.id} style={{ padding: '10px 14px', borderRadius: 10, background: '#f8fafc', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                      <div style={{ fontSize: '0.88rem' }}>
                        <strong>{i + 1}. {q.questionText}</strong>
                        <span style={{ marginLeft: 10, fontSize: '0.78rem', color: 'var(--emerald)', fontWeight: 600 }}>
                          Answer: {q.correctOption} ({q.marks} pts)
                        </span>
                      </div>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleDeleteQuestion(q.id)} style={{ color: 'var(--rose)' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={showExamModal} title="Create New Exam" onClose={() => setShowExamModal(false)}>
        <form onSubmit={handleCreateExam}>
          <div className="form-group">
            <label className="form-label">Course</label>
            <select required className="form-control" value={examForm.courseId} onChange={(e) => setExamForm({ ...examForm, courseId: e.target.value })}>
              <option value="">Select course</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Exam Title</label>
            <input required className="form-control" value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-control" value={examForm.description} onChange={(e) => setExamForm({ ...examForm, description: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Duration (minutes)</label>
              <input type="number" min={1} className="form-control" value={examForm.durationMinutes} onChange={(e) => setExamForm({ ...examForm, durationMinutes: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Passing Marks</label>
              <input type="number" min={1} className="form-control" value={examForm.passingMarks} onChange={(e) => setExamForm({ ...examForm, passingMarks: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-block">Create Exam</button>
        </form>
      </Modal>

      <Modal open={!!qModalExamId} title="Add MCQ Question" onClose={() => setQModalExamId(null)}>
        <form onSubmit={handleAddQuestion}>
          <div className="form-group">
            <label className="form-label">Question Text</label>
            <textarea required className="form-control" value={qForm.questionText} onChange={(e) => setQForm({ ...qForm, questionText: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Option A</label><input required className="form-control" value={qForm.optionA} onChange={(e) => setQForm({ ...qForm, optionA: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Option B</label><input required className="form-control" value={qForm.optionB} onChange={(e) => setQForm({ ...qForm, optionB: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Option C</label><input required className="form-control" value={qForm.optionC} onChange={(e) => setQForm({ ...qForm, optionC: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Option D</label><input required className="form-control" value={qForm.optionD} onChange={(e) => setQForm({ ...qForm, optionD: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Correct Option</label>
              <select className="form-control" value={qForm.correctOption} onChange={(e) => setQForm({ ...qForm, correctOption: e.target.value })}>
                <option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Marks</label>
              <input type="number" min={1} className="form-control" value={qForm.marks} onChange={(e) => setQForm({ ...qForm, marks: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-block">Save Question</button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
