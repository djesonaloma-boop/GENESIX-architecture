const express = require('express');
const cors = require('cors');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { getServices } = require('./firebase');
const config = require('./admin-config');

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: true, credentials: false }));
app.use(express.json({ limit: '1mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.limits.uploadBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    const allowed = config.limits.allowedMimePrefixes.some(prefix => file.mimetype.startsWith(prefix));
    cb(allowed ? null : new Error('Type de fichier non autorisé.'), allowed);
  }
});

let cloudinaryReady = false;
function configureCloudinary() {
  if (cloudinaryReady) return;
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error('Cloudinary non configuré. Ajoutez CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY et CLOUDINARY_API_SECRET dans les variables du projet.');
  }
  cloudinary.config({ cloud_name: CLOUDINARY_CLOUD_NAME, api_key: CLOUDINARY_API_KEY, api_secret: CLOUDINARY_API_SECRET, secure: true });
  cloudinaryReady = true;
}

async function requireUser(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) return res.status(401).json({ error: 'Connexion requise.' });
    const { auth } = getServices();
    req.user = await auth.verifyIdToken(token);
    next();
  } catch (error) {
    res.status(401).json({ error: 'Session Firebase invalide. Reconnecte-toi.' });
  }
}

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'GENESIX API', creator: config.creator }));
app.post('/api/upload', requireUser, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Choisis un fichier à envoyer.' });
    configureCloudinary();
    const folderPart = String(req.body.folder || 'media').replace(/^\/+|\/+$/g, '').split('/').filter(Boolean).map(x => x.replace(/[^a-zA-Z0-9_-]/g, '')).filter(Boolean).slice(0, 4).join('/');
    const folder = `genesix/${req.user.uid}/${folderPart || 'media'}`;
    const resourceType = req.file.mimetype.startsWith('image/') ? 'image'
      : (req.file.mimetype.startsWith('video/') || req.file.mimetype.startsWith('audio/')) ? 'video' : 'raw';
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({
        folder, resource_type: resourceType,
        use_filename: true, unique_filename: true,
        filename_override: req.file.originalname
      }, (error, value) => error ? reject(error) : resolve(value));
      stream.end(req.file.buffer);
    });
    res.status(201).json({ ok: true, url: result.secure_url, publicId: result.public_id,
      resourceType: result.resource_type, format: result.format, bytes: result.bytes,
      fileName: req.file.originalname });
  } catch (error) {
    console.error('GENESIX upload:', error);
    res.status(500).json({ error: error.message || 'Le téléversement a échoué.' });
  }
});

app.use((error, _req, res, _next) => {
  const status = error instanceof multer.MulterError ? 400 : 400;
  res.status(status).json({ error: error.message || 'Requête invalide.' });
});
module.exports = app;
