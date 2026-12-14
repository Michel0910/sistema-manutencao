const { initializeApp, getApps } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const firebaseApp = getApps().length
  ? getApps()[0]
  : initializeApp({
      projectId: 'maintenance-system-280e6',
    });

const firebaseAdminAuth = getAuth(firebaseApp);

module.exports = { firebaseAdminAuth };