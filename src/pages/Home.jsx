import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getTopUsers, getRecentProofs } from '../services/firebaseService';
import TrustScoreRing from '../components/TrustScoreRing';

export default function Home() {
  const { userProfile, user } = useAuth();
  const [topUsers, setTopUsers] = useState([]);
  const [recentProofs, setRecentProofs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [top, recent] = await Promise.all([
          getTopUsers(5),
          getRecentProofs(6)
        ]);
        setTopUsers(top);
        setRecentProofs(recent);
      } catch (err) {
        console.error("Failed to load home data", err);
      }
      setLoading(false);
    };
    load();
  }, []);

  const isRecruiter = userProfile?.role === 'recruiter';

  return (
    <div className="page" style={{ background: 'var(--bg)' }}>
      {/* Hero bar */}
      <div style={{ background: 'linear-gradient(160deg, rgba(108,59,245,0.18) 0%, rgba(0,210,253,0.06) 100%)', padding: '52px 0 24px', borderBottom: '1px solid var(--outline-variant)' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {user?.photoURL
              ? <img src={user.photoURL} alt="" className="avatar" style={{ width: 52, height: 52 }} />
              : <div className="avatar-placeholder" style={{ width: 52, height: 52 }}>{(userProfile?.displayName || 'U')[0]}</div>
            }
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700 }}>
                Hey, {userProfile?.displayName?.split(' ')[0] || 'there'} 👋
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--on-surface-variant)' }}>
                {isRecruiter ? '🏢 Recruiter · Hire by proof' : `🎯 ${userProfile?.skillCategory || 'Skill Worker'} · Trust Score: ${userProfile?.trustScore || 0}`}
              </div>
            </div>
            {!isRecruiter && <TrustScoreRing score={userProfile?.trustScore || 0} size={52} style={{ marginLeft: 'auto' }} />}
          </div>

          {/* Quick stats */}
          {!isRecruiter && (
            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              {[
                { icon: '🎥', label: 'Proofs', value: userProfile?.proofCount || 0 },
                { icon: '⭐', label: 'Trust Score', value: userProfile?.trustScore || 0 },
                { icon: '👥', label: 'Profile Views', value: Math.floor(Math.random() * 40 + 10) },
              ].map(({ icon, label, value }) => (
                <div key={label} className="card" style={{ flex: 1, padding: '12px 8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.2rem' }}>{icon}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--primary)', lineHeight: 1.2, marginTop: 4 }}>{value}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--outline)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Skill Workers */}
      <div className="container" style={{ paddingTop: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div className="section-title">🏆 Top Skill Workers</div>
          <span className="chip chip-gold">Leaderboard</span>
        </div>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 64, borderRadius: 12 }} />)}
          </div>
        ) : topUsers.length === 0 ? (
          <div className="card" style={{ padding: 20, textAlign: 'center', color: 'var(--outline)', fontSize: '0.85rem' }}>
            No skill workers yet. Be the first! 🚀
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {topUsers.map((u, i) => (
              <div key={u.id} className="card" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', color: i === 0 ? 'var(--gold)' : i === 1 ? 'var(--primary)' : 'var(--outline)', width: 24, textAlign: 'center', flexShrink: 0 }}>
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`}
                </div>
                {u.photoURL
                  ? <img src={u.photoURL} alt="" className="avatar" style={{ width: 40, height: 40, flexShrink: 0 }} />
                  : <div className="avatar-placeholder" style={{ width: 40, height: 40, fontSize: '0.9rem', flexShrink: 0 }}>{(u.displayName || 'U')[0]}</div>
                }
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.displayName}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--on-surface-variant)' }}>🎯 {u.skillCategory}</div>
                </div>
                <div className="badge-score">⭐ {u.trustScore}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Proofs */}
      {recentProofs.length > 0 && (
        <div className="container" style={{ paddingTop: 28 }}>
          <div className="section-title" style={{ marginBottom: 14 }}>🎬 Recent Proofs</div>
          <div className="grid-2">
            {recentProofs.map(proof => (
              <div key={proof.id} className="video-card">
                <div className="video-thumb" style={{ aspectRatio: '9/12' }}>
                  {proof.videoUrl
                    ? <video src={proof.videoUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, var(--surface-high), var(--primary-container))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>🎬</div>
                  }
                  <div className="play-btn">
                    <div className="play-icon" style={{ width: 36, height: 36 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg>
                    </div>
                  </div>
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '8px', background: 'linear-gradient(transparent, rgba(0,0,0,0.7))' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#fff', lineHeight: 1.3 }}>{proof.title}</div>
                    {proof.trustScore && <div className="badge-score" style={{ marginTop: 4, fontSize: '0.65rem' }}>⭐ {proof.trustScore}</div>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mission banner */}
      <div className="container" style={{ paddingTop: 28 }}>
        <div style={{ background: 'linear-gradient(135deg, rgba(108,59,245,0.15), rgba(0,210,253,0.1))', border: '1px solid rgba(204,190,255,0.15)', borderRadius: 'var(--radius-lg)', padding: '20px 16px', textAlign: 'center' }}>
          <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>⛓️</div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: 6 }}>Hiring That Actually Makes Sense</div>
          <p style={{ fontSize: '0.82rem', color: 'var(--on-surface-variant)', lineHeight: 1.6 }}>
            No degree? No problem. Your skills speak louder than any certificate. Upload proof. Get hired.
          </p>
        </div>
      </div>
    </div>
  );
}
