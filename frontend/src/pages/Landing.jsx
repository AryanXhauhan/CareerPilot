import { Link, useNavigate } from 'react-router-dom';
import { Zap, TrendingUp, Network, BarChart3, BookOpen, ArrowRight, Check } from 'lucide-react';

const features = [
  { icon: '🕸️', color: '#6366f1', title: 'Skill Graph Engine', desc: 'Visualize your skills as an interconnected graph. Discover related skills and understand learning paths.' },
  { icon: '🎯', color: '#06b6d4', title: 'Job Match Scoring', desc: 'Every job gets a real-time match score based on your skill profile. Know exactly where you stand.' },
  { icon: '⚡', color: '#10b981', title: 'Gap Detection', desc: 'Instantly identify missing and weak skills for any target role, with priority ordering.' },
  { icon: '🗺️', color: '#f59e0b', title: 'Learning Roadmap', desc: 'AI-powered personalized learning plan with timelines, resources, and weekly targets.' },
  { icon: '📊', color: '#8b5cf6', title: 'B2B Analytics', desc: 'Aggregated market insights, top demanded skills, and talent readiness for recruiters.' },
  { icon: '🔍', color: '#ec4899', title: 'Smart Search', desc: 'Filter jobs by role, location, and minimum match score. Always personalized.' },
];

export default function Landing() {
  return (
    <div className="landing">
      <nav className="landing-nav">
        <span className="logo">CareerPilot ✈️</span>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Get Started Free</Link>
        </div>
      </nav>

      <section className="hero">
        <div style={{ position: 'relative', zIndex: 1 }} className="fade-up">
          <div className="hero-badge">
            <Zap size={12} /> Career Intelligence Platform · B2C + B2B
          </div>
          <h1>Navigate Your<br />Career with Data</h1>
          <p>CareerPilot maps your skill graph to future opportunities, predicts skill gaps, and builds a personalized roadmap — all in real-time.</p>
          <div className="hero-cta">
            <Link to="/register" className="btn btn-primary" style={{ fontSize: 16, padding: '12px 28px' }}>
              Start Free <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn btn-ghost" style={{ fontSize: 16, padding: '12px 28px' }}>
              Demo Login
            </Link>
          </div>
          <div style={{ marginTop: 48, display: 'flex', gap: 32, justifyContent: 'center', flexWrap: 'wrap' }}>
            {[['100+', 'Test Users'], ['40+', 'Skills Tracked'], ['10', 'Job Profiles'], ['Real-time', 'Match Scores']].map(([v, l]) => (
              <div key={l} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 800, background: 'linear-gradient(135deg, #818cf8, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{v}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="features">
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, marginBottom: 12 }}>Everything you need to<br /><span style={{ background: 'linear-gradient(135deg,#818cf8,#22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>accelerate your career</span></h2>
          <p style={{ color: 'var(--text2)', fontSize: 16 }}>Powered by real data, not guesswork.</p>
        </div>
        <div className="features-grid">
          {features.map(f => (
            <div key={f.title} className="feature-card fade-up">
              <div className="feature-icon" style={{ background: f.color + '20' }}>{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 60 }}>
          <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '40px 60px', background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(6,182,212,0.1))', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 20 }}>
            <h3 style={{ fontSize: 24, fontWeight: 800 }}>Ready to pilot your career?</h3>
            <p style={{ color: 'var(--text2)' }}>Join and get a personalized skill gap analysis instantly.</p>
            <Link to="/register" className="btn btn-primary" style={{ fontSize: 16, padding: '12px 32px' }}>Get Started Free <ArrowRight size={16} /></Link>
            <p style={{ fontSize: 12, color: 'var(--text3)' }}>Demo: aryan@careerpilot.dev / password123</p>
          </div>
        </div>
      </section>
    </div>
  );
}
