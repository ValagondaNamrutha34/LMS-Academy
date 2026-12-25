import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import { ADMIN_NAV } from './AdminDashboard';

const EMPTY_FORM = {
  title: '', description: '', thumbnailUrl: '', categoryId: '', facultyId: '',
  difficulty: 'Beginner', duration: '12 Hours', objectives: '', syllabus: '', published: true,
};

export default function AdminCoursesPage() {
  const { showToast } = useToast();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadAll = () => {
    setLoading(true);
    Promise.all([
      api.get('/admin/courses'),
      api.get('/admin/categories'),
      api.get('/admin/faculty'),
    ]).then(([c, cats, fac]) => {
      setCourses(c || []);
      setCategories(cats || []);
      setFaculty(fac || []);
    }).finally(() => setLoading(false));
  };

  useEffect(loadAll, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c.id);
    setForm({
      title: c.title, description: c.description, thumbnailUrl: c.thumbnailUrl || '',
      categoryId: c.categoryId, facultyId: c.facultyId || '', difficulty: c.difficulty,
      duration: c.duration, objectives: '', syllabus: '', published: c.published,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      categoryId: Number(form.categoryId),
      facultyId: form.facultyId ? Number(form.facultyId) : null,
    };
    try {
      if (editingId) {
        await api.put(`/admin/courses/${editingId}`, payload);
        showToast('Course updated!');
      } else {
        await api.post('/admin/courses', payload);
        showToast('Course created!');
      }
      setModalOpen(false);
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course permanently?')) return;
    try {
      await api.del(`/admin/courses/${id}`);
      showToast('Course deleted');
      loadAll();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <DashboardLayout title="Manage Courses" subtitle="Add, edit, assign faculty, and delete platform courses" navItems={ADMIN_NAV}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Total: <strong>{courses.length}</strong> courses</span>
        <button type="button" className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Course</button>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading courses..." />
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Faculty</th>
                  <th>Level</th>
                  <th>Lessons</th>
                  <th>Enrolled</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.title}</strong></td>
                    <td><span className="badge badge-blue">{c.categoryName}</span></td>
                    <td>{c.facultyName}</td>
                    <td>{c.difficulty}</td>
                    <td>{c.lessonCount}</td>
                    <td>{c.enrollmentCount}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(c)}><Pencil size={13} /></button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} title={editingId ? 'Edit Course' : 'Add New Course'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave}>
          <div className="form-group"><label className="form-label">Course Title</label><input required className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Description</label><textarea required className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select required className="form-control" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                <option value="">Select category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Assign Faculty</label>
              <select className="form-control" value={form.facultyId} onChange={(e) => setForm({ ...form, facultyId: e.target.value })}>
                <option value="">Unassigned</option>
                {faculty.map((f) => <option key={f.id} value={f.id}>{f.fullName} ({f.department})</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Difficulty</label>
              <select className="form-control" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Duration</label><input required className="form-control" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} /></div>
          </div>
          <div className="form-group"><label className="form-label">Thumbnail URL</label><input className="form-control" value={form.thumbnailUrl} onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })} /></div>
          <button type="submit" className="btn btn-primary btn-block">{editingId ? 'Save Changes' : 'Create Course'}</button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
