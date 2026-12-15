
/* ==========================================================================
   GENESIX — FIREBASE CENTRAL
   Créé par Jason Aloma 🇨🇩
   Kinshasa · RDC

   Projet : davbot-v2
   Services : Authentication · Realtime Database · Firebase Storage
              Cloud Messaging · Analytics

   Toutes les pages utilisent ce fichier.

   Exemple :
   import {
     auth, db, ref, get, set, update, push,
     onValue, onChildAdded, onAuthStateChanged,
     uploadUserFile, conversationIdFor
   } from "./assets/js/firebase.js";

   IMPORTANT :
   La configuration WEB est publique par conception.
   Ne jamais placer une clé privée de compte de service ici.
========================================================================== */

const VERSION = "10.14.1";
const CDN = `https://www.gstatic.com/firebasejs/${VERSION}/`;

/* ==========================================================================
   IMPORTS FIREBASE
========================================================================== */

import {
  initializeApp,
  getApps,
  getApp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getAuth,
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  updatePassword,
  verifyBeforeUpdateEmail,
  reauthenticateWithCredential,
  EmailAuthProvider,
  GoogleAuthProvider,
  signInWithPopup,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  deleteUser
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  getDatabase,
  ref as rawRef,
  get,
  set,
  update,
  push,
  remove,
  onValue,
  onChildAdded,
  onChildChanged,
  onChildRemoved,
  off,
  child,
  query,
  orderByChild,
  orderByKey,
  orderByValue,
  limitToFirst,
  limitToLast,
  startAt,
  endAt,
  equalTo,
  serverTimestamp,
  increment,
  runTransaction,
  onDisconnect
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  uploadBytesResumable,
  uploadString,
  getDownloadURL,
  deleteObject,
  listAll
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";

/* ==========================================================================
   CONFIGURATION — DAVBOT-V2
========================================================================== */

export const firebaseConfig = {
  apiKey: "AIzaSyARfWqt9-e7n9rA0ga7oFe4ovVBQMfSqrQ",
  authDomain: "davbot-v2.firebaseapp.com",
  databaseURL: "https://davbot-v2-default-rtdb.firebaseio.com",
  projectId: "davbot-v2",
  storageBucket: "davbot-v2.firebasestorage.app",
  messagingSenderId: "985135112738",
  appId: "1:985135112738:web:fb66e5f5d7f9f912d7607b",
  measurementId: "G-5S0NQQ85RK"
};

/* ==========================================================================
   CONFIGURATION GENESIX
========================================================================== */

export const DB_ROOT = "genesix";

export const VAPID_KEY =
  "BMXU4dPCk5dG3Jpu3CtgxOsIrvrIwH7QJcrhN0jzFxFWbZxpqR-7VSb2qhAG57-W52TOn6QmOmYA3Eo1lGPr8sk";

/* ==========================================================================
   INITIALISATION
========================================================================== */

const existingApps = getApps();

export const app = existingApps.length
  ? getApp()
  : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);
export const storage = getStorage(app);

auth.languageCode = "fr";

/* ==========================================================================
   REFERENCE DATABASE

   ref(db, "users/UID")
   devient :
   genesix/users/UID

   Ne pas ajouter "genesix/" dans les chemins des pages.
========================================================================== */

export function ref(database, path = "") {
  const clean = String(path == null ? "" : path)
    .replace(/^\/+|\/+$/g, "");

  const fullPath = [DB_ROOT, clean]
    .filter(Boolean)
    .join("/");

  return fullPath
    ? rawRef(database, fullPath)
    : rawRef(database, DB_ROOT);
}

/* ==========================================================================
   EXPORTS AUTHENTIFICATION
========================================================================== */

export {
  onAuthStateChanged,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  updatePassword,
  verifyBeforeUpdateEmail,
  reauthenticateWithCredential,
  EmailAuthProvider,
  GoogleAuthProvider,
  signInWithPopup,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  deleteUser
};

/* ==========================================================================
   EXPORTS REALTIME DATABASE
========================================================================== */

