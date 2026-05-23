import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { auth, db, loginWithGoogle, logout, handleFirestoreError, OperationType } from '../lib/firebase';

interface AuthContextType {
  user: User | null;
  profile: any | null;
  loading: boolean;
  isAuthenticating: boolean;
  isAdmin: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  linkWallet: (address: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (authenticatedUser) => {
      setUser(authenticatedUser);
      
      // Clear existing profile listener if any
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (authenticatedUser) {
        const userDoc = doc(db, 'users', authenticatedUser.uid);
        
        // Listen to profile changes in real-time
        unsubProfile = onSnapshot(userDoc, (snap) => {
          if (!snap.exists()) {
            const newProfile = {
              uid: authenticatedUser.uid,
              email: authenticatedUser.email,
              displayName: authenticatedUser.displayName,
              photoURL: authenticatedUser.photoURL,
              role: 'user',
              favorites: [],
              reputation: 0,
              createdAt: serverTimestamp()
            };
            setDoc(userDoc, newProfile).catch(err => {
              handleFirestoreError(err, OperationType.WRITE, `users/${authenticatedUser.uid}`);
            });
            setProfile(newProfile);
          } else {
            setProfile(snap.data());
          }
        }, (error) => {
          handleFirestoreError(error, OperationType.GET, `users/${authenticatedUser.uid}`);
        });
      } else {
        setProfile(null);
        setLoading(false);
      }
      
      setLoading(false);
    });

    return () => {
      unsubscribe();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const isAdmin = profile?.role === 'admin' || user?.email === 'jbaar007860@gmail.com';

  const signIn = async () => {
    setIsAuthenticating(true);
    try {
      await loginWithGoogle();
    } catch (error: any) {
      if (error?.code === 'auth/network-request-failed') {
        console.error("Neural Matrix Error: Connection to authentication servers failed. This is often caused by network proxy/VPN settings or browser extensions.");
      }
      console.error('Sign in error:', error);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const signOut = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const linkWallet = async (address: string) => {
    if (!user) return;
    try {
      const userDoc = doc(db, 'users', user.uid);
      await setDoc(userDoc, { walletAddress: address }, { merge: true });
      setProfile((prev: any) => prev ? { ...prev, walletAddress: address } : null);
    } catch (error) {
      console.error('Link wallet error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAuthenticating, isAdmin, signIn, signOut, linkWallet }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
