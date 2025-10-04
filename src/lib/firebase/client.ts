
"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

// NOTICE: This configuration is for client-side Firebase.
// It uses public-facing keys and is safe to expose in the browser.
// For Google Sign-In to work, you MUST set these variables in a `.env` or `.env.local` file.
// You can get these values from your Firebase project settings.

const firebaseConfig = {
    apiKey: "AIzaSyBysnrYT1rJFQQvuf18eU4b8_eUo943yBU",
    authDomain: "bs-leave-portal.firebaseapp.com",
    databaseURL: "https://bs-leave-portal-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "bs-leave-portal",
    storageBucket: "bs-leave-portal.appspot.com",
    messagingSenderId: "134599040444",
    appId: "1:134599040444:web:54bc99e874a4e62d80dfb9",
    measurementId: "G-WTMW2T2833"
};

let app: FirebaseApp;
let auth: Auth;

// Check if all required firebase config keys are present
export const isFirebaseConfigured = !!(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId);

if (isFirebaseConfigured) {
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
} else {
    console.warn("Firebase is not configured. Skipping initialization. Please set up your .env or .env.local file with the required NEXT_PUBLIC_FIREBASE_ variables for Google Sign-In to work.");
    // Provide mock objects if Firebase is not configured to avoid app crash
    app = {} as FirebaseApp;
    auth = {} as Auth;
}


export { app, auth };