export {
  get,
  set,
  update,
  push,
  remove,
  onValue,
  onChildAdded,
  onChildChanged,
  onChildRemoved,
  off,
  child,
  query,
  orderByChild,
  orderByKey,
  orderByValue,
  limitToFirst,
  limitToLast,
  startAt,
  endAt,
  equalTo,
  serverTimestamp,
  increment,
  runTransaction,
  onDisconnect
};

/* ==========================================================================
   EXPORTS STORAGE
========================================================================== */

export {
  storageRef,
  uploadBytes,
  uploadBytesResumable,
  uploadString,
  getDownloadURL,
  deleteObject,
  listAll
};

/* ==========================================================================
   SESSION PERSISTANTE
========================================================================== */

export async function keepSessionAlive() {
  try {
    await setPersistence(auth, browserLocalPersistence);
    return true;
  } catch (error) {
    console.error("GENESIX session:", error);
    return false;
  }
}

/*
   La session est préparée dès le chargement.
   Les fonctions de connexion attendent cette préparation.
*/

export const authPersistenceReady = keepSessionAlive();

/* ==========================================================================
   IDENTIFIANT DE CONVERSATION
========================================================================== */

export function conversationIdFor(uidA, uidB) {
  if (!uidA || !uidB) {
    throw new Error("Identifiant de conversation manquant.");
  }

  return [String(uidA), String(uidB)]
    .sort()
    .join("_");
}

/* ==========================================================================
   MESSAGES D'ERREUR
========================================================================== */

export function authErrorMessage(error) {
  const code = String(error?.code || "");
  const message = String(error?.message || "");

  const errors = {
    "auth/invalid-email":
      "Adresse e-mail invalide.",

    "auth/user-disabled":
      "Ce compte a été désactivé.",

    "auth/user-not-found":
      "Aucun compte ne correspond à cette adresse.",

    "auth/wrong-password":
      "Mot de passe incorrect.",

    "auth/invalid-credential":
      "Adresse e-mail ou mot de passe incorrect.",

    "auth/invalid-login-credentials":
      "Adresse e-mail ou mot de passe incorrect.",

    "auth/email-already-in-use":
      "Cette adresse e-mail possède déjà un compte.",

    "auth/weak-password":
      "Mot de passe trop faible. Utilise au moins 8 caractères.",

    "auth/too-many-requests":
      "Trop de tentatives. Réessaie plus tard.",

    "auth/network-request-failed":
      "Connexion Internet indisponible.",

    "auth/operation-not-allowed":
      "Active la connexion par e-mail dans Firebase Authentication.",

    "auth/unauthorized-domain":
      "Ajoute ton domaine dans les domaines autorisés Firebase.",

    "auth/invalid-api-key":
      "La clé API Firebase est refusée.",

    "auth/app-not-authorized":
      "Cette application n'est pas autorisée par Firebase.",

    "auth/requires-recent-login":
      "Reconnecte-toi pour effectuer cette opération.",

    "auth/popup-closed-by-user":
      "La fenêtre de connexion a été fermée.",

    "PERMISSION_DENIED":
      "Accès refusé par les règles de Realtime Database.",

    "genesix/profile-failed":
      "Compte créé, mais profil non enregistré. Reconnecte-toi pour réessayer.",

    "genesix/blocked":
      "Ce compte est bloqué."
  };

  if (errors[code]) {
    return errors[code];
  }

  if (/permission[_ ]denied/i.test(message)) {
    return errors.PERMISSION_DENIED;
  }

  return "Erreur Firebase : " + (code || message || "inconnue");
}

/* ==========================================================================
   PROFIL UTILISATEUR
========================================================================== */

export async function getUserProfile(uid) {
  if (!uid) return null;

  const snapshot = await get(ref(db, "users/" + uid));

  return snapshot.exists()
    ? snapshot.val()
    : null;
}

