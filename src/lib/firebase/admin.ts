
import * as admin from "firebase-admin";

const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
};

let adminApp: admin.app.App;

if (!admin.apps.length) {
    if (serviceAccount.projectId && serviceAccount.clientEmail && serviceAccount.privateKey) {
        try {
            adminApp = admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
            });
        } catch (error) {
            console.error("Firebase Admin SDK initialization failed:", error);
        }
    } else {
        console.warn("Firebase Admin SDK credentials are not fully set in .env. Skipping initialization.");
    }
} else {
  adminApp = admin.app();
}

export { adminApp };
