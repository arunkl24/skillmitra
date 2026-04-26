import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getAllUsers } from '../services/firebaseService';
import { sendHireRequest } from '../services/firebaseService';
import { voteProof } from '../services/firebaseService';
import TrustScoreRing from '../components/TrustScoreRing';
import HireModal from '../components/HireModal';

const SKILL_FILTERS = ['All', 'Cooking', 'Tailoring', 'Web Dev', 'Plumbing', 'Art & Design', 'Carpentry', 'Electrician', 'Photography', 'Music'];

export default function RecruiterBrowse() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [hireTarget, setHireTarget] = useState(null);
  const [playingProof, setPlayingProof] = useState(null);

  useEffect(() => {
    getAllUsers().then(data => { setUsers(data); setLoading(false); });
  }, []);

  const filtered = users.filter(u => {
    const matchFilter = filter === 'All' || u.skillCategory === filter;
    const q = search.toLowerCase();
    const matchSearch = !q ||
      u.displayName?.toLowerCase().includes(q) ||
      u.skillCategory?.toLowerCase().includes(q) ||
      u.location?.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  return (
    <div className="page" style={{ background: 'var(--bg)' }}>
      {/* Sticky header */}
      <div style={{
        background: 'rgba(18,18,34,0.9)', backdropFilter: 'blur(20px)',
        padding: '52px 0 12px', position: 'sticky', top: 0, zIndex: 10,
        borderBottom: '1px solid var(--outline-variant)',
      }}>
        <div className="container">
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', marginBottom: 14 }}>
            Hire by <span className="gradient-text">Proof</span>
          </h1>
          {/* Search */}
          <div className="search-bar" style={{ marginBottom: 10 }}>
            <svg width="16" height="16" fill="none" stroke="var(--outline)" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input placeholder="Search skills, names, locations..." value={search}
              onChange={e => setSearch(e.target.value)} />
            {search && (
              <button onClick={() => setSearch('')}
                style={{ background: 'none', border: 'none', color: 'var(--outline)', cursor: 'pointer', fontSize: '1rem' }}>✕</button>
            )}
          </div>
          {/* Filter chips */}
          <div className="filter-scroll">
            {SKILL_FILTERS.map(f => (
              <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="container" style={{ paddingTop: 14, paddingBottom: 4 }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--outline)', fontWeight: 600 }}>
          {loading ? 'Loading...' : `${filtered.length} skill worker${filtered.length !== 1 ? 's' : ''} found`}
        </div>
      </div>

      {/* Users feed */}
      <div className="container" style={{ paddingTop: 8 }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[1, 2, 3].map(i => (
              <div key={i} className="skeleton" style={{ height: 300, borderRadius: 18 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--outline)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🔍</div>
            <p style={{ fontWeight: 600 }}>No skill workers found</p>
            <p style={{ fontSize: '0.82rem', marginTop: 4 }}>Try a different filter</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {filtered.map(u => (
              <UserCard key={u.id} u={u}
                onHire={() => setHireTarget(u)}
                onPlay={() => u.latestProof && setPlayingProof(u.latestProof)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Hire Modal */}
      {hireTarget && <HireModal user={hireTarget} onClose={() => setHireTarget(null)} />}

      {/* Video Player Modal */}
      {playingProof && (
        <div className="modal-overlay" onClick={() => setPlayingProof(null)}>
          <div style={{ width: '100%', maxWidth: 480, padding: 16 }} onClick={e => e.stopPropagation()}>
            {playingProof.videoUrl ? (
              <video src={playingProof.videoUrl} controls autoPlay
                style={{ width: '100%', borderRadius: 'var(--radius-lg)', maxHeight: '65dvh' }} />
            ) : (
              <div style={{
                aspectRatio: '16/9', background: 'linear-gradient(135deg, var(--surface-high), var(--primary-container))',
                borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', gap: 12,
              }}>
                <div style={{ fontSize: '3rem' }}>🎬</div>
                <p style={{ color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>Demo Preview</p>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', textAlign: 'center', padding: '0 24px' }}>
                  Real videos appear here when users upload their proof
                </p>
              </div>
            )}
            <div className="modal-sheet" style={{ borderRadius: 'var(--radius-lg)', marginTop: 12 }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>{playingProof.title}</div>
              {playingProof.aiSummary && (
                <p style={{ fontSize: '0.82rem', color: 'var(--on-surface-variant)', lineHeight: 1.5 }}>
                  {playingProof.aiSummary}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UserCard({ u, onHire, onPlay }) {
  const [voted, setVoted] = useState(false);
  const [voteCount, setVoteCount] = useState(u.latestProof?.votes || 0);
  const proof = u.latestProof;

  const handleVote = async () => {
    if (voted || !proof) return;
    await voteProof(proof.id);
    setVoted(true);
    setVoteCount(v => v + 1);
  };

  const initials = (u.displayName || 'U').charAt(0).toUpperCase();

  return (
    <div className="user-card">
      {/* Video thumbnail / placeholder */}
      <div className="video-thumb" style={{ aspectRatio: '16/9', cursor: 'pointer' }} onClick={onPlay}>
        {proof?.videoUrl ? (
          <video src={proof.videoUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{
            width: '100%', height: '100%',
            background: `linear-gradient(135deg, hsl(${(u.displayName?.charCodeAt(0) || 80) * 3}, 60%, 20%), hsl(${(u.displayName?.charCodeAt(0) || 80) * 3 + 40}, 70%, 30%))`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8,
          }}>
            <div style={{ fontSize: '2.5rem' }}>🎬</div>
            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>
              {proof?.title || 'Skill Proof Video'}
            </div>
          </div>
        )}
        <div className="play-btn">
          <div className="play-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg>
          </div>
        </div>
        {/* Score badge on video */}
        {(u.trustScore || 0) > 0 && (
          <div style={{ position: 'absolute', top: 10, right: 10 }}>
            <div className="badge-score">⭐ {u.trustScore}</div>
          </div>
        )}
      </div>

      {/* Card body */}
      <div style={{ padding: '14px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          {u.photoURL ? (
            <img src={u.photoURL} alt="" className="avatar" style={{ width: 44, height: 44, flexShrink: 0 }} />
          ) : (
            <div className="avatar-placeholder" style={{ width: 44, height: 44, fontSize: '1.1rem', flexShrink: 0 }}>
              {initials}
            </div>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem' }}>
              {u.displayName || 'Anonymous'}
            </div>
            <div className="skill-badge" style={{ marginTop: 4, fontSize: '0.75rem' }}>
              🎯 {u.skillCategory}
            </div>
            {u.location && (
              <div style={{ fontSize: '0.72rem', color: 'var(--outline)', marginTop: 3 }}>
                📍 {u.location}
              </div>
            )}
          </div>
          <TrustScoreRing score={u.trustScore || 0} size={54} />
        </div>

        {/* AI skill tags */}
        {proof?.skillTags?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
            {proof.skillTags.slice(0, 4).map(t => (
              <span key={t} className="chip">{t}</span>
            ))}
          </div>
        )}

        {/* Score strip */}
        {proof && (
          <div style={{ display: 'flex', gap: 0, marginTop: 14, background: 'var(--surface-highest)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
            {[
              { label: 'Clarity', value: proof.clarityScore, color: 'var(--secondary-container)' },
              { label: 'Confidence', value: proof.confidenceLevel, color: 'var(--tertiary)' },
              { label: 'Proofs', value: u.proofTotal || 0, color: 'var(--primary)' },
            ].map(({ label, value, color }, i) => (
              <div key={label} style={{ flex: 1, padding: '10px 8px', textAlign: 'center', borderRight: i < 2 ? '1px solid var(--outline-variant)' : 'none' }}>
                <div style={{ fontWeight: 800, fontSize: '1rem', color }}>{value || '–'}</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--outline)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>{label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <button className="btn-glass" style={{ flex: 1, fontSize: '0.82rem' }} onClick={onPlay}>
            ▶ Watch Proof
          </button>
          <button className="btn-hire" style={{ flex: 1 }} onClick={onHire}>
            🤝 Hire
          </button>
          <button onClick={handleVote}
            style={{
              background: voted ? 'rgba(245,166,35,0.2)' : 'var(--surface-highest)',
              border: `1px solid ${voted ? 'var(--gold)' : 'var(--outline-variant)'}`,
              borderRadius: 'var(--radius-full)', padding: '8px 14px',
              cursor: voted ? 'default' : 'pointer',
              transition: 'var(--transition)',
              color: voted ? 'var(--gold)' : 'var(--outline)',
              fontWeight: 700, fontSize: '0.82rem',
            }}>
            {voted ? '⭐' : '☆'} {voteCount}
          </button>
        </div>
      </div>
    </div>
  );
}
