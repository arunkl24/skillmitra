export default function TrustBreakdown({ proof, proofCount = 0 }) {
  const hasVideo = !!proof?.videoUrl;
  const clarityScore = proof?.clarityScore || 0;
  const confidenceLevel = proof?.confidenceLevel || 0;

  const items = [
    { icon: '🎥', label: 'Video Proof', pct: 30, fill: hasVideo ? 30 : 0, colorClass: '' },
    { icon: '🎤', label: 'Voice Clarity', pct: 20, fill: Math.round((clarityScore / 100) * 20), colorClass: 'progress-fill-teal' },
    { icon: '🤖', label: 'AI Analysis', pct: 20, fill: Math.round((confidenceLevel / 100) * 20), colorClass: 'progress-fill-teal' },
    { icon: '🔁', label: 'Consistency', pct: 15, fill: Math.min(proofCount * 5, 15), colorClass: 'progress-fill-gold' },
    { icon: '👥', label: 'Community', pct: 15, fill: proof?.votes ? Math.min(proof.votes * 3, 15) : 0, colorClass: 'progress-fill-gold' },
  ];

  return (
    <div className="card" style={{ padding: '16px', marginBottom: 4 }}>
      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 14 }}>
        Trust Score Breakdown
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.map(({ icon, label, pct, fill, colorClass }) => (
          <div key={label}>
            <div className="trust-row" style={{ marginBottom: 6 }}>
              <span className="trust-icon">{icon}</span>
              <span className="trust-label">{label}</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--outline)' }}>max {pct}</span>
              <span className="trust-pct">{fill}</span>
            </div>
            <div className="progress-track">
              <div className={`progress-fill ${colorClass}`} style={{ width: `${(fill / pct) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
