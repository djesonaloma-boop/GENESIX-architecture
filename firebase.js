/* Firebase Admin — serveur uniquement. Ne jamais importer ce fichier dans le navigateur. */
const admin = require('firebase-admin');

function getAdminApp() {
  if (admin.apps.length) return admin.app();
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  let privateKey = process.env.FIREBASE_PRIVATE_KEY;
  if (!projectId || !clientEmail || !privateKey) {
    throw new Error('Configuration Firebase Admin manquante : FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL et FIREBASE_PRIVATE_KEY.');
  }
  privateKey = privateKey.replace(/\\n/g, '\n');
  return admin.initializeApp({
    credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
    databaseURL: process.env.FIREBASE_DATABASE_URL || `https://${projectId}-default-rtdb.firebaseio.com`
  });
}

function getServices() {
  const app = getAdminApp();
  return { admin, app, auth: admin.auth(app), db: admin.database(app) };
}
module.exports = { getAdminApp, getServices };
