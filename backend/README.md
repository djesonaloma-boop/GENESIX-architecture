# GENESIX — Architecture backend

Projet Firebase définitif : **davbot-v2** (même projet que l'application web existante). Les données GENESIX restent isolées sous le préfixe `genesix/` dans Realtime Database.

## Stockage des médias

Les fichiers ne transitent pas par la fonction serverless Vercel. Le navigateur demande d'abord une signature courte au backend avec un Firebase ID token frais. Le backend vérifie ce token avec Firebase Admin (projet `davbot-v2`) puis signe les paramètres Cloudinary. Le navigateur téléverse ensuite directement le fichier vers Cloudinary. Aucun secret Cloudinary ni clé privée Firebase Admin n'est envoyé au navigateur.

## Variables Vercel obligatoires

- `FIREBASE_PROJECT_ID` = `davbot-v2`
- `FIREBASE_CLIENT_EMAIL` = champ `client_email` du compte de service Firebase du projet `davbot-v2`
- `FIREBASE_PRIVATE_KEY` = champ `private_key` du même compte de service (coller la valeur complète; conserver les retours à la ligne ou les représenter par `\n`)
- `CLOUDINARY_CLOUD_NAME` = Cloud name Cloudinary
- `CLOUDINARY_API_KEY` = API Key Cloudinary
- `CLOUDINARY_API_SECRET` = API Secret Cloudinary
- `GENESIX_ADMIN_UIDS` = UID des administrateurs, séparés par des virgules (facultatif)

Ne jamais utiliser le fichier JSON de compte de service dans `assets/`, dans Git ou dans un fichier HTML. Ne jamais mettre `CLOUDINARY_API_SECRET` dans le navigateur.

## Déploiement

1. Configurer les variables ci-dessus dans Vercel → Settings → Environment Variables (Production, Preview et Development selon besoin).
2. Redéployer le projet.
3. Ouvrir `/api/health` : la réponse doit indiquer `firebaseProject: davbot-v2`.
4. Se déconnecter puis se reconnecter à GENESIX pour renouveler la session.
5. Tester la publication d'un statut et l'envoi d'une photo dans une conversation.

## Diagnostic

- `cloudinary/not-configured` : variables Cloudinary absentes.
- `auth/missing-token` : le navigateur n'a pas envoyé le jeton; vérifier que l'utilisateur est connecté.
- `auth/wrong-project` : le jeton n'appartient pas à `davbot-v2`; vider l'ancienne session du site en se déconnectant/reconnectant.
- `auth/invalid-id-token` / `auth/id-token-expired` : reconnexion requise ou mauvais compte de service côté Vercel.
- `401` persistant : vérifier `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` et `FIREBASE_PRIVATE_KEY` du compte de service de `davbot-v2`.

## Développement local

`npm install`, puis définir les variables d'environnement et lancer `npm start`. Servir les fichiers HTML à la racine du projet via un serveur web local.
