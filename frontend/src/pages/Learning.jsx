import { useEffect, useState } from 'react';
import api from '../api/axios';
import { BookOpen, Target, Clock, TrendingUp } from 'lucide-react';

export default function Learning() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [plan, setPlan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paths, setPaths] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/jobs'), api.get('/users/career-paths')])
      .then(([j, cp]) => { setJobs(j.data); setPaths(cp.data); })
      .finally(() => setLoading(false));
  }, []);

  const loadPlan = async (jobId) => {
    setSelectedJob(jobId);
    const { data } = await api.get(`/jobs/${jobId}`);
    setPlan(data.learning_plan);
  };

  const totalDays = plan.length ? plan[plan.length - 1]?.cumulative_days : 0;
  const totalWeeks = Math.ceil(totalDays / 7);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="page fade-up">
      <div className="page-header">
        <h1>Learning Plan</h1>
        <p>Personalized roadmap to bridge your skill gaps</p>
      </div>

      <div className="grid-2">
        {/* Job selector */}
        <div className="card">
          <div className="section-title"><span />Select Target Job</div>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14 }}>Pick a job to generate your tailored learning path</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {jobs.map(job => (
              <button key={job.id} onClick={() => loadPlan(job.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: selectedJob === job.id ? 'rgba(99,102,241,0.12)' : 'var(--surface)', border: `1px solid ${selectedJob === job.id ? 'rgba(99,102,241,0.4)' : 'var(--border)'}`, borderRadius: 10, cursor: 'pointer', textAlign: 'left', color: 'inherit', fontFamily: 'inherit', transition: 'all 0.2s', width: '100%' }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 18 }}>💼</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{job.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text2)' }}>{job.company}</div>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: job.match_score >= 70 ? '#10b981' : job.match_score >= 40 ? '#f59e0b' : '#ef4444' }}>{job.match_score}%</span>
              </button>
            ))}
          </div>
        </div>

        {/* Career paths */}
        <div className="card">
          <div className="section-title"><span />Your Career Paths</div>
          {paths.map((p, i) => (
            <div key={i} style={{ marginBottom: 16, padding: 16, background: 'var(--surface)', borderRadius: 12, border: `1px solid ${i === 0 ? 'rgba(99,102,241,0.3)' : 'var(--border)'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <div style={{ fontWeight: 700 }}>{p.title}</div>
                <span className={`badge ${p.difficulty === 'Moderate' ? 'badge-green' : 'badge-amber'}`}>{p.difficulty}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 8 }}>{p.category} · ⏱ {p.timeline} · 💰 {p.salary}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {p.roles.map(r => <span key={r} className="skill-pill" style={{ fontSize: 11 }}>{r}</span>)}
              </div>
            </div>
          ))}
          {!paths.length && <div className="empty-state"><Target size={28} /><p>Add skills to unlock career predictions</p></div>}
        </div>
      </div>

      {/* Learning Plan */}
      {selectedJob && (
        <div className="card" style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div className="section-title" style={{ marginBottom: 0 }}><span />Learning Roadmap</div>
            <div style={{ display: 'flex', gap: 16 }}>
              {[{ icon: Clock, label: `${totalDays} days`, color: 'var(--primary-light)' }, { icon: TrendingUp, label: `${totalWeeks} weeks`, color: 'var(--accent)' }, { icon: BookOpen, label: `${plan.length} skills`, color: '#10b981' }].map(({ icon: Icon, label, color }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color }}>
                  <Icon size={14} /><strong>{label}</strong>
                </div>
              ))}
            </div>
          </div>

          {plan.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--accent2)' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🎉</div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>You're already a great fit!</div>
              <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 6 }}>No significant skill gaps for this job.</div>
            </div>
          ) : (
            <div style={{ position: 'relative' }}>
              {/* Timeline line */}
              <div style={{ position: 'absolute', left: 15, top: 0, bottom: 0, width: 2, background: 'linear-gradient(to bottom, var(--primary), var(--accent))', opacity: 0.3 }} />
              {plan.map((item, idx) => (
                <div key={item.skill_id} style={{ display: 'flex', gap: 20, marginBottom: 20, position: 'relative' }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: `linear-gradient(135deg, var(--primary), var(--accent))`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12, flexShrink: 0, zIndex: 1, border: '2px solid var(--bg)' }}>{item.rank}</div>
                  <div style={{ flex: 1, padding: '12px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: 15 }}>{item.skill_name}</span>
                      <span className={`badge ${item.type === 'missing' ? 'badge-red' : 'badge-amber'}`}>{item.type}</span>
                      <span className="badge badge-cyan">⏱ {item.target_days} days</span>
                      <span className="badge badge-primary">{item.category}</span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.5, marginBottom: 10 }}>{item.reason}</p>
                    <div style={{ marginBottom: 10 }}>
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6 }}>⏰ Cumulative progress: Day {item.cumulative_days}</div>
                      <div className="progress-bar" style={{ height: 4 }}>
                        <div className="progress-fill" style={{ width: `${(item.cumulative_days / totalDays) * 100}%`, background: 'linear-gradient(90deg, var(--primary), var(--accent))' }} />
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 600, marginBottom: 6 }}>📚 Resources:</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {item.resources.map(r => <span key={r} style={{ fontSize: 11, padding: '3px 10px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 20, color: 'var(--text2)' }}>{r}</span>)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
