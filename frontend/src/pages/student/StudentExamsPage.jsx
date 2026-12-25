import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, PlayCircle } from 'lucide-react';
import { api } from '../../api/client';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { STUDENT_NAV } from './StudentDashboard';

export default function StudentExamsPage() {
  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/student/exams').catch(() => []),
      api.get('/student/results').catch(() => []),
    ]).then(([ex, res]) => {
      setExams(ex || []);
      setResults(res || []);
      setLoading(false);
    });
  }, []);

  return (
    <DashboardLayout title="Exams & Results" subtitle="Take assessments for your enrolled courses and review marks" navItems={STUDENT_NAV}>
      {loading ? (
        <LoadingSpinner text="Loading exams..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card card-pad">
            <h3 style={{ fontSize: '1.12rem', color: 'var(--navy)', marginBottom: 16 }}>Available Exams</h3>
            {exams.length === 0 ? (
              <EmptyState
                icon={ClipboardCheck}
                title="No exams unlocked yet"
                description="Enroll in a course to unlock its examination."
                action={<Link to="/courses" className="btn btn-primary btn-sm">Browse Courses</Link>}
              />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Exam Title</th>
                      <th>Course</th>
                      <th>Questions</th>
                      <th>Duration</th>
                      <th>Best Score</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exams.map((ex) => (
                      <tr key={ex.id}>
                        <td><strong>{ex.title}</strong></td>
                        <td>{ex.courseTitle}</td>
                        <td>{ex.questionCount}</td>
                        <td>{ex.durationMinutes} min</td>
                        <td>
                          {ex.attempted ? (
                            <span className={`badge ${ex.passed ? 'badge-green' : 'badge-rose'}`}>
                              {ex.bestScorePercent}% ({ex.passed ? 'Pass' : 'Fail'})
                            </span>
                          ) : (
                            <span className="badge badge-slate">Not Attempted</span>
                          )}
                        </td>
                        <td>
                          <Link to={`/exams/${ex.id}`} className="btn btn-primary btn-sm">
                            <PlayCircle size={14} /> {ex.attempted ? 'Retake' : 'Start Exam'}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card card-pad">
            <h3 style={{ fontSize: '1.12rem', color: 'var(--navy)', marginBottom: 16 }}>My Attempt History</h3>
            {results.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Your completed exams will appear here.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Exam</th>
                      <th>Course</th>
                      <th>Correct</th>
                      <th>Marks</th>
                      <th>Percentage</th>
                      <th>Result</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r) => (
                      <tr key={r.id}>
                        <td><strong>{r.examTitle}</strong></td>
                        <td>{r.courseTitle}</td>
                        <td>{r.correctCount}/{r.totalQuestions}</td>
                        <td>{r.obtainedMarks}/{r.totalMarks}</td>
                        <td>{r.percentage}%</td>
                        <td><span className={`badge ${r.passed ? 'badge-green' : 'badge-rose'}`}>{r.passed ? 'Passed' : 'Failed'}</span></td>
                        <td style={{ fontSize: '0.82rem', color: 'var(--text-light)' }}>{new Date(r.evaluatedAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
