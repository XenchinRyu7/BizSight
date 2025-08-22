
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { onAuthStateChanged, User, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, signInWithPopup, getAdditionalUserInfo, updateProfile } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, firebaseConfigSet, googleProvider } from '@/lib/firebase';
import { AppShell } from '@/components/layout/app-shell';
import { usePathname, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

// Extended user type to include custom fields
export interface AuthUser extends User {
  status?: 'pending' | 'active' | 'suspended';
  role?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<any>;
  loginWithGoogle: () => Promise<any>;
  register: (email: string, pass: string, name: string) => Promise<any>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PUBLIC_ROUTES = ['/login', '/register'];

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!firebaseConfigSet || !auth) {
        console.warn("Firebase config not set. Skipping auth state changes.");
        setLoading(false);
        return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        if (!db) {
            setUser(firebaseUser); // Firestore is not available, just set basic user
            setLoading(false);
            return;
        }
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
           if (userData.status === 'pending') {
            await signOut(auth);
            setUser(null);
            toast({ title: "Account Pending", description: "Your account is awaiting admin approval.", variant: "destructive" });
            router.push('/login');
          } else if (userData.status === 'suspended') {
            await signOut(auth);
            setUser(null);
            toast({ title: "Account Suspended", description: "Your account has been suspended.", variant: "destructive" });
            router.push('/login');
          } else {
            setUser({ ...firebaseUser, ...userData });
          }
        } else {
            // User exists in Auth, but not in Firestore. Create the document.
            await setDoc(userDocRef, {
                uid: firebaseUser.uid,
                displayName: firebaseUser.displayName,
                email: firebaseUser.email,
                photoURL: firebaseUser.photoURL,
                status: "pending",
                role: "none",
                createdAt: serverTimestamp(),
            });
            // Log them out immediately as they need approval
            await signOut(auth);
            setUser(null);
            toast({ title: "Registration Incomplete", description: "Your user record was incomplete. It has been created and is now pending approval.", variant: "destructive" });
            router.push('/login');
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router, toast]);
  
  // Client-side route protection
  useEffect(() => {
    if (loading) return;

    const isPublic = PUBLIC_ROUTES.includes(pathname);
    
    // If firebase is not configured, don't redirect, allow access to all pages
    if (!firebaseConfigSet) return;
    
    if (!user && !isPublic) {
        router.push('/login');
    } else if (user && isPublic) {
        router.push('/');
    }

  }, [user, loading, pathname, router]);


  const login = (email: string, pass: string) => {
    if (!auth) return Promise.reject(new Error("Firebase not configured"));
    return signInWithEmailAndPassword(auth, email, pass);
  };
  
  const loginWithGoogle = async () => {
    if (!auth || !googleProvider || !db) return Promise.reject(new Error("Firebase not configured"));
    const result = await signInWithPopup(auth, googleProvider);
    const additionalUserInfo = getAdditionalUserInfo(result);
    const firebaseUser = result.user;
    
    if (additionalUserInfo?.isNewUser) {
        // If it's a new user, create a document in Firestore
        await setDoc(doc(db, "users", firebaseUser.uid), {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName,
            email: firebaseUser.email,
            photoURL: firebaseUser.photoURL,
            status: "pending", // Default status
            role: "none",       // Default role
            createdAt: serverTimestamp(),
        });
        // Immediately log out the user as they are pending approval
        await signOut(auth);
        // We need to throw an error to signal that the login process should halt and show a message
        throw new Error("pending");
    }
    // If user exists, onAuthStateChanged will handle the rest
    return result;
  };

  const logout = () => {
    if (!auth) return Promise.resolve();
    return signOut(auth);
  };

  const register = async (email: string, pass: string, name: string) => {
    if (!auth || !db) return Promise.reject(new Error("Firebase not configured"));
    
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const firebaseUser = userCredential.user;

    // Also update the profile in Auth to have the display name
    await updateProfile(firebaseUser, { displayName: name });

    // Create a user document in Firestore
    await setDoc(doc(db, "users", firebaseUser.uid), {
      uid: firebaseUser.uid,
      displayName: name,
      email: firebaseUser.email,
      photoURL: firebaseUser.photoURL, // will be null
      status: "pending",
      role: "none",
      createdAt: serverTimestamp(),
    });
    
    // Log the user out immediately after registration
    await signOut(auth);
  };

  const value = {
    user,
    loading,
    login,
    loginWithGoogle,
    register,
    logout,
  };
  
  const isPublic = PUBLIC_ROUTES.includes(pathname);

  // If firebase is not set up, show a warning on non-public pages.
  if (!firebaseConfigSet && !isPublic) {
    return (
        <AuthContext.Provider value={value}>
            <AppShell>
                <div className="flex h-screen items-center justify-center">
                    <div className="p-8 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-md">
                        <h2 className="text-xl font-bold mb-2">Firebase Not Configured</h2>
                        <p>Please add your Firebase configuration to the .env file to enable authentication and other features.</p>
                    </div>
                </div>
            </AppShell>
        </AuthContext.Provider>
    )
  }

  // Don't render AppShell for public routes (login/register)
  if(isPublic || loading) {
    return (
        <AuthContext.Provider value={value}>
            {loading ? <div className="flex h-screen items-center justify-center">Loading...</div> : children}
        </AuthContext.Provider>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      <AppShell>
        {children}
      </AppShell>
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
