import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { ArrowLeft, MapPin, DollarSign, Clock, CheckCircle, XCircle, AlertCircle, BookOpen, Zap, Info } from 'lucide-react';

function BigRing({ score }) {
  const size = 120, r = 50, circ = 2 * Math.PI * r;
  const color = score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444';
  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={60} cy={60} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={10} />
        <circle cx={60} cy={60} r={r} fill="none" stroke={color} strokeWidth={10}
          strokeDasharray={circ} strokeDashoffset={circ - (circ * score / 100)}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1.2s ease' }} />
      </svg>
      <div style={{ position: 'absolute', textAlign: 'center' }}>
        <div style={{ fontSize: 26, fontWeight: 900, color }}>{score}%</div>
        <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: -2 }}>MATCH</div>
      </div>
    </div>
  );
}

export default function JobDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('explain');

  useEffect(() => {
    api.get(`/jobs/${id}`).then(r => setData(r.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading-center"><div className="spinner" /><p>Analyzing job fit...</p></div>;
  if (!data) return <div className="page"><p>Job not found</p></div>;

  const { job, match_score, match_breakdown, gaps, learning_plan, required_count, matched_required } = data;

  const matchedList = match_breakdown?.matched || [];
  const partialList = match_breakdown?.partial || [];
  const missingList = match_breakdown?.missing || [];

  return (
    <div className="page fade-up">
      <Link to="/jobs" className="btn btn-ghost btn-sm" style={{ marginBottom: 20, display: 'inline-flex' }}>
        <ArrowLeft size={14} /> Back to Jobs
      </Link>

      {/* Header */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <BigRing score={match_score} />
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>{job.title}</h1>
            <div style={{ fontSize: 16, color: 'var(--text2)', marginBottom: 12 }}>{job.company}</div>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, color: 'var(--text3)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={13} />{job.location}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><DollarSign size={13} />₹{(job.salary_min/100000).toFixed(0)}–{(job.salary_max/100000).toFixed(0)} LPA</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={13} />{job.experience_required}+ yrs exp</span>
            </div>
            <div style={{ marginTop: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-cyan"><Zap size={10} style={{marginRight: 4}} /> Weighted Scoring Enabled</span>
              <span className={`badge ${match_score >= 70 ? 'badge-green' : 'badge-amber'}`}>{match_score}% Match Confidence</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tabs">
        {['explain', 'analysis', 'plan'].map(t => (
          <button key={t} className={`tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
            {t === 'explain' ? '🧠 Explainability' : t === 'analysis' ? `🔍 Skill Gaps` : '📚 Learning Plan'}
          </button>
        ))}
      </div>

      {tab === 'explain' && (
        <div className="card fade-in">
          <div className="section-title"><span />Why do you match {match_score}%?</div>
          <p style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 20 }}>Our Explainability Engine has broken down your profile against the job's weighted requirements.</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {/* Matched */}
            <div style={{ padding: 16, background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <CheckCircle size={16} color="#10b981" />
                <strong style={{ fontSize: 14 }}>Core Strength Matches</strong>
                <span className="badge badge-green" style={{marginLeft: 'auto'}}>{matchedList.length} skills</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {matchedList.map(s => <span key={s.name} className="skill-pill owned">{s.name} ({s.proficiency}/5)</span>)}
              </div>
            </div>

            {/* Partial */}
            <div style={{ padding: 16, background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <AlertCircle size={16} color="#f59e0b" />
                <strong style={{ fontSize: 14 }}>Partial Match (Proficiency Gap)</strong>
                <span className="badge badge-amber" style={{marginLeft: 'auto'}}>{partialList.length} skills</span>
              </div>
              <p style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 8 }}>You have these skills, but they need to be at level 3+ for this role.</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {partialList.map(s => <span key={s.name} className="skill-pill" style={{borderColor: 'rgba(245,158,11,0.3)', color: '#f59e0b'}}>{s.name} ({s.proficiency} → 3)</span>)}
              </div>
            </div>

            {/* Missing */}
            <div style={{ padding: 16, background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <XCircle size={16} color="#ef4444" />
                <strong style={{ fontSize: 14 }}>Missing Critical Skills</strong>
                <span className="badge badge-red" style={{marginLeft: 'auto'}}>{missingList.length} skills</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {missingList.map(s => <span key={s.name} className="skill-pill missing">{s.name} {s.importance === 'required' ? '❗' : ''}</span>)}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 24, padding: 12, background: 'var(--bg3)', borderRadius: 8, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <Info size={16} style={{ color: 'var(--primary-light)', flexShrink: 0, marginTop: 2 }} />
            <p style={{ fontSize: 12, color: 'var(--text3)', lineHeight: 1.4 }}>
              <strong>Insight:</strong> Your {matchedList[0]?.name || 'current'} expertise is highly valued by {job.company}. 
              Closing the gap in {missingList[0]?.name || 'System Design'} could increase your match score to ~85%.
            </p>
          </div>
        </div>
      )}

      {tab === 'analysis' && (
        <div className="grid-2 fade-in">
          <div className="card">
            <div className="section-title"><span /><XCircle size={15} style={{ color: '#ef4444' }} />Missing Skills</div>
            {gaps.missing.length ? gaps.missing.map(s => (
              <div key={s.skill_id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', marginBottom: 8, background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 10 }}>
                <XCircle size={14} style={{ color: '#f87171', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{s.category}</div>
                </div>
                <span className={`badge ${s.importance === 'required' ? 'badge-red' : 'badge-amber'}`}>{s.importance}</span>
              </div>
            )) : <div style={{ color: 'var(--accent2)', fontSize: 14, padding: 12 }}>🎉 No missing required skills!</div>}
          </div>
          <div className="card">
            <div className="section-title"><span /><AlertCircle size={15} style={{ color: '#f59e0b' }} />Weak Skills</div>
            {gaps.weak.length ? gaps.weak.map(s => (
              <div key={s.skill_id} style={{ padding: '10px 12px', marginBottom: 8, background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                  <span style={{ fontSize: 12, color: '#fbbf24' }}>{s.current_proficiency} → {s.required_proficiency}/5</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${(s.current_proficiency / 5) * 100}%`, background: '#f59e0b' }} />
                </div>
              </div>
            )) : <div style={{ color: 'var(--accent2)', fontSize: 14, padding: 12 }}>💪 All present skills are strong enough!</div>}
          </div>
        </div>
      )}

      {tab === 'plan' && (
        <div className="card fade-in">
          <div className="section-title"><span />Your Personalized Learning Roadmap</div>
          {learning_plan.length ? (
            <>
              {learning_plan.map(item => (
                <div className="plan-item" key={item.skill_id}>
                  <div className="plan-rank">{item.rank}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, fontSize: 15 }}>{item.skill_name}</span>
                      <span className={`badge ${item.type === 'missing' ? 'badge-red' : 'badge-amber'}`}>{item.type}</span>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 8 }}>{item.reason}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {item.resources.map(r => <span key={r} className="skill-pill" style={{fontSize: 10}}>{r}</span>)}
                    </div>
                  </div>
                </div>
              ))}
            </>
          ) : <div className="empty-state"><BookOpen size={32} /><p>No learning plan — your skills look great for this job!</p></div>}
        </div>
      )}
    </div>
  );
}
