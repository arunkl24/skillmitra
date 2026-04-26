// ─── Demo-aware Firebase service layer ───────────────────────────────────────
// In demo mode all writes are no-ops and reads return mock data.
// In production mode (with real Firebase credentials) everything hits Firestore/Storage.

import { IS_DEMO, DEMO_PROOFS, DEMO_ALL_USERS } from '../demo/demoData';

// ── Upload a proof video ──────────────────────────────────────────────────────
export async function uploadProofVideo(file, userId, onProgress) {
  if (IS_DEMO) {
    return new Promise((resolve) => {
      let p = 0;
      const iv = setInterval(() => {
        p = Math.min(p + 20, 100);
        onProgress && onProgress(p);
        if (p === 100) { clearInterval(iv); resolve(URL.createObjectURL(file)); }
      }, 300);
    });
  }
  const { getFirebaseServices } = await import('../firebase/firebaseInit');
  const fb = await getFirebaseServices();
  const { ref, uploadBytesResumable, getDownloadURL } = await import('firebase/storage');

  const storageRef = ref(fb.storage, `proofs/${userId}/${Date.now()}_${file.name}`);
  const task = uploadBytesResumable(storageRef, file);
  return new Promise((resolve, reject) => {
    task.on('state_changed',
      snap => onProgress && onProgress(Math.round(snap.bytesTransferred / snap.totalBytes * 100)),
      reject,
      async () => resolve(await getDownloadURL(task.snapshot.ref))
    );
  });
}

// ── Save proof to Firestore ───────────────────────────────────────────────────
export async function saveProof(userId, proofData) {
  if (IS_DEMO) {
    DEMO_PROOFS.unshift({
      id: `proof-demo-${Date.now()}`,
      userId,
      ...proofData,
      votes: 0,
      views: 0,
      createdAt: { seconds: Date.now() / 1000 },
    });
    return 'demo-proof-id';
  }
  const { getFirebaseServices } = await import('../firebase/firebaseInit');
  const fb = await getFirebaseServices();
  const { collection, addDoc, updateDoc, doc, increment, serverTimestamp } = await import('firebase/firestore');

  const ref = await addDoc(collection(fb.db, 'proofs'), {
    userId, ...proofData, votes: 0, views: 0, createdAt: serverTimestamp(),
  });
  await updateDoc(doc(fb.db, 'users', userId), {
    proofCount: increment(1),
    trustScore: proofData.trustScore,
  });
  return ref.id;
}

