# GENESIX — Firebase (projet `davbot-v2`)

## Ce qui a été fait (rien supprimé)
- **Ajouté** `assets/js/firebase.js` : module Firebase complet (Auth, Realtime Database, Storage, Messaging, Analytics) avec la config web de Davbot. Toutes les pages l'importaient déjà, mais il n'existait pas.
- **Ajouté** `forgot-password.html` (lien « Mot de passe oublié ? » de la connexion), `firebase-messaging-sw.js` (push), `database.rules.genesix.json` (règles).
- **login.html / register.html** : le message « Firebase pas encore configuré » est remplacé par la vraie connexion / création de compte.
- **Corrigé** : imports `../assets/js/…` → `./assets/js/…` ; redirections `connexion.html` (inexistante) → `login.html` ; texte parasite en fin de script dans `parametres-profil.html`.

## À faire dans la console Firebase (une seule fois)
1. Authentication → Méthode de connexion → activer **E-mail/Mot de passe**.
2. Authentication → Paramètres → Domaines autorisés → ajouter le domaine où Genesix est hébergé.
3. Realtime Database → Règles → **fusionner** le bloc `"genesix"` de `database.rules.genesix.json` dans vos règles actuelles (ne remplacez pas tout : Davbot utilise la même base).
4. Storage → règles : autoriser `genesix/{uid}/**` en écriture au propriétaire.

## Données
Tout est rangé sous `genesix/` dans la base (`genesix/users/<uid>`, `genesix/statuses`…), séparé des données Davbot. Pour changer : `DB_ROOT` dans `assets/js/firebase.js`.

## Sécurité
La clé privée du compte de service (dans `backend/firebase.js` de Davbot) n'a **pas** été copiée : elle ne doit jamais figurer dans un site statique. Comme elle est visible dans le dépôt Davbot, pensez à la régénérer dans Firebase → Comptes de service.

## Discussions entre amis (ajout)
- Pages ajoutées : `nouvelle-discussion.html` (choisir un ami) et `conversation.html` (chat en temps réel).
- Données : `genesix/conversations/<uidA_uidB>/{members,messages}` + `genesix/userConversations/<uid>/<id>` (liste affichée dans Messages).
- **À refaire dans la console** : fusionner à nouveau le bloc `"genesix"` de `database.rules.genesix.json` (nouvelles règles `conversations` et `userConversations/$uid/$cid`).

## Session
- La session reste ouverte dans tous les onglets et après fermeture du navigateur ; seule la déconnexion volontaire (Paramètres → Se déconnecter) la termine.

## Icônes
- `assets/js/icons.js` remplace les pictogrammes texte par de vraies icônes SVG ; les emojis du contenu sont conservés.


## Stockage des photos, vocaux, fichiers et applications
- Les fichiers sont maintenant envoyés directement vers Firebase Storage, dans `genesix/<UID>/...`.
- Aucune variable Cloudinary ni route `/api/upload` n'est utilisée par le navigateur.
- Dans Firebase Console du projet **davbot-v2**, activez Storage et vérifiez que le bucket affiché correspond à `davbot-v2.firebasestorage.app`.
- Dans Storage → Rules, publiez le contenu de `storage.rules.genesix.txt`.
- Les règles autorisent les membres connectés à lire les médias partagés et chaque utilisateur à écrire uniquement dans son propre dossier. Taille maximale : 50 Mo.
- Dans une conversation, le bouton trombone permet d'envoyer documents et applications (APK, PDF, ZIP, etc.). Le bouton photo et le micro restent disponibles.
- Les statuts photo utilisent le même stockage, dans `genesix/<UID>/statuses/`.

Important : le code ne peut pas activer Storage ni publier les règles à votre place. Sans activation du bucket et publication des règles dans la console Firebase, Firebase refusera les téléversements.
