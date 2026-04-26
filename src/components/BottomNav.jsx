import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const NAV_ITEMS_USER = [
  { path: '/home', icon: HomeIcon, label: 'Home' },
  { path: '/browse', icon: BrowseIcon, label: 'Browse' },
  { path: '/upload', icon: UploadIcon, label: 'Upload', primary: true },
  { path: '/passport', icon: PassportIcon, label: 'Passport' },
  { path: '/challenge', icon: ChallengeIcon, label: 'Challenge' },
];

const NAV_ITEMS_RECRUITER = [
  { path: '/home', icon: HomeIcon, label: 'Home' },
  { path: '/browse', icon: BrowseIcon, label: 'Hire' },
  { path: '/challenge', icon: ChallengeIcon, label: 'Challenge' },
];

export default function BottomNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { userProfile } = useAuth();

  const items = userProfile?.role === 'recruiter' ? NAV_ITEMS_RECRUITER : NAV_ITEMS_USER;

  return (
    <nav className="bottom-nav">
      {items.map(({ path, icon: Icon, label, primary }) => {
        const active = pathname === path;
        return primary ? (
          <button key={path} onClick={() => navigate(path)}
            style={{
              background: 'linear-gradient(135deg, #6c3bf5, #00d2fd)',
              border: 'none', borderRadius: '50%',
              width: 52, height: 52, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 24px rgba(108,59,245,0.6)',
              flexShrink: 0,
              transform: active ? 'scale(1.1)' : 'scale(1)',
              transition: 'var(--transition)',
            }}>
            <Icon style={{ width: 22, height: 22, color: '#fff' }} />
          </button>
        ) : (
          <button key={path} className={`nav-item ${active ? 'active' : ''}`} onClick={() => navigate(path)}>
            <Icon style={{ width: 22, height: 22 }} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function HomeIcon({ style }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  );
}
function BrowseIcon({ style }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <circle cx="11" cy="11" r="8"/>
      <path d="m21 21-4.35-4.35"/>
    </svg>
  );
}
function UploadIcon({ style }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <polyline points="16 16 12 12 8 16"/>
      <line x1="12" y1="12" x2="12" y2="21"/>
      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
    </svg>
  );
}
function PassportIcon({ style }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  );
}
function ChallengeIcon({ style }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  );
}
