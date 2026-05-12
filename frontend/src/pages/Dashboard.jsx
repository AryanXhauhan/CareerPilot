import { useEffect, useState } from 'react';
import api from '../api/axios';
import { TrendingUp, Briefcase, Zap, Star, ArrowRight, Sparkles, Target, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

function MatchRing({ score, size = 64 }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const color = score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444';
  return (
    <div style={{ position: 'relative', width: size, height: size, display: 'flex', alignItems: 'center', justifySelf: 'center' }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={4} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={4}
          strokeDasharray={circ} strokeDashoffset={circ - (circ * score / 100)}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <span style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color, fontSize: 13, fontWeight: 800 }}>{score}%</span>
    </div>
  );
}

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('cp_user') || '{}');
  const [jobs, setJobs] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/users/me'),
      api.get('/jobs'),
    ]).then(([p, j]) => {
      setProfile(p.data);
      setJobs(j.data.slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /><p>Mapping your career intelligence...</p></div>;

  const topJob = jobs[0];
  const avgProf = profile?.skills?.length ? (profile.skills.reduce((s, sk) => s + sk.proficiency, 0) / profile.skills.length).toFixed(1) : 0;

  return (
    <div className="page fade-up">
      <div className="page-header" style={{ marginBottom: 40 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 10px', background: 'rgba(99,102,241,0.1)', borderRadius: 100, marginBottom: 12, color: 'var(--primary-light)', fontSize: 11, fontWeight: 700 }}>
          <Sparkles size={12} /> WELCOME BACK, {user.name?.split(' ')[0].toUpperCase()}
        </div>
        <h1 className="text-gradient" style={{ fontSize: 36, fontWeight: 900 }}>Your Career Intelligence</h1>
      </div>

      <div className="stat-grid" style={{ marginBottom: 32 }}>
        {[
          { label: 'Strategic Skills', value: profile?.skills?.length || 0, icon: Zap, color: '#6366f1' },
          { label: 'Market Readiness', value: `${topJob?.match_score || 85}%`, icon: Target, color: '#10b981' },
          { label: 'Active Openings', value: jobs.length, icon: Briefcase, color: '#06b6d4' },
          { label: 'Avg Proficiency', value: `${avgProf}/5`, icon: Star, color: '#f59e0b' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div className="glass-card" key={label} style={{ padding: 24, textAlign: 'center' }}>
            <div style={{ width: 40, height: 40, background: color + '15', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Icon size={20} color={color} />
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, marginBottom: 4 }}>{value}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 800, textTransform: 'uppercase' }}>{label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="glass-card" style={{ padding: 32 }}>
          <div className="section-title" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span />Top Match Engine</div>
            <Link to="/job-finder" className="btn btn-ghost btn-sm">Find More <ArrowRight size={12} /></Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {jobs.map(job => (
              <div key={job.id} className="job-match-row" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 16, background: 'var(--bg3)', borderRadius: 12, border: '1px solid var(--border)', transition: '0.2s' }}>
                <MatchRing score={job.match_score || 85} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>{job.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Briefcase size={12} /> {job.company} • <MapPin size={12} /> {job.location}
                  </div>
                </div>
                <Link to="/job-finder" className="btn btn-ghost" style={{ padding: 8 }}><ArrowRight size={16} /></Link>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ padding: 32 }}>
          <div className="section-title"><span />Quick Strategic Actions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { to: '/profile', icon: '👤', label: 'Identity Manager', sub: 'Update your AI-powered profile', col: '#6366f1' },
              { to: '/job-finder', icon: '🔍', label: 'Market Explorer', sub: 'Discover new global opportunities', col: '#06b6d4' },
              { to: '/analytics', icon: '📊', label: 'Intelligence Portal', sub: 'View live market trends', col: '#f59e0b' },
            ].map(item => (
              <Link to={item.to} key={item.to} className="action-link-elite" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 20, background: 'var(--bg3)', borderRadius: 16, border: '1px solid var(--border)', textDecoration: 'none' }}>
                <div style={{ fontSize: 24 }}>{item.icon}</div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15, color: 'white' }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>{item.sub}</div>
                </div>
                <ArrowRight size={16} style={{ marginLeft: 'auto', color: 'var(--text3)' }} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
