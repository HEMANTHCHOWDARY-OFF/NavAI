import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

const env =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env
    : typeof process !== 'undefined' && process.env
    ? process.env
    : {};

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyANFpZSiJyD1UQdqV4xscGNLTI2GGhxkuo',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'navai-5c479.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'navai-5c479',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'navai-5c479.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '423635180218',
  appId: env.VITE_FIREBASE_APP_ID || '1:423635180218:web:ccf82c7f2904b4c386c083',
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || 'G-4P9BGV4V55',
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);

let analyticsInstance = null;
export const analyticsReady =
  typeof window !== 'undefined'
    ? isSupported()
        .then((supported) => {
          if (supported) {
            analyticsInstance = getAnalytics(app);
          }
          return analyticsInstance;
        })
        .catch(() => null)
    : Promise.resolve(null);

export function getFirebaseAnalytics() {
  return analyticsInstance;
}

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);
