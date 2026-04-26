import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getUserProofs } from '../services/firebaseService';
import TrustScoreRing from '../components/TrustScoreRing';
import ProofVideoCard from '../components/ProofVideoCard';
import TrustBreakdown from '../components/TrustBreakdown';

export default function SkillPassport() {
  const { user, userProfile } = useAuth();
  const [proofs, setProofs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getUserProofs(user.uid).then(p => { setProofs(p); setLoading(false); });
  }, [user]);

  const initials = (userProfile?.displayName || 'U').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const trust = userProfile?.trustScore || 0;
  const latestProof = proofs[0];

  return (
    <div className="page" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <div style={{ background: 'var(--surface-low)', paddingTop: 52, paddingBottom: 0, position: 'relative', overflow: 'hidden' }}>
        <div className="glow-orb glow-purple" style={{ width: 200, height: 200, top: -60, right: -40 }} />
        <div className="container">
          {/* Profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 24 }}>
            {user?.photoURL
              ? <img src={user.photoURL} alt="avatar" className="avatar" style={{ width: 72, height: 72 }} />
              : <div className="avatar-placeholder" style={{ width: 72, height: 72, fontSize: '1.5rem' }}>{initials}</div>
            }
            <div style={{ flex: 1 }}>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', marginBottom: 4 }}>
                {userProfile?.displayName || 'Skill Worker'}
              </h1>
              {userProfile?.skillCategory && (
                <div className="skill-badge" style={{ marginBottom: 4 }}>
                  🎯 {userProfile.skillCategory}
                </div>
              )}
              {userProfile?.location && (
                <div style={{ fontSize: '0.78rem', color: 'var(--outline)' }}>📍 {userProfile.location}</div>
              )}
            </div>
            <TrustScoreRing score={trust} size={72} />
          </div>

          {/* Trust breakdown */}
          <TrustBreakdown proof={latestProof} proofCount={userProfile?.proofCount || 0} />
        </div>
      </div>

      {/* AI Summary */}
      {latestProof?.aiSummary && (
        <div className="container" style={{ paddingTop: 20 }}>
          <div className="ai-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: '1.2rem' }}>🤖</span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9rem', color: 'var(--secondary)' }}>Gemini AI Analysis</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--on-surface-variant)', lineHeight: 1.6 }}>{latestProof.aiSummary}</p>
            {latestProof.skillTags?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                {latestProof.skillTags.map(tag => <span key={tag} className="chip">{tag}</span>)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Proof Videos */}
      <div className="container" style={{ paddingTop: 24, paddingBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div className="section-title">🎥 Proof Videos</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--outline)' }}>{proofs.length} proof{proofs.length !== 1 ? 's' : ''}</span>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1, 2].map(i => <div key={i} className="skeleton" style={{ height: 200 }} />)}
          </div>
        ) : proofs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--outline)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>📭</div>
            <p style={{ fontWeight: 600 }}>No proof videos yet</p>
            <p style={{ fontSize: '0.82rem', marginTop: 4 }}>Upload your first skill video to start building trust!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {proofs.map(proof => <ProofVideoCard key={proof.id} proof={proof} />)}
          </div>
        )}
      </div>

      {/* No proof prompt */}
      {!loading && proofs.length === 0 && (
        <div className="container" style={{ paddingTop: 8 }}>
          <div style={{ background: 'rgba(108,59,245,0.08)', border: '1px dashed rgba(108,59,245,0.3)', borderRadius: 'var(--radius-lg)', padding: 20, textAlign: 'center' }}>
            <div style={{ fontSize: '0.88rem', color: 'var(--on-surface-variant)' }}>
              Your Trust Score is <strong style={{ color: 'var(--primary)' }}>0</strong> – upload a proof video to boost it instantly!
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
