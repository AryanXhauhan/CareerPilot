import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Search, MapPin, DollarSign, Briefcase, Filter } from 'lucide-react';

function MatchRing({ score, size = 56 }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const color = score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444';
  return (
    <div className="score-ring" style={{ width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={7} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={7}
          strokeDasharray={circ} strokeDashoffset={circ - (circ * score / 100)} strokeLinecap="round" />
      </svg>
      <span style={{ position: 'absolute', fontWeight: 800, fontSize: 12, color }}>{score}%</span>
    </div>
  );
}

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [location, setLocation] = useState('');

  const fetchJobs = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (minScore) params.append('min_score', minScore);
    if (location) params.append('location', location);
    const { data } = await api.get(`/jobs?${params}`);
    setJobs(data);
    setLoading(false);
  };

  useEffect(() => { fetchJobs(); }, []);
  const handleSearch = (e) => { e.preventDefault(); fetchJobs(); };

  const scoreColor = (s) => s >= 70 ? 'badge-green' : s >= 40 ? 'badge-amber' : 'badge-red';

  return (
    <div className="page fade-up">
      <div className="page-header">
        <h1>Job Matches</h1>
        <p>Personalized job recommendations ranked by your skill fit</p>
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 2, minWidth: 200 }}>
          <Search size={15} />
          <input placeholder="Search role or company..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="search-bar" style={{ flex: 1, minWidth: 140 }}>
          <MapPin size={14} />
          <input placeholder="Location..." value={location} onChange={e => setLocation(e.target.value)} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 8 }}>
          <Filter size={14} style={{ color: 'var(--text3)' }} />
          <span style={{ fontSize: 13, color: 'var(--text2)', whiteSpace: 'nowrap' }}>Min:</span>
          <select style={{ background: 'none', border: 'none', color: 'var(--text)', fontSize: 13, outline: 'none', cursor: 'pointer' }} value={minScore} onChange={e => setMinScore(+e.target.value)}>
            {[0,20,40,60,80].map(v => <option key={v} value={v}>{v}%</option>)}
          </select>
        </div>
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {loading ? (
        <div className="loading-center"><div className="spinner" /><p>Matching jobs...</p></div>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <p style={{ fontSize: 13, color: 'var(--text2)' }}>{jobs.length} jobs found</p>
            <div style={{ display: 'flex', gap: 8, fontSize: 12, color: 'var(--text3)' }}>
              <span style={{ color: '#10b981' }}>● 70%+ Strong</span>
              <span style={{ color: '#f59e0b' }}>● 40%+ Good</span>
              <span style={{ color: '#ef4444' }}>● Below 40%</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {jobs.map(job => (
              <Link to={`/jobs/${job.id}`} key={job.id} className="job-card">
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <MatchRing score={job.match_score} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="job-title">{job.title}</div>
                    <div className="company"><Briefcase size={12} />{job.company}</div>
                    <div className="meta">
                      <span><MapPin size={11} />{job.location}</span>
                      <span><DollarSign size={11} />₹{(job.salary_min/100000).toFixed(0)}–{(job.salary_max/100000).toFixed(0)} LPA</span>
                      <span>🎯 {job.skill_count} skills required</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                    <span className={`badge ${scoreColor(job.match_score)}`}>
                      {job.match_score >= 70 ? '🔥 Strong Match' : job.match_score >= 40 ? '✅ Good Match' : '📈 Needs Work'}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--text3)' }}>{job.job_type}</span>
                  </div>
                </div>
              </Link>
            ))}
            {!jobs.length && <div className="empty-state"><Briefcase size={32} /><p>No jobs match your filters</p></div>}
          </div>
        </>
      )}
    </div>
  );
}
