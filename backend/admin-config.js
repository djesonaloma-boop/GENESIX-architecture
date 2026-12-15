// GENESIX — paramètres d'administration. Aucun secret dans ce fichier.
export const ADMIN_UIDS = (process.env.GENESIX_ADMIN_UIDS || "")
  .split(",").map(v => v.trim()).filter(Boolean);

export function isGenesixAdmin(uid) { return Boolean(uid && ADMIN_UIDS.includes(uid)); }

export const ADMIN_PERMISSIONS = Object.freeze({
  dashboard: true, manageUsers: true, reports: true, content: true,
  settings: true, manageAdmins: false
});
