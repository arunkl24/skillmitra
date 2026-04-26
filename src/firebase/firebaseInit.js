// ─── Firebase service singleton (lazy initialized) ────────────────────────────
import { FIREBASE_CONFIG, HAS_FIREBASE } from '../firebase/config';

let _app = null, _auth = null, _db = null, _storage = null, _googleProvider = null;
let _initPromise = null;

async function initFirebase() {
  if (_app) return { auth: _auth, db: _db, storage: _storage, googleProvider: _googleProvider };
  const { initializeApp } = await import('firebase/app');
  const { getAuth, GoogleAuthProvider } = await import('firebase/auth');
  const { getFirestore } = await import('firebase/firestore');
  const { getStorage } = await import('firebase/storage');

  _app = initializeApp(FIREBASE_CONFIG);
  _auth = getAuth(_app);
  _db = getFirestore(_app);
  _storage = getStorage(_app);
  _googleProvider = new GoogleAuthProvider();
  _googleProvider.setCustomParameters({ prompt: 'select_account' });

  return { auth: _auth, db: _db, storage: _storage, googleProvider: _googleProvider };
}

export function getFirebaseServices() {
  if (!HAS_FIREBASE) return null;
  if (!_initPromise) _initPromise = initFirebase();
  return _initPromise;
}

export { HAS_FIREBASE };
