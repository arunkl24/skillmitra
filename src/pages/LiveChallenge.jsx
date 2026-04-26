import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { uploadProofVideo, saveProof, getChallenges, postChallenge } from '../services/firebaseService';
import { analyzeSkillWithGemini, calculateTrustScore } from '../services/geminiService';

export default function LiveChallenge() {
  const { user, userProfile } = useAuth();
  const isRecruiter = userProfile?.role === 'recruiter';

  return (
    <div className="page" style={{ background: 'var(--bg)' }}>
      <div className="container" style={{ paddingTop: 52 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <span style={{ fontSize: '1.8rem' }}>⚡</span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
            Live <span className="gradient-text">Skill Challenge</span>
          </h1>
        </div>
        <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.85rem', marginBottom: 28 }}>
          {isRecruiter
            ? 'Assign quick tasks to workers. They respond with a video proof within 24 hours.'
            : 'Accept challenges from recruiters and prove your skills in real-time.'}
        </p>

        {isRecruiter ? <RecruiterChallengePanel /> : <WorkerChallengePanel />}
      </div>
    </div>
  );
}

/* ─── RECRUITER: Post a challenge ─── */
function RecruiterChallengePanel() {
  const { user, userProfile } = useAuth();
  const [skill, setSkill] = useState('');
  const [task, setTask] = useState('');
  const [deadline, setDeadline] = useState('24');
  const [posted, setPosted] = useState(false);
  const [posting, setPosting] = useState(false);
  const [challenges, setChallenges] = useState([]);

  useEffect(() => { fetchChallenges(); }, []);

  const fetchChallenges = async () => {
    const data = await getChallenges();
    setChallenges(data.filter(c => c.postedBy === user.uid));
  };

  const handlePost = async () => {
    if (!task.trim() || !skill.trim()) return;
    setPosting(true);
    await postChallenge({
      postedBy: user.uid,
      recruiterName: userProfile?.displayName || 'Recruiter',
      skillRequired: skill,
      task,
      deadline: parseInt(deadline),
    });
    setPosted(true);
    setPosting(false);
    setTask(''); setSkill('');
    await fetchChallenges();
    setTimeout(() => setPosted(false), 3000);
  };

  return (
    <>
      <div className="card" style={{ padding: 20, marginBottom: 24 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginBottom: 16 }}>
          📋 Post a Skill Challenge
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <div className="input-label">Skill Required</div>
            <input id="challenge-skill" className="input-field" placeholder="e.g. Tailoring, Web Dev, Cooking..."
              value={skill} onChange={e => setSkill(e.target.value)} />
          </div>
          <div>
            <div className="input-label">Task Description</div>
            <textarea className="input-field" placeholder="e.g. Stitch a button onto a shirt and explain each step clearly on camera..." rows={4}
              value={task} onChange={e => setTask(e.target.value)} style={{ resize: 'none' }} />
          </div>
          <div>
            <div className="input-label">Response Deadline</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {['12', '24', '48', '72'].map(h => (
                <button key={h} onClick={() => setDeadline(h)}
                  style={{ flex: 1, padding: '10px 4px', background: deadline === h ? 'rgba(108,59,245,0.25)' : 'var(--surface-highest)', border: `1px solid ${deadline === h ? 'var(--primary-container)' : 'var(--outline-variant)'}`, borderRadius: 'var(--radius-md)', color: 'var(--on-bg)', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', transition: 'var(--transition)' }}>
                  {h}h
                </button>
              ))}
            </div>
          </div>

          {posted && (
            <div style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 'var(--radius-md)', padding: '10px 14px', color: '#22c55e', fontWeight: 600, fontSize: '0.85rem' }}>
              ✅ Challenge posted! Workers will be notified.
            </div>
          )}

          <button className="btn-primary" disabled={!task.trim() || !skill.trim() || posting} onClick={handlePost}>
            {posting ? 'Posting...' : '⚡ Post Challenge'}
          </button>
        </div>
      </div>

      {/* Posted challenges */}
      {challenges.length > 0 && (
        <>
          <div className="section-title" style={{ marginBottom: 12 }}>Your Posted Challenges</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {challenges.map(c => (
              <div key={c.id} className="card" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span className="skill-badge" style={{ fontSize: '0.75rem' }}>🎯 {c.skillRequired}</span>
                  <span style={{ background: c.status === 'open' ? 'rgba(34,197,94,0.15)' : 'rgba(108,59,245,0.15)', color: c.status === 'open' ? '#22c55e' : 'var(--primary)', fontSize: '0.72rem', fontWeight: 700, padding: '3px 10px', borderRadius: 'var(--radius-full)', border: `1px solid ${c.status === 'open' ? 'rgba(34,197,94,0.3)' : 'rgba(204,190,255,0.2)'}` }}>
                    {c.status === 'open' ? '🟢 Open' : '⭕ Closed'}
                  </span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--on-surface-variant)', lineHeight: 1.5, marginBottom: 8 }}>{c.task}</p>
                <div style={{ fontSize: '0.75rem', color: 'var(--outline)' }}>⏱ {c.deadline}h deadline · 📹 {c.responses || 0} responses</div>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}

/* ─── WORKER: Accept & respond to challenges ─── */
function WorkerChallengePanel() {
  const { user, userProfile } = useAuth();
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState(null);

  useEffect(() => {
    const load = async () => {
      const all = await getChallenges();
      setChallenges(all.filter(c => c.status === 'open' && (!c.skillRequired || c.skillRequired === userProfile?.skillCategory || c.skillRequired.toLowerCase().includes(userProfile?.skillCategory?.toLowerCase() || ''))));
      setLoading(false);
    };
    load();
  }, [userProfile]);

  if (loading) return <div className="skeleton" style={{ height: 200, borderRadius: 18 }} />;

  if (challenges.length === 0) return (
    <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--outline)' }}>
      <div style={{ fontSize: '3rem', marginBottom: 12 }}>😴</div>
      <p style={{ fontWeight: 600 }}>No open challenges yet</p>
      <p style={{ fontSize: '0.82rem', marginTop: 4 }}>Check back later or upload your own proof!</p>
    </div>
  );

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {challenges.map(c => (
          <ChallengeCard key={c.id} challenge={c} onRespond={() => setResponding(c)} />
        ))}
      </div>
      {responding && <ChallengeResponseModal challenge={responding} onClose={() => setResponding(null)} userId={user.uid} userProfile={userProfile} />}
    </>
  );
}

function ChallengeCard({ challenge, onRespond }) {
  const hoursLeft = challenge.deadline || 24;
  return (
    <div className="card" style={{ padding: 16, borderLeft: '3px solid var(--primary-container)', background: 'linear-gradient(135deg, rgba(108,59,245,0.06), var(--surface))' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <span className="skill-badge" style={{ fontSize: '0.75rem' }}>🎯 {challenge.skillRequired}</span>
        <span style={{ fontSize: '0.72rem', color: 'var(--tertiary)', fontWeight: 700 }}>⏰ {hoursLeft}h left</span>
      </div>
      <p style={{ fontSize: '0.88rem', lineHeight: 1.6, marginBottom: 12 }}>{challenge.task}</p>
      <div style={{ fontSize: '0.75rem', color: 'var(--outline)', marginBottom: 14 }}>
        Posted by <strong style={{ color: 'var(--on-surface-variant)' }}>{challenge.recruiterName || 'Recruiter'}</strong> · {challenge.responses || 0} responses
      </div>
      <button className="btn-primary" style={{ width: '100%' }} onClick={onRespond}>
        ⚡ Accept & Respond with Video
      </button>
    </div>
  );
}

function ChallengeResponseModal({ challenge, onClose, userId, userProfile }) {
  const [file, setFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null);
  const [note, setNote] = useState('');
  const [phase, setPhase] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const fileRef = useRef();

  const handleFile = (f) => {
    if (!f?.type.startsWith('video/')) return;
    setFile(f); setVideoUrl(URL.createObjectURL(f));
  };

  const handleSubmit = async () => {
    if (!file) return;
    setPhase('uploading');
    try {
      const videoDownloadUrl = await uploadProofVideo(file, userId, setProgress);
      setPhase('analyzing');
      const ai = await analyzeSkillWithGemini(note || challenge.task, userProfile?.skillCategory);
      const trustScore = calculateTrustScore({ hasVideo: true, clarityScore: ai.clarityScore, confidenceLevel: ai.confidenceLevel, proofCount: (userProfile?.proofCount || 0) + 1, communityRating: 3 });
      await saveProof(userId, {
        title: `Challenge: ${challenge.task.slice(0, 50)}`,
        description: note,
        transcript: note,
        videoUrl: videoDownloadUrl,
        skillCategory: userProfile?.skillCategory,
        skillTags: ai.skillTags,
        clarityScore: ai.clarityScore,
        confidenceLevel: ai.confidenceLevel,
        aiSummary: ai.summary,
        trustScore,
        challengeId: challenge.id,
        isChallenge: true,
      });
      setDone(true); setPhase('idle');
    } catch { setPhase('idle'); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <div style={{ width: 40, height: 4, background: 'var(--surface-highest)', borderRadius: 2, margin: '0 auto 16px' }} />
        {done ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>🚀</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', marginBottom: 8 }}>
              Response <span className="gradient-text">Submitted!</span>
            </h3>
            <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.85rem', marginBottom: 20 }}>The recruiter can now review your proof video and trust score.</p>
            <button className="btn-primary" style={{ width: '100%' }} onClick={onClose}>Done ✓</button>
          </div>
        ) : (
          <>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>⚡ Respond to Challenge</div>
            <p style={{ fontSize: '0.8rem', color: 'var(--on-surface-variant)', marginBottom: 16, lineHeight: 1.5 }}>{challenge.task}</p>

            {!videoUrl ? (
              <div className="dropzone" onClick={() => fileRef.current.click()} style={{ padding: '24px 16px', marginBottom: 14 }}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>🎥</div>
                <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>Upload your response video</p>
                <p style={{ color: 'var(--outline)', fontSize: '0.78rem', marginTop: 4 }}>MP4, MOV · Max 100MB</p>
                <input ref={fileRef} type="file" accept="video/*" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
              </div>
            ) : (
              <div style={{ marginBottom: 14 }}>
                <video src={videoUrl} controls style={{ width: '100%', borderRadius: 'var(--radius-md)', maxHeight: 200 }} />
              </div>
            )}

            <textarea className="input-field" placeholder="Explain what you did (boosts your AI analysis score)..." rows={3}
              value={note} onChange={e => setNote(e.target.value)} style={{ resize: 'none', marginBottom: 14 }} />

            {phase === 'uploading' && (
              <div className="progress-track" style={{ marginBottom: 10 }}>
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn-glass" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
              <button className="btn-primary" style={{ flex: 2 }} disabled={!file || phase !== 'idle'} onClick={handleSubmit}>
                {phase === 'uploading' ? `Uploading ${progress}%` : phase === 'analyzing' ? '🤖 Analyzing...' : '🚀 Submit Response'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
