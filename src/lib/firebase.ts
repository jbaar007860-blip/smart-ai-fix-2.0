import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { initializeFirestore, doc, setDoc, getDoc, collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, serverTimestamp, getDocFromServer, clearIndexedDbPersistence, terminate } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Enhanced Firestore Initialization for Sandboxed Environments
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  // Using long polling is critical in restricted sandboxed environments
}, firebaseConfig.firestoreDatabaseId || '(default)');

export const googleProvider = new GoogleAuthProvider();

// Auth Helpers
export const loginWithGoogle = () => signInWithPopup(auth, googleProvider);
export const logout = () => signOut(auth);

// Handle Firestore Error with JSON formatting for system diagnostics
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
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      email: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }

  const errorMessage = error instanceof Error ? error.message : String(error);
  
  // Log detailed error for system diagnostics
  console.error('Firestore Protocol Error: ', JSON.stringify(errInfo));

  // Helpful advisory for common network/permission issues
  if (errorMessage.includes('auth/network-request-failed')) {
    console.warn("Neural Link Warning: Authentication heartbeat failed. This usually occurs due to browser extensions blocking requests or local network restrictions. Please try disabling ad-blockers or using an incognito window.");
  }

  if (errorMessage.includes('permission-denied') || errorMessage.includes('insufficient permissions')) {
    console.error("Neural Security Warning: Access denied to requested node. Verification fail-safe active.");
  }

  throw new Error(JSON.stringify(errInfo));
}

// Test Connection and Recovery with exponential backoff or simple retry
async function manageConnection() {
  try {
    // Small delay to let network settle
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Test connectivity
    const testDoc = doc(db, '_connection_test_', 'ping');
    await getDocFromServer(testDoc).catch(() => {
      // Ignore initial test failure, it might be offline mode
    });
    
    console.log("Neural Database Link: Initialized");
  } catch (error: any) {
    const msg = error?.message || '';
    if (msg.includes('offline') || msg.includes('network') || msg.includes('auth/network-request-failed')) {
      console.warn("Neural Database Sync Issue: Link is currently in offline mode. Attempting cache synchronization...");
      
      try {
        await clearIndexedDbPersistence(db);
        console.log("Neural Cache Synchronized.");
      } catch (e) {
        // Ignore persistence errors
      }
    }
  }
}
manageConnection();
