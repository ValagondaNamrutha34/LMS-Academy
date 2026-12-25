import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, Award, BarChart3, BookOpen, CheckCircle2, ClipboardCheck,
  FolderKanban, GraduationCap, Lock, Mail, ShieldCheck, Users, Video
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Navbar from '../components/Navbar';
import Logo from '../components/Logo';

const ROLES = [
  {
    key: 'student',
    roleEnum: 'ROLE_STUDENT',
    label: 'Student',
    title: 'Student Learning Portal',
    subtitle: 'Access course enrollment, video lessons, transcripts, timed exams, and PDF certificates.',
    accent: '#2563eb',
    accentBg: '#eff6ff',
    accentBorder: '#bfdbfe',
    gradient: 'radial-gradient(circle at 18% 18%, rgba(14, 165, 233, 0.28), transparent 45%), linear-gradient(155deg, #0b1120 0%, #172554 100%)',
    icon: GraduationCap,
    demoEmail: 'student@lmsacademy.com',
    demoPass: 'Student@123',
    demoNote: 'Demo Student: Rohan Mehta',
    features: [
      { icon: BookOpen, text: 'Browse & enroll in all 24 courses with full syllabus & details' },
      { icon: Video, text: 'Watch video lessons with transcripts, study notes & progress tracking' },
      { icon: ClipboardCheck, text: 'Take timed MCQ exams with automatic grading & results' },
      { icon: Award, text: 'Unlock & download verified PDF completion certificates' },
    ],
  },
  {
    key: 'faculty',
    roleEnum: 'ROLE_FACULTY',
    label: 'Faculty',
    title: 'Faculty Teaching Portal',
    subtitle: 'Manage assigned courses, publish lessons & videos, build exams, and track student progress.',
    accent: '#7c3aed',
    accentBg: '#f5f3ff',
    accentBorder: '#ddd6fe',
    gradient: 'radial-gradient(circle at 18% 18%, rgba(139, 92, 246, 0.28), transparent 45%), linear-gradient(155deg, #0b1120 0%, #2e1065 100%)',
    icon: BookOpen,
    demoEmail: 'aarav.sharma@lmsacademy.com',
    demoPass: 'Faculty@123',
    demoNote: 'Demo Faculty: Dr. Aarav Sharma',
    features: [
      { icon: FolderKanban, text: 'Create & update courses assigned to your department' },
      { icon: Video, text: 'Upload video lesson links, descriptions, transcripts & study notes' },
      { icon: ClipboardCheck, text: 'Build quizzes, timed exams & MCQ question banks' },
      { icon: Users, text: 'View enrolled students, completion progress & exam scores' },
    ],
  },
  {
    key: 'admin',
    roleEnum: 'ROLE_ADMIN',
    label: 'Admin',
    title: 'Administrator Console',
    subtitle: 'Full platform governance across courses, categories, faculty, students, results, and credentials.',
    accent: '#0f172a',
    accentBg: '#f1f5f9',
    accentBorder: '#cbd5e1',
    gradient: 'radial-gradient(circle at 18% 18%, rgba(245, 158, 11, 0.22), transparent 45%), linear-gradient(155deg, #090d16 0%, #1e293b 100%)',
    icon: ShieldCheck,
    demoEmail: 'admin@lmsacademy.com',
    demoPass: 'Admin@123',
    demoNote: 'Demo Admin: System Administrator',
    features: [
      { icon: BarChart3, text: 'Live platform analytics: students, faculty, courses & category charts' },
      { icon: FolderKanban, text: 'Add, edit, assign faculty & delete courses and categories' },
      { icon: Users, text: 'Create faculty accounts & enable/disable student or faculty access' },
      { icon: Award, text: 'Monitor all enrollments, exam results & issued PDF certificates' },
    ],
  },
];

