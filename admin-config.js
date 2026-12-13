/* GENESIX — configuration administrative (variables d'environnement). */
const parseList = value => String(value || '').split(',').map(x => x.trim()).filter(Boolean);

module.exports = {
  creator: 'Jason Aloma',
  country: 'RDC',
  admins: parseList(process.env.GENESIX_ADMIN_UIDS),
  limits: {
    uploadBytes: 50 * 1024 * 1024,
    allowedMimePrefixes: ['image/', 'video/', 'audio/', 'application/']
  }
};
