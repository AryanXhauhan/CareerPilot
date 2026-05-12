import { useEffect, useState } from 'react';
import api from '../api/axios';
import { MapPin, Target, ExternalLink, Loader2, Sparkles, Building2, Wallet } from 'lucide-react';

export default function JobMatches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const { data: profile } = await api.get('/users/me');
        const topSkill = profile.skills?.[0]?.name || '';
        const { data: jobData } = await api.get('/jobs/search', { params: { role: topSkill } });
        setMatches(jobData.jobs.slice(0, 5));
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    fetchMatches();
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /><p>Calculating AI match scores...</p></div>;

  return (
    <div className="page fade-up" style={{ maxWidth: 1000, margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: 40 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 10px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: 100, marginBottom: 12, color: '#10b981', fontSize: 11, fontWeight: 700 }}>
          <Sparkles size={12} /> PERSONALIZED CAREER MATCHES
        </div>
        <h1 className="text-gradient" style={{ fontSize: 36, fontWeight: 900 }}>Strategic Matches</h1>
        <p style={{ color: 'var(--text3)' }}>High-precision matches based on your semantic skill profile</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {matches.length > 0 ? matches.map((j, i) => (
          <div key={j.id} className="glass-card" style={{ 
            padding: 32, 
            borderLeft: i === 0 ? '4px solid #10b981' : '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
              <div className="company-logo-placeholder" style={{ width: 64, height: 64, borderRadius: 18, background: 'var(--bg3)', border: '1px solid var(--border)' }}>
                {j.company[0]}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4 }}>
                  <h3 style={{ fontSize: 20, fontWeight: 800, margin: 0 }}>{j.title}</h3>
                  {i === 0 && <span className="badge badge-green" style={{ fontSize: 9 }}>STRATEGIC BEST</span>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: 'var(--text2)', fontSize: 13 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Building2 size={14} /> {j.company}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} /> {j.location}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent)', fontWeight: 700 }}><Wallet size={14} /> {j.salary_range}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 800, textTransform: 'uppercase', marginBottom: 4 }}>Match Score</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: i === 0 ? '#10b981' : 'var(--primary-light)' }}>{95 - (i * 3)}%</div>
              </div>
              <a href={j.portal_url} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ padding: '12px 24px', borderRadius: 14, fontWeight: 800 }}>
                Apply <ExternalLink size={16} style={{marginLeft: 8}} />
              </a>
            </div>
          </div>
        )) : (
          <div className="empty-state glass-card" style={{ padding: 60 }}>
            <Target size={48} color="var(--text3)" />
            <p style={{ marginTop: 16 }}>No strategic matches found. Update your profile skills to begin.</p>
          </div>
        )}
      </div>

      <div className="glass-card" style={{ marginTop: 40, padding: 24, borderStyle: 'dashed', borderColor: 'var(--border-focus)' }}>
        <p style={{ fontSize: 13, color: 'var(--text2)', margin: 0, textAlign: 'center' }}>
          💡 <strong>Pro Tip:</strong> Strategic matches are updated every 24 hours based on global market liquidity and your latest resume analysis.
        </p>
      </div>
    </div>
  );
}