// ── Get proofs for a specific user ────────────────────────────────────────────
export async function getUserProofs(userId) {
  if (IS_DEMO) {
    return DEMO_PROOFS.filter(p => p.userId === userId);
  }
  const { getFirebaseServices } = await import('../firebase/firebaseInit');
  const fb = await getFirebaseServices();
  const { collection, getDocs, query, where, orderBy } = await import('firebase/firestore');

  const q = query(collection(fb.db, 'proofs'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ── Get all users for recruiter browse ────────────────────────────────────────
export async function getAllUsers(skillFilter = null) {
  if (IS_DEMO) {
    return skillFilter ? DEMO_ALL_USERS.filter(u => u.skillCategory === skillFilter) : DEMO_ALL_USERS;
  }
  const { getFirebaseServices } = await import('../firebase/firebaseInit');
  const fb = await getFirebaseServices();
  const { collection, getDocs, query, where } = await import('firebase/firestore');

  const q = skillFilter ? query(collection(fb.db, 'users'), where('skillCategory', '==', skillFilter)) : collection(fb.db, 'users');
  const usersSnap = await getDocs(q);
  const users = usersSnap.docs.map(d => ({ id: d.id, ...d.data() })).filter(u => u.skillCategory);

  const proofsSnap = await getDocs(collection(fb.db, 'proofs'));
  const allProofs = proofsSnap.docs.map(d => ({ id: d.id, ...d.data() }));

  return users.map(u => {
    const userProofs = allProofs.filter(p => p.userId === u.id).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    return { ...u, latestProof: userProofs[0] || null, proofTotal: userProofs.length };
  });
}

// ── Get Top Users (for Home) ──────────────────────────────────────────────────
export async function getTopUsers(limitCount = 5) {
  if (IS_DEMO) {
    return [...DEMO_ALL_USERS].sort((a, b) => (b.trustScore || 0) - (a.trustScore || 0)).slice(0, limitCount);
  }
  const { getFirebaseServices } = await import('../firebase/firebaseInit');
  const fb = await getFirebaseServices();
  const { collection, getDocs } = await import('firebase/firestore');
  const usersSnap = await getDocs(collection(fb.db, 'users'));
  return usersSnap.docs.map(d => ({ id: d.id, ...d.data() }))
    .filter(u => u.skillCategory && u.trustScore > 0)
    .sort((a, b) => (b.trustScore || 0) - (a.trustScore || 0))
    .slice(0, limitCount);
}

// ── Get Recent Proofs (for Home) ──────────────────────────────────────────────
export async function getRecentProofs(limitCount = 6) {
  if (IS_DEMO) {
    return [...DEMO_PROOFS].sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).slice(0, limitCount);
  }
  const { getFirebaseServices } = await import('../firebase/firebaseInit');
  const fb = await getFirebaseServices();
  const { collection, getDocs, query, orderBy, limit } = await import('firebase/firestore');
  const q = query(collection(fb.db, 'proofs'), orderBy('createdAt', 'desc'), limit(limitCount));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ── Vote on a proof ───────────────────────────────────────────────────────────
export async function voteProof(proofId) {
  if (IS_DEMO) {
    const proof = DEMO_PROOFS.find(p => p.id === proofId);
    if (proof) proof.votes = (proof.votes || 0) + 1;
    return;
  }
  const { getFirebaseServices } = await import('../firebase/firebaseInit');
  const fb = await getFirebaseServices();
  const { doc, updateDoc, increment } = await import('firebase/firestore');
  await updateDoc(doc(fb.db, 'proofs', proofId), { votes: increment(1) });
}

// ── Update user profile ───────────────────────────────────────────────────────
export async function updateUserProfile(userId, data) {
  if (IS_DEMO) return data;
  const { getFirebaseServices } = await import('../firebase/firebaseInit');
  const fb = await getFirebaseServices();
  const { doc, updateDoc, serverTimestamp } = await import('firebase/firestore');
  await updateDoc(doc(fb.db, 'users', userId), { ...data, updatedAt: serverTimestamp() });
}

// ── Save profile after onboarding ─────────────────────────────────────────────
export async function saveUserProfile(userId, data) {
  if (IS_DEMO) return data;
  const { getFirebaseServices } = await import('../firebase/firebaseInit');
  const fb = await getFirebaseServices();
  const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  await setDoc(doc(fb.db, 'users', userId), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

// ── Get challenges ─────────────────────────────────────────────────────────────
export async function getChallenges() {
  if (IS_DEMO) {
    const { DEMO_CHALLENGES } = await import('../demo/demoData');
    return DEMO_CHALLENGES;
  }
  const { getFirebaseServices } = await import('../firebase/firebaseInit');
  const fb = await getFirebaseServices();
  const { collection, getDocs, query, orderBy } = await import('firebase/firestore');
  const snap = await getDocs(query(collection(fb.db, 'challenges'), orderBy('createdAt', 'desc')));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ── Post a challenge ───────────────────────────────────────────────────────────
export async function postChallenge(challengeData) {
  if (IS_DEMO) {
    const { DEMO_CHALLENGES } = await import('../demo/demoData');
    const newChallenge = { id: `challenge-${Date.now()}`, ...challengeData, responses: 0, status: 'open', createdAt: { seconds: Date.now() / 1000 } };
    DEMO_CHALLENGES.unshift(newChallenge);
    return newChallenge.id;
  }
  const { getFirebaseServices } = await import('../firebase/firebaseInit');
  const fb = await getFirebaseServices();
  const { collection, addDoc, serverTimestamp } = await import('firebase/firestore');
  const ref = await addDoc(collection(fb.db, 'challenges'), { ...challengeData, responses: 0, status: 'open', createdAt: serverTimestamp() });
  return ref.id;
}

// ── Send hire request ──────────────────────────────────────────────────────────
export async function sendHireRequest(fromUid, toUser, message) {
  if (IS_DEMO) return 'demo-hire-req';
  const { getFirebaseServices } = await import('../firebase/firebaseInit');
  const fb = await getFirebaseServices();
  const { collection, addDoc, serverTimestamp } = await import('firebase/firestore');
  const ref = await addDoc(collection(fb.db, 'hireRequests'), {
    fromUid, toUid: toUser.id, toName: toUser.displayName, toSkill: toUser.skillCategory,
    message, status: 'pending', createdAt: serverTimestamp(),
  });
  return ref.id;
}
