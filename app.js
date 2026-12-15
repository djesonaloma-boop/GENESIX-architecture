import crypto from "node:crypto";
import { getAdminAuth, projectId } from "./firebase.js";
import { isGenesixAdmin, ADMIN_PERMISSIONS } from "./admin-config.js";

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const API_KEY = process.env.CLOUDINARY_API_KEY;
const API_SECRET = process.env.CLOUDINARY_API_SECRET;
const ALLOWED_FOLDERS = new Set(["statuses", "media", "profiles", "conversations", "documents", "applications"]);

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(data));
}
function getBearer(req) {
  const value = req.headers?.authorization || req.headers?.Authorization || "";
  const match = /^Bearer\s+(.+)$/i.exec(value);
  return match ? match[1].trim() : "";
}
function signParams(params) {
  const canonical = Object.keys(params).sort().map(k => `${k}=${params[k]}`).join("&");
  return crypto.createHash("sha1").update(canonical + API_SECRET).digest("hex");
}

export default async function handler(req, res) {
  const path = (req.url || "/").split("?")[0].replace(/\/$/, "");
  if (req.method === "GET" && (path === "/api/health" || path === "/health")) {
    return send(res, 200, { ok: true, service: "GENESIX API", firebaseProject: projectId });
  }
  // Vérification d'accès à l'espace administrateur. Aucun UID administrateur
  // n'est exposé au navigateur : la liste reste dans GENESIX_ADMIN_UIDS (Vercel).
  if (req.method === "GET" && path === "/api/admin/status") {
    try {
      const token = getBearer(req);
      if (!token) return send(res, 401, { ok: false, code: "auth/missing-token", error: "Connecte-toi pour continuer." });
      const decoded = await getAdminAuth().verifyIdToken(token, true);
      if (decoded.aud !== projectId || decoded.iss !== `https://securetoken.google.com/${projectId}`) {
        return send(res, 401, { ok: false, code: "auth/wrong-project", error: "Cette session n'appartient pas au projet Firebase GENESIX." });
      }
      if (!isGenesixAdmin(decoded.uid)) {
        return send(res, 403, { ok: false, code: "admin/forbidden", error: "Ce compte n'est pas autorisé à accéder à l'administration." });
      }
      return send(res, 200, { ok: true, admin: true, uid: decoded.uid, email: decoded.email || null, projectId, permissions: ADMIN_PERMISSIONS });
    } catch (error) {
      console.error("GENESIX admin status:", error?.code || error?.message);
      return send(res, 401, { ok: false, code: "auth/verification-failed", error: "Session invalide ou expirée. Reconnecte-toi." });
    }
  }
  if (req.method !== "POST" || !(path.endsWith("/upload-signature") || path.endsWith("/index.js"))) {
    return send(res, 404, { error: "Route API introuvable." });
  }
  try {
    if (!CLOUD_NAME || !API_KEY || !API_SECRET) {
      return send(res, 503, { code: "cloudinary/not-configured", error: "Stockage non configuré : ajoute CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY et CLOUDINARY_API_SECRET dans Vercel." });
    }
    const token = getBearer(req);
    if (!token) return send(res, 401, { code: "auth/missing-token", error: "Jeton Firebase absent. Reconnecte-toi à GENESIX." });
    // checkRevoked=true : vérifie aussi les sessions révoquées. Le jeton doit provenir de davbot-v2.
    const decoded = await getAdminAuth().verifyIdToken(token, true);
    if (!decoded.uid || decoded.aud !== "davbot-v2" || decoded.iss !== "https://securetoken.google.com/davbot-v2") {
      return send(res, 401, { code: "auth/wrong-project", error: "Session issue d'un autre projet Firebase. GENESIX utilise davbot-v2." });
    }
    let body = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
    body = body && typeof body === "object" ? body : {};
    const requested = String(body.folder || "media").split("/").filter(Boolean);
    const base = requested[0] || "media";
    if (!ALLOWED_FOLDERS.has(base)) return send(res, 400, { code: "upload/invalid-folder", error: "Dossier de stockage non autorisé." });
    const safeParts = requested.map(part => part.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 60)).filter(Boolean);
    const folder = `genesix/${decoded.uid}/${safeParts.join("/")}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const params = { folder, timestamp };
    return send(res, 200, { cloud_name: CLOUD_NAME, api_key: API_KEY, timestamp, folder, signature: signParams(params) });
  } catch (error) {
    const code = error?.code || "auth/verification-failed";
    console.error("GENESIX upload signature:", code, error?.message);
    const status = code.startsWith("auth/") || /token|credential|project/i.test(error?.message || "") ? 401 : 500;
    return send(res, status, { code, error: status === 401 ? "Session Firebase invalide ou expirée. Déconnecte-toi puis reconnecte-toi. Vérifie que Firebase navigateur et Firebase Admin utilisent tous deux davbot-v2." : "Le serveur n'a pas pu préparer le téléversement. Vérifie les variables d'environnement Vercel." });
  }
}
