import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, BookOpen } from 'lucide-react';
import { api } from '../api/client';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CourseCard from '../components/CourseCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function CoursesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || '');
  const [difficulty, setDifficulty] = useState(searchParams.get('difficulty') || 'ALL');

  useEffect(() => {
    api.get('/public/categories').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      setError('');
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (categoryId) qs.set('categoryId', categoryId);
      if (difficulty && difficulty !== 'ALL') qs.set('difficulty', difficulty);

      api.get(`/public/courses?${qs.toString()}`)
        .then((data) => setCourses(data || []))
        .catch((err) => setError(err.message || 'Unable to load courses'))
        .finally(() => setLoading(false));

      const next = {};
      if (search.trim()) next.search = search.trim();
      if (categoryId) next.categoryId = categoryId;
      if (difficulty && difficulty !== 'ALL') next.difficulty = difficulty;
      setSearchParams(next, { replace: true });
    }, 180);
    return () => clearTimeout(timer);
  }, [search, categoryId, difficulty]);

  const clearFilters = () => {
    setSearch('');
    setCategoryId('');
    setDifficulty('ALL');
  };

  return (
    <>
      <Navbar />
      <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e3a8a)', color: '#fff', padding: '44px 0' }}>
        <div className="container">
          <div style={{ fontSize: '0.8rem', color: '#7dd3fc', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Course Catalog
          </div>
          <h1 style={{ fontSize: '2.2rem', marginTop: 6, color: '#fff' }}>Explore All Courses</h1>
          <p style={{ color: '#cbd5e1', marginTop: 8, maxWidth: 580 }}>
            Search across Programming, Web Development, Databases, Computer Science, AI, and Cloud courses.
          </p>
        </div>
      </div>

      <main className="container" style={{ paddingTop: 30, paddingBottom: 60 }}>
        <div className="filter-bar">
          <div className="search-input-wrap">
            <Search size={17} />
            <input
              type="text"
              className="form-control"
              placeholder="Search by title, topic, or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <SlidersHorizontal size={16} color="var(--text-light)" />
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 170 }}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.courseCount})</option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 150 }}
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="ALL">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            {(search || categoryId || difficulty !== 'ALL') && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
                Clear
              </button>
            )}
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <LoadingSpinner text="Fetching courses..." />
        ) : courses.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No courses match your filters"
            description="Try a different keyword or reset the category and difficulty filters."
            action={<button type="button" className="btn btn-primary btn-sm" onClick={clearFilters}>Show All Courses</button>}
          />
        ) : (
          <>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: 16 }}>
              Showing <strong>{courses.length}</strong> course{courses.length === 1 ? '' : 's'}
            </div>
            <div className="courses-grid">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
