import { createContext, useContext, useState } from 'react';
import { HAS_FIREBASE } from '../firebase/firebaseInit';
import {
  IS_DEMO, DEMO_USER, DEMO_PROFILE
} from '../demo/demoData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading] = useState(false);

  const loginWithGoogle = async () => {
    if (IS_DEMO) {
      // Instant demo login — no Firebase needed
      setUser(DEMO_USER);
      setUserProfile(DEMO_PROFILE);
      return DEMO_USER;
    }

    // Real Firebase login (only when credentials configured)
    const { getFirebaseServices } = await import('../firebase/firebaseInit');
    const fb = await getFirebaseServices();
    const { signInWithPopup } = await import('firebase/auth');
    const { doc, getDoc, setDoc, serverTimestamp } = await import('firebase/firestore');

    const result = await signInWithPopup(fb.auth, fb.googleProvider);
    const u = result.user;
    setUser(u);

    const ref = doc(fb.db, 'users', u.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      setUserProfile(snap.data());
    } else {
      const profile = {
        uid: u.uid, displayName: u.displayName, email: u.email,
        photoURL: u.photoURL, skillCategory: '', location: '',
        bio: '', role: 'user', trustScore: 0, proofCount: 0,
        createdAt: serverTimestamp(),
      };
      await setDoc(ref, profile);
      setUserProfile(profile);
    }
    return u;
  };

  const logout = async () => {
    setUser(null);
    setUserProfile(null);
    if (!IS_DEMO) {
      const { getFirebaseServices } = await import('../firebase/firebaseInit');
      const fb = await getFirebaseServices();
      const { signOut } = await import('firebase/auth');
      await signOut(fb.auth);
    }
  };

  const refreshProfile = async (updated) => {
    if (updated) { setUserProfile(updated); return; }
    if (IS_DEMO || !user) return;
    const { getFirebaseServices } = await import('../firebase/firebaseInit');
    const fb = await getFirebaseServices();
    const { doc, getDoc } = await import('firebase/firestore');
    const snap = await getDoc(doc(fb.db, 'users', user.uid));
    if (snap.exists()) setUserProfile(snap.data());
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, loginWithGoogle, logout, refreshProfile, setUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
