import { useState } from 'react';

export default function ProofVideoCard({ proof }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="video-card">
      <div className="video-thumb" style={{ aspectRatio: '16/9', cursor: 'pointer' }} onClick={() => setPlaying(true)}>
        {proof.videoUrl ? (
          playing
            ? <video src={proof.videoUrl} autoPlay controls style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <>
                <video src={proof.videoUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div className="play-btn">
                  <div className="play-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg>
                  </div>
                </div>
              </>
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', background: 'linear-gradient(135deg, var(--surface-high), var(--primary-container))' }}>🎬</div>
        )}
      </div>

      <div style={{ padding: '14px 16px' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>
          {proof.title}
        </div>
        {proof.description && (
          <p style={{ fontSize: '0.82rem', color: 'var(--on-surface-variant)', lineHeight: 1.5, marginBottom: 10 }}>
            {proof.description}
          </p>
        )}

        {/* Scores */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
          {proof.clarityScore && (
            <div className="card" style={{ flex: 1, padding: '8px', textAlign: 'center', border: 'none', background: 'var(--surface-high)' }}>
              <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--secondary-container)' }}>{proof.clarityScore}</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--outline)', textTransform: 'uppercase' }}>Clarity</div>
            </div>
          )}
          {proof.confidenceLevel && (
            <div className="card" style={{ flex: 1, padding: '8px', textAlign: 'center', border: 'none', background: 'var(--surface-high)' }}>
              <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--tertiary)' }}>{proof.confidenceLevel}</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--outline)', textTransform: 'uppercase' }}>Confidence</div>
            </div>
          )}
          {proof.trustScore && (
            <div className="card" style={{ flex: 1, padding: '8px', textAlign: 'center', border: 'none', background: 'var(--surface-high)' }}>
              <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--gold)' }}>{proof.trustScore}</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--outline)', textTransform: 'uppercase' }}>Trust</div>
            </div>
          )}
        </div>

        {/* AI Tags */}
        {proof.skillTags?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {proof.skillTags.map(tag => <span key={tag} className="chip">{tag}</span>)}
          </div>
        )}

        {/* AI Summary */}
        {proof.aiSummary && (
          <div className="ai-card" style={{ marginTop: 12 }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: 6 }}>🤖 AI Summary</div>
            <p style={{ fontSize: '0.78rem', color: 'var(--on-surface-variant)', lineHeight: 1.5 }}>{proof.aiSummary}</p>
          </div>
        )}

        {/* Votes */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, fontSize: '0.75rem', color: 'var(--outline)' }}>
          <span>⭐ {proof.votes || 0} votes</span>
          <span>•</span>
          <span>👁️ {proof.views || 0} views</span>
          {proof.createdAt && (
            <>
              <span>•</span>
              <span>{new Date(proof.createdAt.seconds * 1000).toLocaleDateString()}</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
