const crypto = require('crypto');
const prisma = require('../models/prismaClient');

const FIREBASE_PROJECT_ID = 'maintenance-system-280e6';
const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedCerts = null;
let certsExpiresAt = 0;

async function getGooglePublicCerts() {
  if (cachedCerts && Date.now() < certsExpiresAt) {
    return cachedCerts;
  }

  const response = await fetch(GOOGLE_CERTS_URL);
  if (!response.ok) {
    throw new Error('Não foi possível obter os certificados públicos do Firebase.');
  }

  const cacheControl = response.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSeconds = maxAgeMatch ? parseInt(maxAgeMatch[1], 10) : 3600;

  cachedCerts = await response.json();
  certsExpiresAt = Date.now() + maxAgeSeconds * 1000;
  return cachedCerts;
}

function decodeBase64Url(str) {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(base64, 'base64');
}

async function verifyFirebaseIdToken(token) {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Formato de token JWT inválido.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(decodeBase64Url(headerB64).toString('utf8'));
  const payload = JSON.parse(decodeBase64Url(payloadB64).toString('utf8'));

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Algoritmo ou chave (kid) inválidos no token.');
  }

  const now = Math.floor(Date.now() / 1000);
  if (payload.exp <= now) {
    throw new Error('Token expirado.');
  }
  if (payload.aud !== FIREBASE_PROJECT_ID) {
    throw new Error(`Audience inválido: ${payload.aud}`);
  }
  if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) {
    throw new Error(`Issuer inválido: ${payload.iss}`);
  }
  if (!payload.sub) {
    throw new Error('UID do usuário ausente no token.');
  }

  const certs = await getGooglePublicCerts();
  const publicCert = certs[header.kid];
  if (!publicCert) {
    throw new Error('Chave pública correspondente não encontrada.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  const isValid = verifier.verify(publicCert, decodeBase64Url(signatureB64));

  if (!isValid) {
    throw new Error('Assinatura do token Firebase inválida.');
  }

  return {
    uid: payload.sub,
    email: payload.email,
    name: payload.name,
  };
}

async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token de autenticação não fornecido.' });
  }

  try {
    const decodedToken = await verifyFirebaseIdToken(token);

    const user = await prisma.user.upsert({
      where: { firebaseUid: decodedToken.uid },
      update: { email: decodedToken.email },
      create: {
        firebaseUid: decodedToken.uid,
        email: decodedToken.email,
        name: decodedToken.name || decodedToken.email.split('@')[0],
        role: 'ADMIN',
      },
    });

    req.user = user;
    next();
  } catch (error) {
    console.error('❌ Erro detalhado no authenticateToken:', error);
    return res.status(403).json({
      error: 'Token inválido ou expirado.',
      details: error.message,
    });
  }
}

module.exports = authenticateToken;