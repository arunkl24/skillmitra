import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Landing from './pages/Landing';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import SkillPassport from './pages/SkillPassport';
import UploadProof from './pages/UploadProof';
import RecruiterBrowse from './pages/RecruiterBrowse';
import LiveChallenge from './pages/LiveChallenge';
import BottomNav from './components/BottomNav';
import './index.css';

function AppRoutes() {
  const { user, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: '2.5rem', animation: 'float 2s ease-in-out infinite' }}>⛓️</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700 }}>
          <span className="gradient-text">SkillChain</span>
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary-container)', animation: `pulse-glow 1.2s ease-in-out ${i * 0.2}s infinite` }} />
          ))}
        </div>
      </div>
    );
  }

  // Not logged in
  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  // Logged in but no profile (first-time setup)
  const needsOnboarding = !userProfile?.skillCategory;
  if (needsOnboarding) {
    return <Onboarding onComplete={() => window.location.replace('/home')} />;
  }

  // Fully set up
  return (
    <>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Home />} />
        <Route path="/passport" element={<SkillPassport />} />
        <Route path="/upload" element={<UploadProof />} />
        <Route path="/browse" element={<RecruiterBrowse />} />
        <Route path="/challenge" element={<LiveChallenge />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
      <BottomNav />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
