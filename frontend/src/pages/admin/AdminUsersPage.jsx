import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import { ADMIN_NAV } from './AdminDashboard';

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState('faculty');
  const [faculty, setFaculty] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '', department: '', designation: 'Assistant Professor', expertise: '' });

  const loadUsers = () => {
    setLoading(true);
    Promise.all([api.get('/admin/faculty'), api.get('/admin/students')])
      .then(([f, s]) => {
        setFaculty(f || []);
        setStudents(s || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(loadUsers, []);

  const handleToggle = async (userId, currentActive) => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { active: !currentActive });
      showToast(`Account ${!currentActive ? 'activated' : 'deactivated'}`);
      loadUsers();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAddFaculty = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/faculty', form);
      showToast('Faculty account created!');
      setShowModal(false);
      setForm({ fullName: '', email: '', password: '', phone: '', department: '', designation: 'Assistant Professor', expertise: '' });
      loadUsers();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <DashboardLayout title="Faculty & Students" subtitle="Create faculty accounts and manage user access" navItems={ADMIN_NAV}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div className="tabs" style={{ marginBottom: 0, borderBottom: 'none' }}>
          <button type="button" className={`tab-btn ${tab === 'faculty' ? 'active' : ''}`} onClick={() => setTab('faculty')}>Faculty ({faculty.length})</button>
          <button type="button" className={`tab-btn ${tab === 'students' ? 'active' : ''}`} onClick={() => setTab('students')}>Students ({students.length})</button>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
          <Plus size={15} /> Add Faculty
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading users..." />
      ) : tab === 'faculty' ? (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Department</th><th>Designation</th><th>Courses</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {faculty.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{f.fullName}</strong></td>
                    <td>{f.email}</td>
                    <td>{f.department}</td>
                    <td>{f.designation}</td>
                    <td>{f.assignedCourses}</td>
                    <td><span className={`badge ${f.active ? 'badge-green' : 'badge-rose'}`}>{f.active ? 'Active' : 'Disabled'}</span></td>
                    <td>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleToggle(f.userId, f.active)}>
                        {f.active ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Enrollment #</th><th>Enrolled</th><th>Completed</th><th>Certs</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.fullName}</strong></td>
                    <td>{s.email}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{s.enrollmentNumber}</td>
                    <td>{s.enrolledCourses}</td>
                    <td>{s.completedCourses}</td>
                    <td>{s.certificatesEarned}</td>
                    <td><span className={`badge ${s.active ? 'badge-green' : 'badge-rose'}`}>{s.active ? 'Active' : 'Disabled'}</span></td>
                    <td>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleToggle(s.userId, s.active)}>
                        {s.active ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={showModal} title="Add Faculty Member" onClose={() => setShowModal(false)}>
        <form onSubmit={handleAddFaculty}>
          <div className="form-group"><label className="form-label">Full Name</label><input required className="form-control" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Email</label><input required type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Temporary Password</label><input required type="password" minLength={6} className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Department</label><input required className="form-control" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Designation</label><input className="form-control" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} /></div>
          </div>
          <div className="form-group"><label className="form-label">Expertise</label><input className="form-control" value={form.expertise} onChange={(e) => setForm({ ...form, expertise: e.target.value })} /></div>
          <button type="submit" className="btn btn-primary btn-block">Create Faculty Account</button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
