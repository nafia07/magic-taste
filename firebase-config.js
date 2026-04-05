/**
 * Option A — Easiest: open admin.html → “Connect Firebase” → paste the firebaseConfig JSON → Save.
 * Option B — Edit the object below (replace REPLACE_ME).
 *
 * Then: enable Firestore + Email/Password auth, add an admin user, publish firestore.rules
 * (admin email in rules must match your Firebase user).
 */
window.__FIREBASE_CONFIG__ = {
  
    apiKey: "AIzaSyAPb1Z82Iude6chKcPaAZ-Fw_SurdS8qbA",
    authDomain: "restaurant-booking-6c25f.firebaseapp.com",
    projectId: "restaurant-booking-6c25f",
    storageBucket: "restaurant-booking-6c25f.firebasestorage.app",
    messagingSenderId: "500905363264",
    appId: "1:500905363264:web:21d9806c9fa4c4a7d89ca5",
    measurementId: "G-7FVDBQX9W5"
  
};

/** Used only for a friendlier admin login error; real protection is Firestore rules. */
window.__ADMIN_EMAIL_HINT__ = "your-admin@example.com";