async function createMissingProfile(user) {
  const displayName = user.displayName || "";
  const parts = displayName.split(" ");

  const profile = {
    uid: user.uid,
    prenom: parts[0] || "",
    nom: parts.slice(1).join(" "),
    displayName,
    email: user.email || "",
    telephone: "",
    dateNaissance: "",
    sexe: "",
    pays: "",
    ville: "",
    photoURL: user.photoURL || "",
    bio: "",
    active: true,
    createdAt: Date.now(),
    lastLoginAt: Date.now()
  };

  await set(ref(db, "users/" + user.uid), profile);

  return profile;
}

/* ==========================================================================
   APPAREILS CONNECTÉS
========================================================================== */

function deviceId() {
  try {
    let id = localStorage.getItem("genesix_device");

    if (!id) {
      id = "d" +
        Date.now().toString(36) +
        Math.random().toString(36).slice(2, 8);

      localStorage.setItem("genesix_device", id);
    }

    return id;
  } catch (error) {
    return "d" + Math.random().toString(36).slice(2, 10);
  }
}

function deviceInfo() {
  const ua = navigator.userAgent || "";

  const browser =
    /edg\//i.test(ua) ? "Edge" :
    /opr\/|opera/i.test(ua) ? "Opera" :
    /chrome|crios/i.test(ua) ? "Chrome" :
    /firefox|fxios/i.test(ua) ? "Firefox" :
    /safari/i.test(ua) ? "Safari" :
    "Navigateur";

  const mobile = /android|iphone|ipad|mobile/i.test(ua);

  return {
    name: (mobile ? "Téléphone" : "Ordinateur") + " · " + browser,
    browser,
    type: mobile ? "Téléphone" : "Ordinateur",
    lastActive: Date.now()
  };
}

export async function registerDevice(user) {
  if (!user) return;

  try {
    await update(
      ref(db, "users/" + user.uid + "/devices/" + deviceId()),
      deviceInfo()
    );
  } catch (error) {
    console.warn("Appareil non enregistré :", error);
  }
}

/* ==========================================================================
   CONNEXION
========================================================================== */

export async function loginWithEmail(email, password) {
  await authPersistenceReady;

  const credential = await signInWithEmailAndPassword(
    auth,
    String(email).trim(),
    password
  );

  const user = credential.user;

  const snapshot = await get(ref(db, "users/" + user.uid));

  if (snapshot.exists() && snapshot.val()?.blocked === true) {
    await signOut(auth);

    const error = new Error("Compte bloqué.");
    error.code = "genesix/blocked";

    throw error;
  }

  if (!snapshot.exists()) {
    try {
      await createMissingProfile(user);
    } catch (error) {
      console.error("Création du profil manquant :", error);
    }
  }

  await registerDevice(user);

  try {
    await update(ref(db, "users/" + user.uid), {
      lastLoginAt: Date.now()
    });
  } catch (error) {
    console.warn("Dernière connexion non enregistrée :", error);
  }

  return user;
}

/* ==========================================================================
   INSCRIPTION
========================================================================== */

export async function registerWithEmail(profile, password) {
  await authPersistenceReady;

  const email = String(profile.email || "").trim();

  const credential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  const user = credential.user;

  const displayName = [
    profile.firstName,
    profile.lastName
  ].filter(Boolean).join(" ");

  try {
    await updateProfile(user, { displayName });
  } catch (error) {
    console.warn("Nom de profil non synchronisé :", error);
  }

  try {
    await sendEmailVerification(user);
  } catch (error) {
    console.warn("E-mail de vérification non envoyé :", error);
  }

  const record = {
    uid: user.uid,
    prenom: profile.firstName || "",
    nom: profile.lastName || "",
    displayName,
    email: user.email || email,
    telephone: profile.phone || "",
    dateNaissance: profile.birthDate || "",
    sexe: profile.gender || "",
    pays: profile.country || "",
    ville: profile.city || "",
    photoURL: "",
    bio: "",
    active: true,
    online: true,
    createdAt: Date.now(),
    lastLoginAt: Date.now()
  };

  try {
    await set(ref(db, "users/" + user.uid), record);
  } catch (cause) {
    console.error("Profil non enregistré :", cause);

    const error = new Error("Profil non enregistré.");
    error.code = "genesix/profile-failed";
    error.cause = cause;

    throw error;
  }

  await registerDevice(user);

  return user;
}

