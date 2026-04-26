import { useState } from 'react';
import { IS_DEMO } from '../demo/demoData';
import { saveUserProfile } from '../services/firebaseService';
import { useAuth } from '../contexts/AuthContext';

const SKILL_CATEGORIES = [
  { emoji: '🍳', label: 'Cooking' }, { emoji: '🧵', label: 'Tailoring' },
  { emoji: '💻', label: 'Web Dev' }, { emoji: '🔧', label: 'Plumbing' },
  { emoji: '🎨', label: 'Art & Design' }, { emoji: '🏗️', label: 'Carpentry' },
  { emoji: '⚡', label: 'Electrician' }, { emoji: '📱', label: 'Mobile Dev' },
  { emoji: '🌾', label: 'Agriculture' }, { emoji: '💇', label: 'Beauty & Hair' },
  { emoji: '🎵', label: 'Music' }, { emoji: '📸', label: 'Photography' },
];

export default function Onboarding({ onComplete }) {
  const { user, setUserProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    displayName: user?.displayName || '',
    skillCategory: '',
    location: '',
    bio: '',
    role: 'user',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const profile = {
      ...form,
      uid: user?.uid,
      email: user?.email || '',
      photoURL: user?.photoURL || null,
      trustScore: 0,
      proofCount: 0,
    };
    if (!IS_DEMO) {
      await saveUserProfile(user.uid, profile);
    }
    setUserProfile(profile);
    setSaving(false);
    onComplete();
  };

  const steps = [
    // ── Step 0: Name ──────────────────────────────────────────────────────────
    <div key="name" style={{ display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center', paddingTop: 40 }}>
      <div style={{ fontSize: '3rem' }}>👋</div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', textAlign: 'center' }}>
        What should we<br /><span className="gradient-text">call you?</span>
      </h2>
      <p style={{ color: 'var(--on-surface-variant)', textAlign: 'center', fontSize: '0.9rem' }}>
        This is the name recruiters will see on your Skill Passport.
      </p>
      <div style={{ width: '100%' }}>
        <div className="input-label">Your Name</div>
        <input id="onboard-name" className="input-field"
          placeholder="e.g. Priya Sharma"
          value={form.displayName}
          onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))}
          autoFocus
        />
      </div>
      <button className="btn-primary" style={{ width: '100%' }}
        disabled={!form.displayName.trim()} onClick={() => setStep(1)}>
        Next →
      </button>
    </div>,

    // ── Step 1: Skill ─────────────────────────────────────────────────────────
    <div key="skill" style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 24 }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🎯</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem' }}>
          Pick your <span className="gradient-text">main skill</span>
        </h2>
        <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.82rem', marginTop: 4 }}>
          No degree needed — just choose what you're best at.
        </p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {SKILL_CATEGORIES.map(s => (
          <button key={s.label} onClick={() => setForm(f => ({ ...f, skillCategory: s.label }))}
            style={{
              background: form.skillCategory === s.label ? 'rgba(108,59,245,0.25)' : 'var(--surface)',
              border: `1.5px solid ${form.skillCategory === s.label ? 'var(--primary-container)' : 'rgba(73,68,86,0.3)'}`,
              borderRadius: 'var(--radius-md)', padding: '14px 10px',
              display: 'flex', alignItems: 'center', gap: 8,
              cursor: 'pointer', color: 'var(--on-bg)',
              fontWeight: 600, fontSize: '0.85rem',
              boxShadow: form.skillCategory === s.label ? 'var(--glow-primary)' : 'none',
              transition: 'all 0.18s ease',
            }}>
            <span style={{ fontSize: '1.3rem' }}>{s.emoji}</span> {s.label}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
        <button className="btn-glass" style={{ flex: 1 }} onClick={() => setStep(0)}>← Back</button>
        <button className="btn-primary" style={{ flex: 2 }}
          disabled={!form.skillCategory} onClick={() => setStep(2)}>
          Next →
        </button>
      </div>
    </div>,

    // ── Step 2: Location + Role ───────────────────────────────────────────────
    <div key="location" style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 24 }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>📍</div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem' }}>
          Almost <span className="gradient-text">done!</span>
        </h2>
        <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.82rem', marginTop: 4 }}>
          Local recruiters can find you faster.
        </p>
      </div>
      <div>
        <div className="input-label">City / Village *</div>
        <input id="onboard-location" className="input-field"
          placeholder="e.g. Jaipur, Rajasthan"
          value={form.location}
          onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
        />
      </div>
      <div>
        <div className="input-label">Short Bio (optional)</div>
        <textarea className="input-field"
          placeholder="e.g. 5 years experience in hand-stitched garments..."
          rows={3} value={form.bio}
          onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
          style={{ resize: 'none' }}
        />
      </div>
      <div>
        <div className="input-label">I am joining as</div>
        <div style={{ display: 'flex', gap: 10 }}>
          {[
            { v: 'user', icon: '👤', lbl: 'Skill Worker' },
            { v: 'recruiter', icon: '🏢', lbl: 'Recruiter' },
          ].map(({ v, icon, lbl }) => (
            <button key={v} onClick={() => setForm(f => ({ ...f, role: v }))}
              style={{
                flex: 1, background: form.role === v ? 'rgba(108,59,245,0.2)' : 'var(--surface)',
                border: `1.5px solid ${form.role === v ? 'var(--primary-container)' : 'rgba(73,68,86,0.3)'}`,
                borderRadius: 'var(--radius-md)', padding: '14px 8px',
                cursor: 'pointer', color: 'var(--on-bg)',
                fontWeight: 600, fontSize: '0.85rem',
                transition: 'all 0.18s ease',
              }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 4 }}>{icon}</div>
              {lbl}
            </button>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
        <button className="btn-glass" style={{ flex: 1 }} onClick={() => setStep(1)}>← Back</button>
        <button className="btn-primary" style={{ flex: 2 }}
          disabled={saving || !form.location.trim()} onClick={handleSave}>
          {saving ? 'Saving...' : '🚀 Build My Passport'}
        </button>
      </div>
    </div>,
  ];

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--bg)', position: 'relative', overflow: 'hidden' }}>
      <div className="glow-orb glow-purple" style={{ width: 280, height: 280, top: -60, right: -60 }} />
      <div className="container" style={{ paddingTop: 32, paddingBottom: 40 }}>
        {/* Progress dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 4 }}>
          {[0, 1, 2].map(i => (
            <div key={i} className={`step-dot ${i === step ? 'active' : ''}`}
              style={{ background: i < step ? 'var(--primary-container)' : undefined }} />
          ))}
        </div>
        <div style={{ fontSize: '0.72rem', color: 'var(--outline)', textAlign: 'center', marginBottom: 20 }}>
          Step {step + 1} of 3
        </div>
        {steps[step]}
      </div>
    </div>
  );
}
