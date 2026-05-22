import { useEffect, useState } from 'react';
import api from '../api/axios';
import { User, Target, Sparkles, FileText, Trash2, Plus, Zap, Check, Loader2, X, ChevronRight, CheckCircle, Wand2 } from 'lucide-react';

export default function Profile() {
  const [user, setUser] = useState({});
  const [resumes, setResumes] = useState([]);
  const [step, setStep] = useState(1);
  const [currentUpload, setCurrentUpload] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [parsedSkills, setParsedSkills] = useState([]);
  const [polishedText, setPolishedText] = useState('');

  const fetchProfile = async () => {
    try {
      const { data } = await api.get('/users/me');
      setUser(data);
      const { data: resData } = await api.get('/resumes/me');
      setResumes(resData);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    try {
      const { data } = await api.post('/resumes/upload-file', formData);
      setCurrentUpload(data);
      setStep(2);
      fetchProfile();
    } catch (e) { console.error(e); }
  };

  const startAutoAnalysis = async () => {
    setAiLoading(true);
    try {
      const { data: parseData } = await api.post('/resumes/ai-parse', { resumeId: currentUpload.id });
      setParsedSkills(parseData.skills);
      const { data: polishData } = await api.post('/resumes/ai-polish', { resumeId: currentUpload.id });
      setPolishedText(polishData.polished);
      setStep(3);
    } catch (e) { console.error(e); }
    setAiLoading(false);
  };

  const handleSyncSkills = async () => {
    setAiLoading(true);
    try {
      for (const s of parsedSkills) {
        await api.post('/users/skills', { skill_id: s.id, proficiency: 3, years_experience: s.years_experience || 0 });
      }
      fetchProfile();
      alert("Skills synced to profile!");
    } catch (e) {
      console.error(e);
      alert("Failed to sync skills: " + (e.response?.data?.error || e.message));
    }
    setAiLoading(false);
  };

  const handleRemoveSkill = async (id) => {
    await api.delete(`/users/skills/${id}`);
    fetchProfile();
  };

  const handleDeleteResume = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Delete this resume?")) return;
    await api.delete(`/resumes/${id}`);
    fetchProfile();
  };

  return (
    <div className="page fade-up" style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: 40 }}>
        <h1 className="text-gradient" style={{ fontSize: 32, fontWeight: 900 }}>Career Identity</h1>
        <p style={{ color: 'var(--text3)' }}>Manage your professional profile and AI-enhanced assets</p>
      </div>

      <div className="grid-2">
        {/* Left: Info & Skills */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="glass-card" style={{ padding: 32 }}>
            <div className="section-title"><User size={18} color="var(--primary-light)" /> Personal Intelligence</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32 }}>
              <div className="avatar-lg" style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))' }}>{user.name?.[0]}</div>
              <div>
                <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 4 }}>{user.name}</h2>
                <p style={{ color: 'var(--text2)', fontSize: 14 }}>{user.email}</p>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ padding: 16, background: 'var(--bg3)', borderRadius: 12, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 800, textTransform: 'uppercase' }}>Expertise</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--primary-light)' }}>{user.skills?.length || 0} Skills</div>
              </div>
              <div style={{ padding: 16, background: 'var(--bg3)', borderRadius: 12, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 800, textTransform: 'uppercase' }}>Resumes</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--secondary)' }}>{resumes.length} Files</div>
              </div>
            </div>
          </div>

          <div className="glass-card" style={{ padding: 32 }}>
            <div className="section-title"><Target size={18} color="var(--secondary)" /> Verified Skillset</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {user.skills?.map(s => (
                <div key={s.id} className="skill-pill" style={{ background: 'var(--bg3)', padding: '6px 14px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  {s.name}
                  <button onClick={() => handleRemoveSkill(s.id)} style={{ border: 'none', background: 'transparent', color: 'var(--text3)', cursor: 'pointer' }}><X size={12} /></button>
                </div>
              ))}
              {!user.skills?.length && <p style={{ color: 'var(--text3)', fontSize: 13 }}>No skills added yet.</p>}
            </div>
          </div>
        </div>

        {/* Right: AI Wizard */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="glass-card" style={{ padding: 32 }}>
            <div className="section-title" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Sparkles size={18} color="var(--accent)" /> AI Resume Assistant</div>
              <span className="badge badge-cyan" style={{ fontSize: 9 }}>LLAMA-3.3 PRO</span>
            </div>
            
            <div style={{ background: 'var(--bg3)', borderRadius: 16, border: '1px solid var(--border)', overflow: 'hidden' }}>
              <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
                {[1, 2, 3].map(i => (
                  <div key={i} style={{ flex: 1, padding: '12px', textAlign: 'center', fontSize: 10, fontWeight: 800, background: step === i ? 'rgba(99,102,241,0.1)' : 'transparent', color: step === i ? 'var(--primary-light)' : 'var(--text3)', borderBottom: step === i ? '2px solid var(--primary-light)' : 'none' }}>
                    STEP 0{i}
                  </div>
                ))}
              </div>

              <div style={{ padding: 24 }}>
                {step === 1 && (
                  <div className="fade-in">
                    <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Select Asset</h3>
                    <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 20 }}>Analyze an existing resume or upload a new one.</p>
                    <div style={{ maxHeight: 180, overflowY: 'auto', marginBottom: 20 }}>
                      {resumes.map(r => (
                        <div key={r.id} onClick={() => { setCurrentUpload(r); setStep(2); }} className="resume-list-item-elite" style={{ padding: '12px', background: 'var(--bg2)', borderRadius: 10, border: '1px solid var(--border)', cursor: 'pointer', marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                            <FileText size={16} color="var(--primary-light)" />
                            <span style={{ fontSize: 13, fontWeight: 600 }}>{r.filename}</span>
                          </div>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <Trash2 size={14} color="var(--text3)" onClick={(e) => handleDeleteResume(r.id, e)} />
                            <ChevronRight size={14} color="var(--text3)" />
                          </div>
                        </div>
                      ))}
                    </div>
                    <label className="btn btn-primary btn-block" style={{ cursor: 'pointer', textAlign: 'center' }}>
                      <Plus size={16} style={{marginRight: 8}} /> Upload New
                      <input type="file" hidden onChange={handleFileUpload} />
                    </label>
                  </div>
                )}

                {step === 2 && (
                  <div className="fade-in" style={{ textAlign: 'center' }}>
                    <div style={{ width: 56, height: 56, background: 'rgba(99,102,241,0.1)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                      <Zap size={24} color="var(--primary-light)" />
                    </div>
                    <h3 style={{ fontSize: 18, fontWeight: 800 }}>{currentUpload?.filename}</h3>
                    <p style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 24 }}>Ready for deep semantic analysis.</p>
                    <button className="btn btn-primary btn-block" onClick={startAutoAnalysis} disabled={aiLoading}>
                      {aiLoading ? <Loader2 className="spinner-sm" /> : 'Launch AI Engine'}
                    </button>
                    <button className="btn btn-ghost btn-block" onClick={() => setStep(1)} style={{ marginTop: 12 }}>Cancel</button>
                  </div>
                )}

                {step === 3 && (
                  <div className="fade-in">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12, background: 'rgba(16, 185, 129, 0.1)', borderRadius: 10, marginBottom: 20 }}>
                      <CheckCircle size={18} color="#10b981" />
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#10b981' }}>Analysis Successful</span>
                    </div>
                    <button className="btn btn-primary btn-block" onClick={() => setStep(1)}>Finalize</button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {step === 3 && (
            <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="glass-card" style={{ padding: 24 }}>
                <div className="section-title"><Zap size={16} color="var(--accent)" /> AI Extracted Skills</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                  {parsedSkills.map(s => (
                    <span key={s.id} className="skill-pill" style={{ color: 'var(--accent)', borderColor: 'var(--accent)' }}>{s.name}</span>
                  ))}
                </div>
                <button className="btn btn-primary btn-sm" onClick={handleSyncSkills}>Sync to Profile</button>
              </div>
              <div className="glass-card" style={{ padding: 24 }}>
                <div className="section-title"><Wand2 size={16} color="var(--primary-light)" /> AI Polished Summary</div>
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, background: 'var(--bg3)', padding: 16, borderRadius: 12, border: '1px dashed var(--border)' }}>
                  {polishedText}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
