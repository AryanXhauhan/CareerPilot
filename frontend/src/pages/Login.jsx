import { useState } from 'react';
import api from '../api/axios';
import { Mail, Lock, Loader2, Sparkles, ShieldCheck, Zap } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('aryan@careerpilot.dev');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('cp_token', data.token);
      localStorage.setItem('cp_user', JSON.stringify(data.user));
      window.location.href = '/';
    } catch (e) {
      alert("Invalid Credentials");
    }
    setLoading(false);
  };

  return (
    <div className="login-page-elite" style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'var(--bg)',
      padding: 20
    }}>
      <div className="glass-card" style={{ maxWidth: 450, width: '100%', padding: 48, borderRadius: 32 }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ width: 64, height: 64, background: 'linear-gradient(135deg, var(--primary), var(--secondary))', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', boxShadow: '0 0 30px rgba(99,102,241,0.3)' }}>
            <Sparkles size={32} color="white" />
          </div>
          <h1 className="text-gradient" style={{ fontSize: 32, fontWeight: 900, marginBottom: 8 }}>CareerPilot</h1>
          <p style={{ color: 'var(--text3)', fontSize: 14 }}>The Next-Gen AI Career Intelligence Platform</p>
          <p className="text-xs text-indigo-400 font-semibold mt-2 tracking-wide uppercase">Tailwind CSS Active</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="input-group-elite" style={{ position: 'relative' }}>
            <Mail size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
            <input 
              type="email" 
              placeholder="Business Email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px 14px 14px 48px', color: 'white', outline: 'none' }}
            />
          </div>

          <div className="input-group-elite" style={{ position: 'relative' }}>
            <Lock size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
            <input 
              type="password" 
              placeholder="Secure Password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px 14px 14px 48px', color: 'white', outline: 'none' }}
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ padding: '16px', borderRadius: 14, fontSize: 16, fontWeight: 800 }}>
            {loading ? <Loader2 className="spinner-sm" /> : 'Launch Platform'}
          </button>
        </form>

        <div style={{ marginTop: 40, paddingTop: 24, borderTop: '1px solid var(--border)', textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, color: 'var(--text3)', fontSize: 12 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><ShieldCheck size={14} /> SOC-2 Compliant</span>
            <span>•</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Zap size={14} /> AI-Powered</span>
          </div>
        </div>
      </div>
    </div>
  );
}
