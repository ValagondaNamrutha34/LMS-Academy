import { Link } from 'react-router-dom';
import { BookOpen, Clock, Users, ArrowRight } from 'lucide-react';

function difficultyBadge(diff) {
  if (!diff) return 'badge-slate';
  const d = diff.toLowerCase();
  if (d === 'beginner') return 'badge-green';
  if (d === 'intermediate') return 'badge-blue';
  return 'badge-amber';
}

export default function CourseCard({ course }) {
  return (
    <Link to={`/courses/${course.id}`} className="course-card">
      <div className="course-thumb">
        <img
          src={course.thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80'}
          alt={course.title}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <span className="course-thumb-badge">{course.categoryName}</span>
      </div>
      <div className="course-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <span className={`badge ${difficultyBadge(course.difficulty)}`}>{course.difficulty}</span>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-light)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Users size={13} /> {course.enrollmentCount || 0}
          </span>
        </div>
        <h3 className="course-title">{course.title}</h3>
        <p className="course-desc">{course.description}</p>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 500 }}>
          By {course.facultyName || 'LMS Faculty'}
        </div>
        <div className="course-meta">
          <span><BookOpen size={13} /> {course.lessonCount || 0} Lessons</span>
          <span><Clock size={13} /> {course.duration}</span>
          <span style={{ color: 'var(--indigo)', fontWeight: 600 }}>View <ArrowRight size={13} /></span>
        </div>
      </div>
    </Link>
  );
}