/* ==========================================================================
   DÉCONNEXION VOLONTAIRE
========================================================================== */

export async function logout() {
  const user = auth.currentUser;

  if (user) {
    try {
      await update(ref(db, "users/" + user.uid), {
        online: false,
        lastSeen: Date.now()
      });
    } catch (error) {
      console.warn("Statut hors ligne non enregistré :", error);
    }
  }

  await signOut(auth);
}

/* ==========================================================================
   STOCKAGE DES FICHIERS GENESIX
   Firebase Storage — projet davbot-v2

   Les fichiers sont rangés dans :
   genesix/UID/nom-du-dossier/fichier

   Les règles Storage doivent autoriser ce chemin.
========================================================================== */

function cleanStorageFolder(folder) {
  return String(folder || "media")
    .split("/")
    .filter(Boolean)
    .map(part =>
      part.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 60)
    )
    .filter(Boolean)
    .join("/");
}

function cleanFileName(name) {
  return String(name || "fichier")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(-100) || "fichier";
}

function storageErrorMessage(error) {
  const code = String(error?.code || "");

  if (
    code.includes("unauthorized") ||
    code.includes("permission-denied")
  ) {
    return "Accès Storage refusé. Vérifie les règles Firebase Storage.";
  }

  if (
    code.includes("bucket-not-found") ||
    code.includes("no-default-bucket")
  ) {
    return "Bucket Storage introuvable. Vérifie le bucket dans Firebase Console.";
  }

  if (
    code.includes("retry-limit-exceeded") ||
    code.includes("network-request-failed")
  ) {
    return "Connexion interrompue pendant le transfert. Réessaie.";
  }

  if (code.includes("canceled")) {
    return "Transfert annulé.";
  }

  return error?.message || "Échec du téléversement.";
}

/*
  Envoi simple :
  const url = await uploadUserFile(file, "conversations/ID");
*/

export async function uploadUserFile(file, folder = "media") {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Connexion requise. Reconnecte-toi à GENESIX.");
  }

  if (!(file instanceof Blob)) {
    throw new Error("Fichier invalide.");
  }

  const MAX_SIZE = 50 * 1024 * 1024;

  if (file.size <= 0) {
    throw new Error("Le fichier est vide.");
  }

  if (file.size > MAX_SIZE) {
    throw new Error("Fichier trop volumineux. Maximum : 50 Mo.");
  }

  const cleanFolder = cleanStorageFolder(folder);
  const safeName = cleanFileName(file.name);

  const objectPath =
    "genesix/" +
    user.uid + "/" +
    (cleanFolder || "media") + "/" +
    Date.now() + "_" + safeName;

  const objectRef = storageRef(storage, objectPath);

  const metadata = {
    contentType: file.type || "application/octet-stream",
    customMetadata: {
      ownerUid: user.uid,
      originalName: safeName,
      application: "GENESIX"
    }
  };

  try {
    const result = await uploadBytes(
      objectRef,
      file,
      metadata
    );

    const downloadURL = await getDownloadURL(result.ref);

    if (!downloadURL) {
      throw new Error("Lien de téléchargement indisponible.");
    }

    return downloadURL;

  } catch (error) {
    console.error("GENESIX Storage :", error);
    throw new Error(storageErrorMessage(error));
  }
}

/* ==========================================================================
   ENVOI AVEC PROGRESSION
   Retourne une tâche uploadBytesResumable.
========================================================================== */

