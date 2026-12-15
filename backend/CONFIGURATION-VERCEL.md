# Configuration Vercel rapide

Dans Vercel → Project → Settings → Environment Variables, ajouter les 6 variables obligatoires listées dans `backend/README.md`. Toutes doivent provenir du même projet Firebase `davbot-v2` et du même compte Cloudinary. Puis effectuer un nouveau déploiement.

Ne partage pas publiquement le contenu de `FIREBASE_PRIVATE_KEY` ni `CLOUDINARY_API_SECRET`.


## Administration sécurisée
Ajoute `GENESIX_ADMIN_UIDS` dans les variables Vercel avec le ou les UID Firebase des administrateurs, séparés par des virgules. Pour trouver ton UID : Firebase Authentication → Utilisateurs → ouvre ton compte. N’utilise pas ton adresse e-mail comme UID. Après modification, redéploie le projet. La page `admin-sec.htm` vérifie l’accès via `/api/admin/status`; elle ne donne aucun droit si l’UID n’est pas autorisé côté serveur.
