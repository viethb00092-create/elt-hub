import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    !firebaseConfig.apiKey.includes("dien_api_key"),
);

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const rawList = (import.meta.env.VITE_ADMIN_EMAILS || "") as string;
  const adminEmails = rawList
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return adminEmails.includes(email.trim().toLowerCase());
}

export function isSuperAdminEmail(email?: string | null, displayName?: string | null): boolean {
  const lowerEmail = (email || "").trim().toLowerCase();
  const lowerName = (displayName || "").trim().toLowerCase();

  // Mặc định tài khoản viet.hb00092 là Super Admin
  if (lowerEmail.startsWith("viet.hb00092@") || lowerName === "viet.hb00092") {
    return true;
  }

  const rawSuperList = (import.meta.env.VITE_SUPER_ADMIN_EMAILS || "") as string;
  if (!rawSuperList.trim() || !lowerEmail) return false;

  const superEmails = rawSuperList
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return superEmails.includes(lowerEmail);
}