export default function LoginPage() {
  const { login, getDashboardPath } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialKey = ROLES.some((r) => r.key === searchParams.get('role'))
    ? searchParams.get('role')
    : 'student';

  const [selectedRoleKey, setSelectedRoleKey] = useState(initialKey);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const activeRole = ROLES.find((r) => r.key === selectedRoleKey) || ROLES[0];
  const ActiveIcon = activeRole.icon;

  const handleSelectRole = (key) => {
    setSelectedRoleKey(key);
    setError('');
    setEmail('');
    setPassword('');
    setSearchParams({ role: key }, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await login(email, password, activeRole.roleEnum);
      showToast(`Signed in as ${activeRole.label} — welcome, ${res.fullName}!`);
      const from = location.state?.from;
      navigate(from || getDashboardPath(res.role), { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setEmail(activeRole.demoEmail);
    setPassword(activeRole.demoPass);
    setError('');
  };

  return (
    <>
      <Navbar />
      <div className="auth-page">
        {/* Dynamic Role-Specific Left Panel */}
        <div className="auth-brand-panel" style={{ background: activeRole.gradient, transition: 'background 0.3s ease' }}>
          <Logo light />

          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.18)',
              fontSize: '0.78rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: '#e2e8f0',
              marginBottom: 18,
            }}>
              <ActiveIcon size={15} /> {activeRole.label} Access
            </div>

            <h1 style={{ fontSize: '2.25rem', marginBottom: 12, color: '#fff' }}>
              {activeRole.title}
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: '0.98rem', maxWidth: 460, marginBottom: 28 }}>
              {activeRole.subtitle}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {activeRole.features.map((f, idx) => {
                const FIcon = f.icon;
                return (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '11px 14px',
                    borderRadius: 12,
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    fontSize: '0.89rem',
                    color: '#f1f5f9',
                  }}>
                    <FIcon size={18} color="#7dd3fc" style={{ flexShrink: 0 }} />
                    <span>{f.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: '#94a3b8' }}>
            <CheckCircle2 size={15} color="#6ee7b7" />
            Protected by Spring Security JWT &amp; BCrypt role verification
          </div>
        </div>

        {/* Right Role Picker + Login Form */}
        <div className="auth-form-panel">
          <div className="auth-card" style={{ maxWidth: 500 }}>
            <div style={{ marginBottom: 18 }}>
              <h2 style={{ fontSize: '1.55rem', color: 'var(--navy)', marginBottom: 4 }}>
                Who is signing in?
              </h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                First choose your role, then enter your credentials to open your dedicated portal.
              </p>
            </div>

            {/* 3 Role Selector Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 22 }}>
              {ROLES.map((r) => {
                const Icon = r.icon;
                const active = r.key === selectedRoleKey;
                return (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => handleSelectRole(r.key)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 7,
                      padding: '14px 10px',
                      borderRadius: 12,
                      cursor: 'pointer',
                      border: `2px solid ${active ? r.accent : 'var(--border)'}`,
                      background: active ? r.accentBg : '#fff',
                      color: active ? r.accent : 'var(--text-muted)',
                      fontWeight: active ? 700 : 600,
                      fontSize: '0.88rem',
                      transition: 'all 0.16s ease',
                      boxShadow: active ? '0 4px 12px rgba(15,23,42,0.08)' : 'none',
                    }}
                  >
                    <span style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: active ? r.accent : 'var(--surface-alt)',
                      color: active ? '#fff' : 'var(--text-light)',
                    }}>
                      <Icon size={18} />
                    </span>
                    <span>{r.label}</span>
                  </button>
                );
              })}
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">{activeRole.label} Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} color="var(--text-light)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="email"
                    required
                    className="form-control"
                    style={{ paddingLeft: 38 }}
                    placeholder={activeRole.demoEmail}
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
                    placeholder={`Enter your ${activeRole.label.toLowerCase()} password`}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-block btn-lg"
                style={{
                  marginTop: 6,
                  background: activeRole.accent,
                  color: '#fff',
                  boxShadow: '0 6px 16px rgba(15,23,42,0.16)',
                }}
              >
                {submitting ? `Signing in as ${activeRole.label}...` : `Sign In as ${activeRole.label}`}
                <ArrowRight size={17} />
              </button>
            </form>

            {/* Role-specific footnote */}
            <p style={{ textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 16 }}>
              {selectedRoleKey === 'student' && (
                <>New student? <Link to="/register" style={{ color: 'var(--indigo)', fontWeight: 600 }}>Create a student account</Link></>
              )}
              {selectedRoleKey === 'faculty' && (
                <>Faculty accounts are provisioned by the LMS Academy Administrator.</>
              )}
              {selectedRoleKey === 'admin' && (
                <>Restricted access for authorized LMS Academy Administrators only.</>
              )}
            </p>

            {/* One-click demo fill for the selected role */}
            <div className="demo-creds" style={{ background: activeRole.accentBg, borderColor: activeRole.accentBorder }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '0.82rem' }}>{activeRole.demoNote}</div>
                  <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {activeRole.demoEmail}
                  </div>
                </div>
                <button type="button" className="btn btn-outline btn-sm" onClick={fillDemo} style={{ background: '#fff' }}>
                  Fill {activeRole.label} Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
