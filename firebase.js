// Firebase Admin SDK — doit pointer vers le même projet que le navigateur : davbot-v2.
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

export const projectId = process.env.FIREBASE_PROJECT_ID || "davbot-v2";
let cachedAuth = null;
export function getAdminAuth() {
  if (cachedAuth) return cachedAuth;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n");
  if (!clientEmail || !privateKey) {
    throw new Error("Configuration Firebase Admin absente : renseigne FIREBASE_CLIENT_EMAIL et FIREBASE_PRIVATE_KEY dans Vercel.");
  }
  if (projectId !== "davbot-v2") {
    throw new Error(`Mauvais projet Firebase Admin : ${projectId}. GENESIX doit utiliser davbot-v2.`);
  }
  const existing = getApps();
  const adminApp = existing.find(app => app.name === "[DEFAULT]") || initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }), projectId
  });
  cachedAuth = getAuth(adminApp);
  return cachedAuth;
}
