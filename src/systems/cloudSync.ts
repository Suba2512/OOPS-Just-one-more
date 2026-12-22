// Optional Firebase Auth + Firestore cloud-sync module.
// Strictly reads VITE_FIREBASE_* from environment variables — zero hardcoded keys.
// The game remains 100% playable locally without signing in.

import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';
import { doc, getDoc, getFirestore, setDoc, type Firestore } from 'firebase/firestore';

export interface CloudSavePayload {
  xp: number;
  level: number;
  coins: number;
  character: 'male' | 'female';
  selectedOutfit: string;
  unlockedOutfits: string[];
  unlockedDecor: string[];
  enabledDecor: string[];
  unlockedAchievements: string[];
  bestScores: Record<string, number>;
  carAllTimeBest: number;
  runsCompleted: number;
  updatedAt: number;
}

export function isFirebaseConfigured(): boolean {
  return Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY &&
      import.meta.env.VITE_FIREBASE_AUTH_DOMAIN &&
      import.meta.env.VITE_FIREBASE_PROJECT_ID &&
      import.meta.env.VITE_FIREBASE_APP_ID
  );
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

function getServices(): { auth: Auth; db: Firestore } | null {
  if (!isFirebaseConfigured()) return null;
  if (!cachedApp) {
    cachedApp =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp({
            apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
            authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
            projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
            appId: import.meta.env.VITE_FIREBASE_APP_ID,
          });
  }
  if (!cachedAuth) cachedAuth = getAuth(cachedApp);
  if (!cachedDb) cachedDb = getFirestore(cachedApp);
  return { auth: cachedAuth, db: cachedDb };
}

export function subscribeAuthUser(cb: (user: User | null) => void): () => void {
  const svc = getServices();
  if (!svc) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(svc.auth, cb);
}

export async function signInGoogle(): Promise<{ ok: boolean; message: string }> {
  const svc = getServices();
  if (!svc) return { ok: false, message: 'Cloud sync is not configured.' };
  try {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(svc.auth, provider);
    return { ok: true, message: 'Signed in with Google.' };
  } catch {
    return { ok: false, message: 'Could not complete Google sign-in right now.' };
  }
}

export async function signInEmail(
  email: string,
  password: string,
  mode: 'signin' | 'signup'
): Promise<{ ok: boolean; message: string }> {
  const svc = getServices();
  if (!svc) return { ok: false, message: 'Cloud sync is not configured.' };
  const cleanEmail = email.trim();
  if (!cleanEmail || password.length < 6) {
    return { ok: false, message: 'Enter a valid email and 6+ character password.' };
  }
  try {
    if (mode === 'signup') {
      await createUserWithEmailAndPassword(svc.auth, cleanEmail, password);
      return { ok: true, message: 'Account created. Progress ready to sync.' };
    }
    await signInWithEmailAndPassword(svc.auth, cleanEmail, password);
    return { ok: true, message: 'Signed in. Progress ready to sync.' };
  } catch {
    return {
      ok: false,
      message:
        mode === 'signup'
          ? 'Could not create account. Try a different email or check settings.'
          : 'Could not sign in. Double-check your email and password.',
    };
  }
}

export async function signOutCloud(): Promise<void> {
  const svc = getServices();
  if (!svc) return;
  try {
    await signOut(svc.auth);
  } catch {
    // Keep silent for end users
  }
}

export async function saveProgressToCloud(
  payload: CloudSavePayload
): Promise<{ ok: boolean; message: string }> {
  const svc = getServices();
  if (!svc || !svc.auth.currentUser) {
    return { ok: false, message: 'Sign in first to save to cloud.' };
  }
  try {
    const ref = doc(svc.db, 'users', svc.auth.currentUser.uid);
    await setDoc(ref, payload, { merge: true });
    return { ok: true, message: 'Progress saved to cloud.' };
  } catch {
    return { ok: false, message: 'Could not save to cloud right now. Local save is safe.' };
  }
}

export async function loadProgressFromCloud(): Promise<{
  ok: boolean;
  data: Partial<CloudSavePayload> | null;
  message: string;
}> {
  const svc = getServices();
  if (!svc || !svc.auth.currentUser) {
    return { ok: false, data: null, message: 'Sign in first to load from cloud.' };
  }
  try {
    const ref = doc(svc.db, 'users', svc.auth.currentUser.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      return { ok: true, data: null, message: 'No cloud save found yet. Saving local progress first.' };
    }
    return { ok: true, data: snap.data() as Partial<CloudSavePayload>, message: 'Cloud progress loaded.' };
  } catch {
    return { ok: false, data: null, message: 'Could not reach cloud save right now. Local save is safe.' };
  }
}
