# GENESIX — données

La Realtime Database conserve les profils, statuts, réactions, conversations et index de discussion sous `genesix/` dans le projet Firebase configuré dans `assets/js/firebase.js`.

Les fichiers binaires (images, vidéos, audios et documents) sont envoyés à l'API `/api/upload`, puis stockés sur Cloudinary dans `genesix/{uid}/{dossier}`. La base conserve uniquement les URL et métadonnées.

Importer `realtime-database.rules.json` dans la console Realtime Database en fusionnant le bloc `genesix` avec les règles déjà utilisées par les autres applications du même projet.
