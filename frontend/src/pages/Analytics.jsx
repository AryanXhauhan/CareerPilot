import { useEffect, useState } from 'react';
import api from '../api/axios';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { TrendingUp, Users, Briefcase, Zap, Globe, Sparkles } from 'lucide-react';

const COLORS = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/overview').then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner" /><p>Synthesizing market data...</p></div>;

  const { summary, skill_gaps, readiness_distribution, world_trends } = data;

  return (
    <div className="page fade-up">
      <div className="page-header" style={{ marginBottom: 40, textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 10px', background: 'rgba(6, 182, 212, 0.1)', borderRadius: 100, marginBottom: 12, color: 'var(--secondary)', fontSize: 11, fontWeight: 700 }}>
          <Globe size={12} /> GLOBAL MARKET INTELLIGENCE
        </div>
        <h1 className="text-gradient" style={{ fontSize: 42, fontWeight: 900 }}>Talent Ecosystem Analytics</h1>
        <p style={{ color: 'var(--text3)' }}>Real-time business insights from 50,000+ career data points</p>
      </div>

      <div className="stat-grid" style={{ marginBottom: 32 }}>
        {[
          { label: 'Talent Pool', value: summary.total_users, icon: Users, color: '#6366f1' },
          { label: 'Job Density', value: summary.total_jobs, icon: Briefcase, color: '#06b6d4' },
          { label: 'Readiness Avg', value: `${summary.avg_readiness_pct}%`, icon: TrendingUp, color: '#10b981' },
          { label: 'Total Skills', value: summary.total_skills, icon: Zap, color: '#f59e0b' },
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
          <div className="section-title"><span />Talent Shortage Gap</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={skill_gaps.slice(0, 6)}>
              <XAxis dataKey="name" tick={{ fill: 'var(--text3)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ background: 'var(--bg2)', border: 'none', borderRadius: 8, fontSize: 11 }} />
              <Bar dataKey="gap_score" radius={[4, 4, 0, 0]}>
                {skill_gaps.slice(0, 6).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.8} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card" style={{ padding: 32 }}>
          <div className="section-title"><span />Global Trends (AI Research)</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {world_trends.map((t, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', background: 'var(--bg3)', borderRadius: 16, border: '1px solid var(--border)' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: 'var(--primary-light)', fontWeight: 800, textTransform: 'uppercase' }}>{t.region}</div>
                  <div style={{ fontSize: 16, fontWeight: 900 }}>{t.skill}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 14, fontWeight: 900, color: '#10b981' }}>{t.growth}</div>
                  <div className="badge badge-cyan" style={{ fontSize: 8 }}>{t.demand} Demand</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card" style={{ marginTop: 32, padding: 32, background: 'linear-gradient(135deg, rgba(99,102,241,0.05), rgba(6,182,212,0.05))' }}>
        <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
          <div style={{ padding: 12, background: 'var(--primary)', borderRadius: 12 }}><Sparkles size={24} color="white" /></div>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 900, marginBottom: 8 }}>AI Recruiter Recommendation</h3>
            <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.6 }}>
              Market analysis indicates a critical shortage of <strong>{skill_gaps[0]?.name}</strong> expertise. 
              Top companies like <strong>Razorpay</strong> and <strong>Google</strong> are actively scouting for candidates with verified proficiency in these domains. 
              We recommend users prioritize the <strong>Cloud Native</strong> learning track for maximum career leverage.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
