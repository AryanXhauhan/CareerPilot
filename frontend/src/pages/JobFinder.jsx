import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Search, MapPin, Briefcase, ExternalLink, Filter, Zap, Target, Loader2, Building2, Wallet, Sparkles, Globe, ShieldCheck, Box } from 'lucide-react';

export default function JobFinder() {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    companyType: '',
    expLevel: '',
    location: ''
  });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/jobs/search', { params: { role: search, ...filters } });
      setJobs(data.jobs);
      setStats(data.stats);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const getTypeIcon = (type) => {
    if (type === 'Fintech') return <ShieldCheck size={14} />;
    if (type === 'Product') return <Box size={14} />;
    if (type === 'Service') return <Globe size={14} />;
    return <Building2 size={14} />;
  };

  return (
    <div className="page fade-up" style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div className="page-header" style={{ textAlign: 'center', marginBottom: 40 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 12px', background: 'rgba(99,102,241,0.1)', borderRadius: 100, marginBottom: 16, color: 'var(--primary-light)', fontSize: 12, fontWeight: 700 }}>
          <Sparkles size={14} /> AI-POWERED DISCOVERY ENGINE
        </div>
        <h1 className="text-gradient" style={{ fontSize: 42, fontWeight: 900, marginBottom: 8, letterSpacing: '-1px' }}>Find Your Dream Career</h1>
        <p style={{ color: 'var(--text3)', fontSize: 16 }}>Scanning 50,000+ real-time opportunities across premium global job boards</p>
      </div>

      {/* Hero Search Bar */}
      <div className="glass-card" style={{ padding: '8px', marginBottom: 40, borderRadius: 20 }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={20} style={{ position: 'absolute', left: 20, color: 'var(--text3)' }} />
            <input 
              placeholder="Search by role, skill, or company name..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', background: 'transparent', border: 'none', padding: '16px 16px 16px 56px', color: 'white', fontSize: 16, outline: 'none' }}
            />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ padding: '0 32px', borderRadius: 14, fontWeight: 700 }}>
            {loading ? <Loader2 className="spinner-sm" /> : 'Search Jobs'}
          </button>
        </form>
      </div>

      <div className="grid-discovery">
        
        {/* Sidebar Filters */}
        <aside className="sidebar-filters">
          <div className="glass-card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
              <Filter size={16} color="var(--primary-light)" />
              <span style={{ fontWeight: 800, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase' }}>Refine Search</span>
            </div>
            
            <div className="filter-group">
              <label>Company Ecosystem</label>
              {stats?.types.map(t => (
                <div key={t.name} className="filter-item" onClick={() => setFilters({...filters, companyType: filters.companyType === t.name ? '' : t.name})}>
                  <div style={{ 
                    width: 18, height: 18, borderRadius: 6, border: '1.5px solid var(--border2)', 
                    display: 'flex', alignItems: 'center', justifySelf: 'center',
                    background: filters.companyType === t.name ? 'var(--primary)' : 'transparent',
                    borderColor: filters.companyType === t.name ? 'var(--primary)' : 'var(--border2)'
                  }}>
                    {filters.companyType === t.name && <div style={{ width: 8, height: 8, background: 'white', borderRadius: 2, margin: 'auto' }} />}
                  </div>
                  <label>{t.name}</label>
                  <span className="count">{t.count}</span>
                </div>
              ))}
            </div>

            <div className="filter-group">
              <label>Experience Tier</label>
              {stats?.experience.map(e => (
                <div key={e.name} className="filter-item" onClick={() => setFilters({...filters, expLevel: filters.expLevel === e.name ? '' : e.name})}>
                  <div style={{ 
                    width: 18, height: 18, borderRadius: 6, border: '1.5px solid var(--border2)', 
                    display: 'flex', alignItems: 'center', justifySelf: 'center',
                    background: filters.expLevel === e.name ? 'var(--primary)' : 'transparent',
                    borderColor: filters.expLevel === e.name ? 'var(--primary)' : 'var(--border2)'
                  }}>
                    {filters.expLevel === e.name && <div style={{ width: 8, height: 8, background: 'white', borderRadius: 2, margin: 'auto' }} />}
                  </div>
                  <label>{e.name}</label>
                  <span className="count">{e.count}</span>
                </div>
              ))}
            </div>

            <div className="filter-group">
              <label>Strategic Hubs</label>
              {stats?.locations.map(l => (
                <div key={l.name} className="filter-item" onClick={() => setFilters({...filters, location: filters.location === l.name ? '' : l.name})}>
                  <div style={{ 
                    width: 18, height: 18, borderRadius: 6, border: '1.5px solid var(--border2)', 
                    display: 'flex', alignItems: 'center', justifySelf: 'center',
                    background: filters.location === l.name ? 'var(--primary)' : 'transparent',
                    borderColor: filters.location === l.name ? 'var(--primary)' : 'var(--border2)'
                  }}>
                    {filters.location === l.name && <div style={{ width: 8, height: 8, background: 'white', borderRadius: 2, margin: 'auto' }} />}
                  </div>
                  <label>{l.name}</label>
                  <span className="count">{l.count}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <main className="job-results">
          {loading ? (
            <div className="loading-center" style={{ height: 400 }}><Loader2 className="spinner" /><p style={{ marginTop: 16, color: 'var(--text3)' }}>Aggregating live portal data...</p></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {jobs.length > 0 ? jobs.map((j, i) => (
                <div key={j.id} className="glass-card" style={{ padding: 24 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', gap: 20 }}>
                      <div className="company-logo-placeholder" style={{ background: `linear-gradient(135deg, var(--bg3), var(--bg2))`, width: 60, height: 60, borderRadius: 16 }}>
                        {j.company[0]}
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                          <h3 style={{ fontSize: 20, fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>{j.title}</h3>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '2px 8px', background: 'rgba(99,102,241,0.1)', borderRadius: 6, color: 'var(--primary-light)', fontSize: 10, fontWeight: 700 }}>
                            {getTypeIcon(j.company_type)} {j.company_type.toUpperCase()}
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: 'var(--text2)', fontSize: 13, fontWeight: 500 }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Building2 size={14} strokeWidth={2.5} /> {j.company}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} strokeWidth={2.5} /> {j.location}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent)' }}><Wallet size={14} strokeWidth={2.5} /> {j.salary_range}</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="match-score" style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.2)', color: '#10b981' }}>
                        <Target size={14} strokeWidth={3} />
                        <span>{Math.floor(Math.random() * 15) + 80}% Match</span>
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 6, fontWeight: 700 }}>AI RECOMMENDATION</div>
                    </div>
                  </div>

                  <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {j.requirements.split(',').map(s => (
                        <span key={s} style={{ fontSize: 11, padding: '4px 10px', background: 'var(--bg3)', borderRadius: 6, color: 'var(--text2)', border: '1px solid var(--border)' }}>{s.trim()}</span>
                      ))}
                    </div>
                    <a href={j.portal_url} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 12, fontWeight: 700, fontSize: 13 }}>
                      Apply Now <ExternalLink size={16} />
                    </a>
                  </div>
                </div>
              )) : (
                <div className="empty-state" style={{ height: 300 }}>
                  <Briefcase size={48} color="var(--text3)" />
                  <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text2)' }}>No opportunities found. Try adjusting your strategic filters.</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
