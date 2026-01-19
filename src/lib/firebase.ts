import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import { getFirestore, initializeFirestore, Firestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, Auth } from "firebase/auth";

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let app: FirebaseApp;
let db: Firestore = null as unknown as Firestore;
let auth: Auth = null as unknown as Auth;
let googleProvider: GoogleAuthProvider = null as unknown as GoogleAuthProvider;

if (typeof window !== "undefined") {
    // Client-side initialization
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

    // Force long-polling to avoid WebSocket hangs
    try {
        db = initializeFirestore(app, {
            experimentalForceLongPolling: true,
        });
    } catch (e) {
        // If already initialized, use existing
        db = getFirestore(app);
    }

    // Auth is only needed on client for this app
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
}

export { db, auth, googleProvider };
