import { useState } from 'react';
import { Award, CheckCircle2, Search } from 'lucide-react';
import { api } from '../api/client';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function CertificateVerifyPage() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await api.get(`/certificates/verify/${encodeURIComponent(code.trim())}`);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Certificate not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="container" style={{ maxWidth: 680, padding: '60px 24px 90px' }}>
        <div style={{ textAlign: 'center', marginBottom: 30 }}>
          <div style={{ width: 58, height: 58, borderRadius: 16, background: '#eff6ff', color: 'var(--indigo)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
            <Award size={28} />
          </div>
          <h1 style={{ fontSize: '2rem', color: 'var(--navy)' }}>Verify a Certificate</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>
            Enter a unique LMS Academy Certificate ID to confirm authenticity.
          </p>
        </div>

        <form onSubmit={handleVerify} className="card card-pad" style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
          <div className="search-input-wrap">
            <Search size={17} />
            <input
              type="text"
              className="form-control"
              placeholder="e.g. LMSA-2026-1-STU001"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Checking...' : 'Verify'}
          </button>
        </form>

        {error && <div className="alert alert-error">{error}</div>}

        {result && (
          <div className="cert-preview">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#047857', fontWeight: 700, marginBottom: 14 }}>
              <CheckCircle2 size={20} /> Authentic LMS Academy Certificate
            </div>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--navy)' }}>{result.studentName}</h2>
            <p style={{ color: 'var(--text-muted)', margin: '6px 0 14px' }}>
              Successfully completed <strong>{result.courseTitle}</strong> ({result.categoryName})
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, fontSize: '0.88rem', borderTop: '1px solid var(--border)', paddingTop: 14 }}>
              <div><span style={{ color: 'var(--text-light)' }}>Certificate ID:</span><br /><strong style={{ fontFamily: 'var(--font-mono)' }}>{result.certificateCode}</strong></div>
              <div><span style={{ color: 'var(--text-light)' }}>Issued Date:</span><br /><strong>{result.issuedDate}</strong></div>
              <div><span style={{ color: 'var(--text-light)' }}>Final Exam Score:</span><br /><strong>{result.finalScorePercent}%</strong></div>
              <div><span style={{ color: 'var(--text-light)' }}>Instructor:</span><br /><strong>{result.facultyName}</strong></div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
