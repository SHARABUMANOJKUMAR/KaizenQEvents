import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: "AIzaSyDJGP2zQUG8Ps09Z-GiSv4VbySbh2vvTbo",
  authDomain: "auth.kaizenqevents.click",
  projectId: "kaizen-q-events",
  storageBucket: "kaizen-q-events.firebasestorage.app",
  messagingSenderId: "629050383580",
  appId: "1:629050383580:web:11a72574300891314ae819",
  measurementId: "G-R6LJR5S5X0"
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export let analytics: Analytics | null = null;

if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Analytics unsupported in current browser environment
    });
}

export const googleProvider = new GoogleAuthProvider();

// Force Google Account Selector prompt in browser popup
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export { signInWithPopup, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword };
