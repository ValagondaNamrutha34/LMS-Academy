import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

export default function DashboardLayout({ title, subtitle, navItems, theme, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const resolvedTheme = theme || (
    user?.role === 'ROLE_ADMIN' ? 'admin'
      : user?.role === 'ROLE_FACULTY' ? 'faculty'
        : 'student'
  );

  const roleLabel =
    user?.role === 'ROLE_ADMIN' ? 'Administrator'
      : user?.role === 'ROLE_FACULTY' ? 'Faculty Instructor'
        : 'Student Learner';

  const roleBadgeClass =
    resolvedTheme === 'admin' ? 'badge-amber'
      : resolvedTheme === 'faculty' ? 'badge-navy'
        : 'badge-blue';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className={`dashboard-shell theme-${resolvedTheme}`}>
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link to="/"><Logo light /></Link>
          <button
            type="button"
            className="mobile-menu-btn btn btn-ghost btn-sm"
            style={{ color: '#fff' }}
            onClick={() => setSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-role">
          <strong>{user?.fullName}</strong>
          <span style={{ color: '#7dd3fc' }}>{roleLabel}</span>
          {user?.enrollmentNumber && (
            <div style={{ color: '#94a3b8', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', marginTop: 4 }}>
              {user.enrollmentNumber}
            </div>
          )}
          {user?.department && (
            <div style={{ color: '#94a3b8', fontSize: '0.74rem', marginTop: 2 }}>
              {user.department}
            </div>
          )}
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div style={{ borderTop: '1px solid rgba(148,163,184,0.18)', paddingTop: 12, marginTop: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Link to="/courses" className="sidebar-link">
            <ExternalLink size={16} />
            <span>Browse Catalog</span>
          </Link>
          <button type="button" onClick={handleLogout} className="sidebar-link" style={{ color: '#fca5a5' }}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={17} />
            </button>
            <div>
              <h2 style={{ fontSize: '1.12rem', color: 'var(--navy)' }}>{title}</h2>
              {subtitle && <p style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{subtitle}</p>}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className={`badge ${roleBadgeClass}`}>{roleLabel}</span>
          </div>
        </header>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
