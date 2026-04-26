import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const SKILL_CATEGORIES = [
  { emoji: '🍳', label: 'Cooking' },
  { emoji: '🧵', label: 'Tailoring' },
  { emoji: '💻', label: 'Web Dev' },
  { emoji: '🔧', label: 'Plumbing' },
  { emoji: '🎨', label: 'Art & Design' },
  { emoji: '🏗️', label: 'Carpentry' },
  { emoji: '⚡', label: 'Electrician' },
  { emoji: '📱', label: 'Mobile Dev' },
  { emoji: '🌾', label: 'Agriculture' },
  { emoji: '💇', label: 'Beauty & Hair' },
  { emoji: '🎵', label: 'Music' },
  { emoji: '📸', label: 'Photography' },
];

export default function Landing() {
  const { loginWithGoogle, loading } = useAuth();
  const [signing, setSigning] = useState(false);

  const handleLogin = async () => {
    setSigning(true);
    try { await loginWithGoogle(); }
    catch (e) { console.error(e); setSigning(false); }
  };

  return (
    <div style={{ minHeight: '100dvh', position: 'relative', overflow: 'hidden', background: 'var(--bg)' }}>
      {/* Glow orbs */}
      <div className="glow-orb glow-purple" style={{ width: 320, height: 320, top: -80, right: -80 }} />
      <div className="glow-orb glow-blue" style={{ width: 240, height: 240, bottom: 100, left: -60 }} />

      <div className="container flex-col" style={{ padding: '0 20px', gap: 0 }}>
        {/* Header */}
        <div style={{ paddingTop: 56, textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: 6 }}>⛓️</div>
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-display)' }}>
            <span className="gradient-text">SkillChain</span>
          </h1>
          <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.85rem', marginTop: 4, letterSpacing: '0.05em', textTransform: 'uppercase', fontWeight: 600 }}>
            Proof-Based Hiring Platform
          </p>
        </div>

        {/* Hero */}
        <div style={{ textAlign: 'center', padding: '48px 0 32px' }}>
          <h2 style={{ fontSize: '2.4rem', lineHeight: 1.12, marginBottom: 16 }}>
            Your Skills Are<br />
            <span className="gradient-text">Your Resume</span>
          </h2>
          <p style={{ color: 'var(--on-surface-variant)', fontSize: '1rem', lineHeight: 1.6, maxWidth: 320, margin: '0 auto 32px' }}>
            No degree. No certificate. No problem. Upload a video proof of your skill and get hired based on what you can <em>actually</em> do.
          </p>

          {/* Stats strip */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 32, marginBottom: 36 }}>
            {[['12K+', 'Skills Proved'], ['3.2K', 'Hires Made'], ['98%', 'No Degree']].map(([num, lbl]) => (
              <div key={lbl} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.3rem', color: 'var(--primary)' }}>{num}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--outline)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{lbl}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Feature cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 40 }}>
          {[
            { icon: '🎥', title: 'Upload Proof Videos', desc: 'Show your skills in action. No CV needed.' },
            { icon: '🤖', title: 'AI Skill Analysis', desc: 'Gemini extracts skill tags and clarity scores.' },
            { icon: '🏆', title: 'Dynamic Trust Score', desc: 'Build credibility through real work, not certificates.' },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="card-glass" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ fontSize: '1.8rem', flexShrink: 0 }}>{icon}</div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--on-bg)' }}>{title}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--on-surface-variant)', marginTop: 2 }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Skill categories preview */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--outline)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600, textAlign: 'center', marginBottom: 14 }}>Skills that get hired</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {SKILL_CATEGORIES.map(s => (
              <div key={s.label} className="chip" style={{ fontSize: '0.8rem' }}>
                {s.emoji} {s.label}
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div style={{ paddingBottom: 48, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
          <button className="btn-primary" style={{ width: '100%', maxWidth: 320, padding: '15px 28px', fontSize: '1rem' }} onClick={handleLogin} disabled={signing || loading}>
            {signing ? (
              <span className="animate-spin" style={{ display: 'inline-block', width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%' }} />
            ) : (
              <>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Start Your Skill Passport
              </>
            )}
          </button>
          <p style={{ fontSize: '0.78rem', color: 'var(--outline)' }}>
            No resume. No degree. Just proof. ✦
          </p>
        </div>
      </div>
    </div>
  );
}