export function uploadUserFileResumable(file, folder = "media") {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Connexion requise.");
  }

  if (!(file instanceof Blob) || file.size <= 0) {
    throw new Error("Fichier invalide.");
  }

  if (file.size > 50 * 1024 * 1024) {
    throw new Error("Maximum autorisé : 50 Mo.");
  }

  const cleanFolder = cleanStorageFolder(folder);
  const safeName = cleanFileName(file.name);

  const objectPath =
    "genesix/" +
    user.uid + "/" +
    (cleanFolder || "media") + "/" +
    Date.now() + "_" + safeName;

  const objectRef = storageRef(storage, objectPath);

  return uploadBytesResumable(objectRef, file, {
    contentType: file.type || "application/octet-stream",
    customMetadata: {
      ownerUid: user.uid,
      originalName: safeName,
      application: "GENESIX"
    }
  });
}

/* ==========================================================================
   SUPPRESSION D'UN FICHIER
========================================================================== */

export async function deleteUserFile(downloadURL) {
  if (!auth.currentUser) {
    throw new Error("Connexion requise.");
  }

  if (!downloadURL) {
    throw new Error("Adresse du fichier manquante.");
  }

  try {
    const objectRef = storageRef(storage, downloadURL);
    await deleteObject(objectRef);
    return true;
  } catch (error) {
    console.error("Suppression Storage :", error);
    throw new Error(storageErrorMessage(error));
  }
}

/* ==========================================================================
   NOTIFICATIONS PUSH
   Nécessite firebase-messaging-sw.js à la racine du site.
========================================================================== */

export async function registerPushToken() {
  try {
    if (!auth.currentUser) return null;

    if (
      !("serviceWorker" in navigator) ||
      !("Notification" in window)
    ) {
      return null;
    }

    const messagingModule = await import(
      CDN + "firebase-messaging.js"
    );

    if (!(await messagingModule.isSupported())) {
      return null;
    }

    let permission = Notification.permission;

    if (permission === "default") {
      permission = await Notification.requestPermission();
    }

    if (permission !== "granted") {
      return null;
    }

    const registration =
      await navigator.serviceWorker.register(
        "firebase-messaging-sw.js"
      );

    const messaging = messagingModule.getMessaging(app);

    const token = await messagingModule.getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration
    });

    if (!token) return null;

    await set(
      ref(
        db,
        "users/" +
        auth.currentUser.uid +
        "/fcmTokens/" +
        deviceId()
      ),
      {
        token,
        platform: "web",
        updatedAt: Date.now()
      }
    );

    return token;

  } catch (error) {
    console.warn("Notifications push indisponibles :", error);
    return null;
  }
}

export async function onForegroundMessage(callback) {
  try {
    const messagingModule = await import(
      CDN + "firebase-messaging.js"
    );

    if (!(await messagingModule.isSupported())) {
      return () => {};
    }

    return messagingModule.onMessage(
      messagingModule.getMessaging(app),
      callback
    );

  } catch (error) {
    console.warn("Message en premier plan indisponible :", error);
    return () => {};
  }
}

/* ==========================================================================
   ANALYTICS — FACULTATIF
========================================================================== */

(async () => {
  try {
    const analyticsModule = await import(
      CDN + "firebase-analytics.js"
    );

    if (await analyticsModule.isSupported()) {
      analyticsModule.getAnalytics(app);
    }
  } catch (error) {
    console.warn("Analytics indisponible :", error);
  }
})();

/* ==========================================================================
   COMPATIBILITÉ SCRIPTS GLOBAUX
========================================================================== */

try {
  window.GenesixFirebase = {
    app,
    auth,
    db,
    storage,
    ref,

    loginWithEmail,
    registerWithEmail,
    logout,
    keepSessionAlive,

    conversationIdFor,
    getUserProfile,

    authErrorMessage,

    uploadUserFile,
    uploadUserFileResumable,
    deleteUserFile,

    registerDevice,
    registerPushToken,
    onForegroundMessage
  };
} catch (error) {
  console.warn("GENESIX global API indisponible :", error);
}

/* ==========================================================================
   FIN — GENESIX
   Jason Aloma 🇨🇩 · Kinshasa
========================================================================== */
