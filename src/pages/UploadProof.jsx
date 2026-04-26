import { useState, useRef, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { uploadProofVideo, saveProof } from '../services/firebaseService';
import { analyzeSkillWithGemini, calculateTrustScore } from '../services/geminiService';
import TrustScoreRing from '../components/TrustScoreRing';

export default function UploadProof() {
  const { user, userProfile, setUserProfile } = useAuth();
  const [file, setFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [transcript, setTranscript] = useState('');
  const [phase, setPhase] = useState('idle'); // idle | uploading | analyzing | done
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  const handleFile = (f) => {
    if (!f) return;
    if (!f.type.startsWith('video/')) { alert('Please select a video file (MP4, MOV, WEBM).'); return; }
    if (f.size > 100 * 1024 * 1024) { alert('File must be under 100MB.'); return; }
    setFile(f);
    setVideoUrl(URL.createObjectURL(f));
  };

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  const handleSubmit = async () => {
    if (!file || !title.trim()) return;
    setPhase('uploading'); setProgress(0);
    try {
      const videoDownloadUrl = await uploadProofVideo(file, user?.uid || 'demo', setProgress);
      setPhase('analyzing');

      const textForAI = transcript.trim() || `${title}. ${description}`;
      const aiResult = await analyzeSkillWithGemini(textForAI, userProfile?.skillCategory || 'General');

      const newProofCount = (userProfile?.proofCount || 0) + 1;
      const trustScore = calculateTrustScore({
        hasVideo: true,
        clarityScore: aiResult.clarityScore,
        confidenceLevel: aiResult.confidenceLevel,
        proofCount: newProofCount,
        communityRating: 3,
      });

      await saveProof(user?.uid || 'demo', {
        title, description,
        transcript: textForAI,
        videoUrl: videoDownloadUrl,
        skillCategory: userProfile?.skillCategory,
        skillTags: aiResult.skillTags,
        clarityScore: aiResult.clarityScore,
        confidenceLevel: aiResult.confidenceLevel,
        aiSummary: aiResult.summary,
        trustScore,
      });

      // Update local profile state
      if (setUserProfile) {
        setUserProfile(prev => prev ? { ...prev, trustScore, proofCount: newProofCount } : prev);
      }

      setResult({ ...aiResult, trustScore });
      setPhase('done');
    } catch (err) {
      console.error(err);
      setPhase('idle');
      alert('Upload failed. Please try again.');
    }
  };

  const reset = () => {
    setFile(null); setVideoUrl(null); setTitle('');
    setDescription(''); setTranscript(''); setResult(null); setPhase('idle');
  };

  // ── Done state ──────────────────────────────────────────────────────────────
  if (phase === 'done' && result) {
    return (
      <div className="page" style={{ background: 'var(--bg)' }}>
        <div className="container" style={{ paddingTop: 60 }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ fontSize: '3.5rem', marginBottom: 12, animation: 'float 3s ease-in-out infinite' }}>🎉</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', marginBottom: 8 }}>
              <span className="gradient-text">Proof Uploaded!</span>
            </h2>
            <p style={{ color: 'var(--on-surface-variant)' }}>
              Your skill is now visible to recruiters.
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
            <TrustScoreRing score={result.trustScore} size={120} />
          </div>
          <div style={{ textAlign: 'center', marginBottom: 28, color: 'var(--outline)', fontSize: '0.82rem' }}>
            New Trust Score
          </div>

          <div className="card" style={{ padding: 20, marginBottom: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { label: 'Clarity Score', value: result.clarityScore, colorClass: '' },
                { label: 'Confidence Level', value: result.confidenceLevel, colorClass: 'progress-fill-teal' },
              ].map(({ label, value, colorClass }) => (
                <div key={label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: '0.82rem', color: 'var(--on-surface-variant)' }}>{label}</span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: colorClass ? 'var(--secondary-container)' : 'var(--primary)' }}>
                      {value}/100
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className={`progress-fill ${colorClass}`} style={{ width: `${value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="ai-card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: '1.2rem' }}>🤖</span>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.88rem', color: 'var(--secondary)' }}>
                Gemini AI Analysis
              </span>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--on-surface-variant)', lineHeight: 1.6 }}>
              {result.summary}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
              {result.skillTags.map(t => <span key={t} className="chip">{t}</span>)}
            </div>
          </div>

          <button className="btn-primary" style={{ width: '100%' }} onClick={reset}>
            ⬆️ Upload Another Proof
          </button>
        </div>
      </div>
    );
  }

  // ── Upload form ─────────────────────────────────────────────────────────────
  return (
    <div className="page" style={{ background: 'var(--bg)' }}>
      <div className="container" style={{ paddingTop: 52 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', marginBottom: 4 }}>
          Upload <span className="gradient-text">Proof</span>
        </h1>
        <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.85rem', marginBottom: 24 }}>
          Record yourself demonstrating your skill. Explain out loud for a higher AI score!
        </p>

        {/* Drop zone / video preview */}
        {!videoUrl ? (
          <div className={`dropzone ${dragging ? 'active' : ''}`}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🎥</div>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginBottom: 6 }}>
              Drop your video here
            </p>
            <p style={{ color: 'var(--outline)', fontSize: '0.82rem' }}>
              or click to browse · MP4, MOV, WEBM · Max 100MB
            </p>
            <input ref={fileRef} type="file" accept="video/*"
              style={{ display: 'none' }}
              onChange={e => handleFile(e.target.files[0])} />
          </div>
        ) : (
          <div style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: 4 }}>
            <video src={videoUrl} controls style={{ width: '100%', borderRadius: 'var(--radius-lg)', background: '#000', maxHeight: 260 }} />
            <button onClick={reset}
              style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.65)', border: 'none', color: '#fff', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              ✕
            </button>
          </div>
        )}

        {/* Form fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 20 }}>
          <div>
            <div className="input-label">Proof Title *</div>
            <input id="proof-title" className="input-field"
              placeholder="e.g. Stitching a Blouse from Scratch"
              value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div>
            <div className="input-label">What did you demonstrate?</div>
            <textarea className="input-field"
              placeholder="Describe what skill you're showing and how you did it..."
              rows={3} value={description}
              onChange={e => setDescription(e.target.value)}
              style={{ resize: 'none' }} />
          </div>
          <div>
            <div className="input-label">Voice Transcript (optional)</div>
            <textarea className="input-field"
              placeholder="Paste what you said in the video — boosts your AI clarity score..."
              rows={3} value={transcript}
              onChange={e => setTranscript(e.target.value)}
              style={{ resize: 'none' }} />
            <p style={{ fontSize: '0.72rem', color: 'var(--outline)', marginTop: 5 }}>
              💡 Tip: Adding a transcript raises your Clarity & Confidence scores in AI analysis.
            </p>
          </div>
        </div>

        {/* Upload button */}
        <button className="btn-primary" style={{ width: '100%', marginTop: 24, padding: 15 }}
          disabled={!file || !title.trim() || phase !== 'idle'}
          onClick={handleSubmit}>
          {phase === 'uploading'
            ? `Uploading... ${progress}%`
            : phase === 'analyzing'
              ? '🤖 Gemini is analyzing your skill...'
              : '🚀 Submit Proof'}
        </button>

        {/* Progress bar */}
        {phase === 'uploading' && (
          <div className="progress-track" style={{ marginTop: 10 }}>
            <div className="progress-fill" style={{ width: `${progress}%`, transition: 'width 0.3s ease' }} />
          </div>
        )}

        {/* Tips card */}
        <div className="card" style={{ marginTop: 24, padding: 18, marginBottom: 8 }}>
          <div style={{ fontWeight: 700, marginBottom: 12, fontSize: '0.9rem' }}>💡 Tips for a high Trust Score</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              ['🎤', 'Explain what you are doing while working'],
              ['💡', 'Show the full process — not just the result'],
              ['🕐', '2–5 minute videos score highest'],
              ['🔊', 'Speak clearly — AI converts your voice to text'],
              ['📱', 'Good lighting makes a strong first impression'],
            ].map(([icon, tip]) => (
              <div key={tip} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <span style={{ flexShrink: 0 }}>{icon}</span>
                <span style={{ fontSize: '0.82rem', color: 'var(--on-surface-variant)', lineHeight: 1.5 }}>{tip}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
