import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  Auth,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  Firestore,
} from 'firebase/firestore';
import provisionedConfig from '../../firebase-applet-config.json';

// ============================================================================
// FIREBASE PROJECT CREDENTIALS CONFIGURATION
// ============================================================================
// To connect your OWN Firebase project later, paste your project's Web App
// config values from Firebase Console -> Project Settings -> Your Apps here.
// Leave these blank ("") to use the provisioned project in firebase-applet-config.json,
// or if all keys are blank, the app automatically falls back to per-email localStorage.
export const CUSTOM_FIREBASE_CONFIG = {
  apiKey: '', // <-- Paste your Firebase apiKey here (e.g. "AIzaSy...")
  authDomain: '', // <-- Paste your Firebase authDomain here (e.g. "your-app.firebaseapp.com")
  projectId: '', // <-- Paste your Firebase projectId here (e.g. "your-app-id")
  storageBucket: '', // <-- Paste your Firebase storageBucket here
  messagingSenderId: '', // <-- Paste your Firebase messagingSenderId here
  appId: '', // <-- Paste your Firebase appId here
  firestoreDatabaseId: '', // <-- Optional: leave "" for "(default)" Firestore database
};

const resolvedConfig = CUSTOM_FIREBASE_CONFIG.apiKey.trim()
  ? CUSTOM_FIREBASE_CONFIG
  : provisionedConfig;

export const isFirebaseConfigured = Boolean(
  resolvedConfig?.apiKey &&
    resolvedConfig?.projectId &&
    resolvedConfig?.appId &&
    resolvedConfig.projectId !== 'remixed-project-id'
);

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;
let googleProvider: GoogleAuthProvider | null = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(resolvedConfig);
  db = resolvedConfig.firestoreDatabaseId
    ? getFirestore(app, resolvedConfig.firestoreDatabaseId)
    : getFirestore(app);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
}

export { app, db, auth, googleProvider };

// ============================================================================
// FIRESTORE CONNECTION VALIDATION (Startup Check)
// ============================================================================
async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration: the client is offline.');
    }
  }
}

if (typeof window !== 'undefined' && isFirebaseConfigured) {
  void testConnection();
}

// ============================================================================
// STRUCTURED FIRESTORE ERROR HANDLER
// ============================================================================
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
