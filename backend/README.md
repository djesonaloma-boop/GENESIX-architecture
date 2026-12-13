# GENESIX — architecture backend

Créé par Jason Aloma 🇨🇩 · Kinshasa, RDC.

## Architecture
- `backend/firebase.js` : Firebase Admin sécurisé (serveur uniquement).
- `backend/admin-config.js` : administrateurs et limites de fichiers.
- `backend/app.js` : API Express, vérification des jetons Firebase et upload.
- `backend/serveur.js` : démarrage local.
- `api/index.js` : entrée Serverless Vercel.
- `assets/js/firebase.js` : Firebase Web et appel authentifié à `/api/upload`.
- `database/` : règles et documentation des données.

Les fichiers envoyés sont téléversés vers Cloudinary depuis le serveur. Les secrets Cloudinary et Firebase Admin ne sont jamais placés dans le HTML ou le JavaScript public.

## Variables d'environnement obligatoires
Configurer ces variables dans Vercel → Settings → Environment Variables :

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY` (coller la clé privée complète ; conserver les retours à la ligne ou les écrire en `\\n`)
- `FIREBASE_DATABASE_URL` (URL Realtime Database exacte)
- `GENESIX_ADMIN_UIDS` (facultatif : UID séparés par des virgules)

Les identifiants Firebase Admin se créent dans Firebase Console → Paramètres du projet → Comptes de service → Générer une nouvelle clé privée. Ne jamais publier ce fichier JSON et ne jamais le mettre dans `assets/`.

Cloudinary : créer un compte, récupérer les trois valeurs API dans le Dashboard. Le serveur utilise un upload signé ; aucun preset unsigned n'est requis.

## Déploiement
1. Installer les dépendances : `npm install`.
2. Ajouter les variables ci-dessus dans Vercel.
3. Déployer le projet à la racine où se trouvent `vercel.json`, `package.json`, `api/` et les pages HTML.
4. Vérifier `https://VOTRE-DOMAINE/api/health`.
5. Tester une photo, un vocal et un document depuis deux comptes connectés.

En local : `npm install`, créer `.env` avec les mêmes variables, puis `npm start`.

## Important
- Le bucket Firebase Storage n'est plus utilisé pour les nouveaux médias ; le téléversement passe par l'API serveur et Cloudinary.
- La base Realtime Database continue de gérer les comptes, profils, statuts, conversations et métadonnées.
- Les liens de médias sont enregistrés dans les messages/statuts comme avant.
- Limite serveur actuelle : 50 Mo par fichier. Les limites du compte Cloudinary s'appliquent aussi.
