
import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, type Firestore, collection, getDocs, doc, updateDoc } from "firebase/firestore";
import { AuthUser } from "@/contexts/auth-context";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const allConfigSet = Object.values(firebaseConfig).every(Boolean);

let app: FirebaseApp;
let auth: Auth | null = null;
let db: Firestore | null = null;
let googleProvider: GoogleAuthProvider | null = null;

if (allConfigSet) {
    app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    googleProvider = new GoogleAuthProvider();
}


export async function getAllUsers(): Promise<AuthUser[]> {
    if (!db) {
        throw new Error("Firestore is not initialized.");
    }
    const usersCol = collection(db, 'users');
    const userSnapshot = await getDocs(usersCol);
    const userList = userSnapshot.docs.map(doc => doc.data() as AuthUser);
    return userList;
}

export async function updateUser(uid: string, data: { role?: string; status?: string }) {
    if (!db) {
        throw new Error("Firestore is not initialized.");
    }
    const userDoc = doc(db, 'users', uid);
    return await updateDoc(userDoc, data);
}


export { app, auth, db, googleProvider, allConfigSet as firebaseConfigSet };
