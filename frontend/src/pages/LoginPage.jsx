import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';
import Logo from '../components/Logo';

export default function LoginPage() {
  const { login, getDashboardPath } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await login(email, password);
      showToast(`Welcome back, ${res.fullName}!`);
      const from = location.state?.from;
      navigate(from || getDashboardPath(res.role), { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (eVal, pVal) => {
    setEmail(eVal);
    setPassword(pVal);
    setError('');
  };

  return (
    <>
      <Navbar />
      <div className="auth-page">
        <div className="auth-brand-panel">
          <Logo light />
          <div>
            <h1 style={{ fontSize: '2.3rem', marginBottom: 14, color: '#fff' }}>
              One platform for learners, faculty &amp; administrators.
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: '1rem', maxWidth: 440 }}>
              Role-based JWT authentication secured with BCrypt encryption and real-time MySQL persistence.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 28, color: '#7dd3fc', fontSize: '0.88rem' }}>
              <ShieldCheck size={18} /> Protected endpoints for Admin, Faculty &amp; Student roles
            </div>
          </div>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>LMS Academy &copy; {new Date().getFullYear()}</div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-card">
            <h2 style={{ fontSize: '1.6rem', color: 'var(--navy)', marginBottom: 6 }}>Sign in to your account</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 22 }}>
              Enter your email and password to access your dashboard.
            </p>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} color="var(--text-light)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="email"
                    required
                    className="form-control"
                    style={{ paddingLeft: 38 }}
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} color="var(--text-light)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="password"
                    required
                    className="form-control"
                    style={{ paddingLeft: 38 }}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn btn-primary btn-block btn-lg" style={{ marginTop: 6 }}>
                {submitting ? 'Signing in...' : 'Sign In'} <ArrowRight size={17} />
              </button>
            </form>

            <p style={{ textAlign: 'center', fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 18 }}>
              New student? <Link to="/register" style={{ color: 'var(--indigo)', fontWeight: 600 }}>Create an account</Link>
            </p>

            <div className="demo-creds">
              <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: 6 }}>Sample Accounts (click to fill)</div>
              <div className="demo-cred-row">
                <span><strong>Admin:</strong> admin@lmsacademy.com</span>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('admin@lmsacademy.com', 'Admin@123')}>Fill</button>
              </div>
              <div className="demo-cred-row">
                <span><strong>Faculty:</strong> aarav.sharma@lmsacademy.com</span>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('aarav.sharma@lmsacademy.com', 'Faculty@123')}>Fill</button>
              </div>
              <div className="demo-cred-row">
                <span><strong>Student:</strong> student@lmsacademy.com</span>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('student@lmsacademy.com', 'Student@123')}>Fill</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
