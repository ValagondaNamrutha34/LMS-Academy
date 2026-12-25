import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';
import Logo from '../components/Logo';

export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    educationLevel: 'Undergraduate',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      showToast('Account created! Welcome to LMS Academy.');
      navigate('/student', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="auth-page">
        <div className="auth-brand-panel">
          <Logo light />
          <div>
            <h1 style={{ fontSize: '2.2rem', marginBottom: 16, color: '#fff' }}>Start learning without limits.</h1>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, color: '#cbd5e1', fontSize: '0.96rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><BookOpen size={18} color="#38bdf8" /> Instant access to 24 structured courses</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><CheckCircle2 size={18} color="#6ee7b7" /> Track lesson completion &amp; exam results</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Award size={18} color="#fcd34d" /> Earn downloadable PDF completion certificates</span>
            </div>
          </div>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Your student profile is saved securely in MySQL.</div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-card">
            <h2 style={{ fontSize: '1.55rem', color: 'var(--navy)', marginBottom: 6 }}>Create Student Account</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 20 }}>
              Register once to enroll in courses, take exams, and earn certificates.
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  className="form-control"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  required
                  className="form-control"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    className="form-control"
                    placeholder="Min 6 characters"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone (optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="+1-555-0100"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Education Level</label>
                <select
                  className="form-control"
                  value={form.educationLevel}
                  onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}
                >
                  <option>High School</option>
                  <option>Undergraduate</option>
                  <option>Postgraduate</option>
                  <option>Working Professional</option>
                </select>
              </div>

              <button type="submit" disabled={submitting} className="btn btn-primary btn-block btn-lg">
                {submitting ? 'Creating Account...' : 'Register as Student'} <ArrowRight size={17} />
              </button>
            </form>

            <p style={{ textAlign: 'center', fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 18 }}>
              Already have an account? <Link to="/login" style={{ color: 'var(--indigo)', fontWeight: 600 }}>Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
