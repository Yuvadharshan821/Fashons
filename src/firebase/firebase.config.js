import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

// Firebase Project Configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCaBia1hWPAEPrnSgGrmzRure7eZ7o8BVA",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "e-commerce-c5dad.firebaseapp.com",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://e-commerce-c5dad-default-rtdb.firebaseio.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "e-commerce-c5dad",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "e-commerce-c5dad.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "340184837362",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:340184837362:web:5c7b0df0fa06f28d07746b",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-LRX08J53RJ"
};

// Initialize Firebase App safely (prevent re-initialization in HMR)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Core Firebase Services
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);

// Safe Async Analytics Initialization (prevents crashes on localhost / adblockers)
export let analytics = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      try {
        analytics = getAnalytics(app);
      } catch (err) {
        console.warn("Firebase Analytics could not be initialized:", err);
      }
    } else {
      console.log("Firebase Analytics is not supported in this browser environment.");
    }
  }).catch((err) => {
    console.warn("Analytics support check failed:", err);
  });
}

export default app;
