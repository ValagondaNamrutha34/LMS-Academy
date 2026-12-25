import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Award, BookOpen, Brain, CheckCircle2, Cloud, Code2, Cpu,
  Database, Globe, PlayCircle, ShieldCheck, Sparkles, Video
} from 'lucide-react';
import { api } from '../api/client';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CourseCard from '../components/CourseCard';
import LoadingSpinner from '../components/LoadingSpinner';

const ICON_MAP = {
  code: Code2,
  globe: Globe,
  database: Database,
  cpu: Cpu,
  brain: Brain,
  cloud: Cloud,
};

export default function HomePage() {
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/public/stats').catch(() => null),
      api.get('/public/categories').catch(() => []),
      api.get('/public/courses').catch(() => []),
    ]).then(([s, cats, crs]) => {
      setStats(s);
      setCategories(cats || []);
      setCourses((crs || []).slice(0, 6));
      setLoading(false);
    });
  }, []);

  return (
    <>
      <Navbar />

      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-pill">
              <Sparkles size={14} /> Structured Tech Mastery &bull; Real Verified Certificates
            </div>
            <h1>
              Advance your career with <span>LMS Academy</span>
            </h1>
            <p>
              Master programming, full-stack web engineering, databases, AI, and cloud architecture with
              curated video lessons, searchable transcripts, timed exams, and downloadable PDF certificates.
            </p>
            <div className="hero-actions">
              <Link to="/courses" className="btn btn-cyan btn-lg">
                Explore {stats?.totalCourses ?? 24} Courses <ArrowRight size={18} />
              </Link>
              <Link to="/register" className="btn btn-outline btn-lg" style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>
                Start Learning Free
              </Link>
            </div>
            <div className="hero-stats">
              <div>
                <div className="hero-stat-val">{stats?.totalCourses ?? 24}</div>
                <div className="hero-stat-lbl">Curated Courses</div>
              </div>
              <div>
                <div className="hero-stat-val">{stats?.totalFaculty ?? 4}</div>
                <div className="hero-stat-lbl">Expert Faculty</div>
              </div>
              <div>
                <div className="hero-stat-val">{stats?.totalStudents ?? 0}+</div>
                <div className="hero-stat-lbl">Active Students</div>
              </div>
              <div>
                <div className="hero-stat-val">{stats?.totalExams ?? 24}</div>
                <div className="hero-stat-lbl">Graded Exams</div>
              </div>
            </div>
          </div>

          <div className="hero-preview">
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#7dd3fc', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
              Inside the LMS Academy Platform
            </div>
            <div className="hero-preview-item">
              <div className="hero-preview-icon" style={{ background: 'rgba(14,165,233,0.2)', color: '#38bdf8' }}>
                <Video size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.94rem' }}>Video Lessons + Transcripts</div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Study notes and completion tracking synced to MySQL</div>
              </div>
            </div>
            <div className="hero-preview-item">
              <div className="hero-preview-icon" style={{ background: 'rgba(99,102,241,0.24)', color: '#a5b4fc' }}>
                <ShieldCheck size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.94rem' }}>Timed Examination Portal</div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Countdown timer, auto-evaluation &amp; instant results</div>
              </div>
            </div>
            <div className="hero-preview-item">
              <div className="hero-preview-icon" style={{ background: 'rgba(16,185,129,0.22)', color: '#6ee7b7' }}>
                <Award size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.94rem' }}>Branded PDF Certificates</div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Unique certificate IDs verifiable directly on the portal</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Browse by Track</div>
              <h2 className="section-title">Learning Categories</h2>
              <p className="section-sub">Focused curricula designed for beginners through advanced engineers.</p>
            </div>
            <Link to="/courses" className="btn btn-outline btn-sm">View All Courses <ArrowRight size={15} /></Link>
          </div>

          <div className="category-grid">
            {categories.map((cat) => {
              const Icon = ICON_MAP[cat.icon] || BookOpen;
              return (
                <Link key={cat.id} to={`/courses?categoryId=${cat.id}`} className="category-card">
                  <div className="category-icon"><Icon size={22} /></div>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '0.96rem' }}>{cat.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: 2 }}>
                      {cat.courseCount} courses
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: '#fff', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">Popular Curriculum</div>
              <h2 className="section-title">Featured Courses</h2>
              <p className="section-sub">Every course includes structured modules, video lessons, notes, and a final exam.</p>
            </div>
            <Link to="/courses" className="btn btn-primary btn-sm">Browse All {stats?.totalCourses ?? 24} Courses</Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading featured courses..." />
          ) : (
            <div className="courses-grid">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{
            background: 'linear-gradient(135deg, #0f172a, #1e3a8a)',
            borderRadius: 22,
            padding: '48px 40px',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 24,
          }}>
            <div style={{ maxWidth: 620 }}>
              <h2 style={{ fontSize: '1.9rem', marginBottom: 10, color: '#fff' }}>Ready to earn your next credential?</h2>
              <p style={{ color: '#cbd5e1', fontSize: '0.98rem' }}>
                Join LMS Academy as a student to track progress lesson-by-lesson, take proctored MCQ assessments,
                and download verifiable PDF completion certificates.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginTop: 18, fontSize: '0.86rem', color: '#bae6fd' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><CheckCircle2 size={16} /> Free Enrollment</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><PlayCircle size={16} /> Video + Transcripts</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Award size={16} /> Instant PDF Certificates</span>
              </div>
            </div>
            <Link to="/register" className="btn btn-cyan btn-lg">
              Create Student Account <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
