import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

export default function Navbar() {
  const { user, logout, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Home</NavLink>
          <NavLink to="/courses" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Courses</NavLink>
          <NavLink to="/verify-certificate" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Verify Certificate</NavLink>
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <Link to={getDashboardPath()} className="btn btn-primary btn-sm">
                <LayoutDashboard size={15} />
                Dashboard
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm" title="Sign out">
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm mobile-menu-btn"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div style={{ borderTop: '1px solid var(--border)', background: '#fff', padding: '12px 24px 18px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <Link to="/" className="nav-link" onClick={() => setOpen(false)}>Home</Link>
            <Link to="/courses" className="nav-link" onClick={() => setOpen(false)}>Courses</Link>
            <Link to="/verify-certificate" className="nav-link" onClick={() => setOpen(false)}>Verify Certificate</Link>
          </div>
        </div>
      )}
    </header>
  );
}
