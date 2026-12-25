import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo light />
            <p style={{ marginTop: 14, fontSize: '0.87rem', maxWidth: 320, lineHeight: 1.65 }}>
              A modern full-stack learning management platform delivering structured courses, video lessons,
              verified exams, and downloadable PDF certificates.
            </p>
          </div>
          <div>
            <h4>Platform</h4>
            <Link to="/courses">Browse Courses</Link>
            <Link to="/verify-certificate">Verify Certificate</Link>
            <Link to="/register">Student Registration</Link>
            <Link to="/login">Sign In</Link>
          </div>
          <div>
            <h4>Top Tracks</h4>
            <Link to="/courses?search=Python">Python Programming</Link>
            <Link to="/courses?search=React">React.js &amp; Web Dev</Link>
            <Link to="/courses?search=Data">Data Science &amp; AI</Link>
            <Link to="/courses?search=AWS">Cloud &amp; AWS</Link>
          </div>
          <div>
            <h4>Portals</h4>
            <Link to="/student">Student Portal</Link>
            <Link to="/faculty">Faculty Portal</Link>
            <Link to="/admin">Admin Console</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} LMS Academy. All rights reserved.</span>
          <span>Built with React, Spring Boot 3, Spring Security &amp; MySQL</span>
        </div>
      </div>
    </footer>
  );
}
