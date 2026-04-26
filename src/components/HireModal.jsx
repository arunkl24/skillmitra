import { useState } from 'react';
import { sendHireRequest } from '../services/firebaseService';
import { useAuth } from '../contexts/AuthContext';

export default function HireModal({ user: target, onClose }) {
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) return;
    setSending(true);
    await sendHireRequest(user?.uid || 'demo', target, message);
    setSent(true);
    setSending(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <div style={{ width: 40, height: 4, background: 'var(--surface-highest)', borderRadius: 2, margin: '0 auto 20px' }} />

        {!sent ? (
          <>
            {/* Target user info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              {target.photoURL ? (
                <img src={target.photoURL} alt="" className="avatar" style={{ width: 48, height: 48 }} />
              ) : (
                <div className="avatar-placeholder" style={{ width: 48, height: 48, fontSize: '1.1rem' }}>
                  {(target.displayName || 'U').charAt(0)}
                </div>
              )}
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem' }}>
                  {target.displayName}
                </div>
                <div className="skill-badge" style={{ marginTop: 4, fontSize: '0.75rem' }}>
                  🎯 {target.skillCategory}
                </div>
                {target.trustScore > 0 && (
                  <div className="badge-score" style={{ marginTop: 4, fontSize: '0.72rem' }}>
                    ⭐ Trust Score: {target.trustScore}
                  </div>
                )}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div className="input-label">Your Message</div>
              <textarea id="hire-message" className="input-field"
                placeholder={`Hi ${(target.displayName || '').split(' ')[0]}, I watched your ${target.skillCategory} proof and I'm impressed! I'd love to discuss an opportunity with you...`}
                rows={5} value={message}
                onChange={e => setMessage(e.target.value)}
                style={{ resize: 'none' }}
                autoFocus
              />
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn-glass" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
              <button className="btn-primary" style={{ flex: 2 }}
                disabled={!message.trim() || sending} onClick={handleSend}>
                {sending ? 'Sending...' : '🤝 Send Hire Request'}
              </button>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: 12, animation: 'float 2s ease-in-out infinite' }}>🎊</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', marginBottom: 8 }}>
              Request <span className="gradient-text">Sent!</span>
            </h3>
            <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.88rem', marginBottom: 24, lineHeight: 1.6 }}>
              Your hire request has been sent to <strong>{target.displayName}</strong>. They'll be notified and can reach you directly.
            </p>
            <button className="btn-primary" onClick={onClose} style={{ width: '100%' }}>
              ✓ Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
