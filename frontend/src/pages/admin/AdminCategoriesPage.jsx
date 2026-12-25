import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import { ADMIN_NAV } from './AdminDashboard';

export default function AdminCategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', icon: 'book' });

  const load = () => {
    setLoading(true);
    api.get('/admin/categories').then(setCategories).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', form);
      showToast('Category added!');
      setShowModal(false);
      setForm({ name: '', description: '', icon: 'book' });
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.del(`/admin/categories/${id}`);
      showToast('Category deleted');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <DashboardLayout title="Manage Categories" subtitle="Organize the course catalog into clear learning tracks" navItems={ADMIN_NAV}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 18 }}>
        <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={16} /> Add Category</button>
      </div>
      {loading ? <LoadingSpinner text="Loading categories..." /> : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Name</th><th>Description</th><th>Courses</th><th>Action</th></tr></thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td style={{ color: 'var(--text-muted)' }}>{c.description}</td>
                    <td><span className="badge badge-blue">{c.courseCount}</span></td>
                    <td><button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}><Trash2 size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={showModal} title="Add Category" onClose={() => setShowModal(false)}>
        <form onSubmit={handleAdd}>
          <div className="form-group"><label className="form-label">Name</label><input required className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Description</label><textarea className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="form-group">
            <label className="form-label">Icon Key</label>
            <select className="form-control" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
              <option value="code">code</option><option value="globe">globe</option><option value="database">database</option>
              <option value="cpu">cpu</option><option value="brain">brain</option><option value="cloud">cloud</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary btn-block">Create Category</button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
