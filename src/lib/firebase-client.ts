"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, inMemoryPersistence, setPersistence, type Auth } from "firebase/auth";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let authPromise: Promise<Auth> | undefined;

export function getFirebaseAuth() {
  if (!authPromise) {
    const missing = Object.entries(config).find(([, value]) => !value)?.[0];
    if (missing) throw new Error(`Missing Firebase environment variable: ${missing}`);
    const app = getApps().length ? getApp() : initializeApp(config);
    const auth = getAuth(app);
    const emulator = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL;
    if (emulator) {
      if (process.env.NODE_ENV === "production" || !config.projectId?.startsWith("demo-") || !/^http:\/\/(localhost|127\.0\.0\.1):\d{2,5}$/.test(emulator)) {
        throw new Error("Firebase emulators are allowed only for a local demo project outside production.");
      }
      connectAuthEmulator(auth, emulator, { disableWarnings: true });
    }
    authPromise = setPersistence(auth, inMemoryPersistence).then(() => auth);
  }
  return authPromise;
}
