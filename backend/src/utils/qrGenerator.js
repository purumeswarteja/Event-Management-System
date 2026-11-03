import crypto from 'crypto';
import QRCode from 'qrcode';

/**
 * Generate a cryptographically secure unique ticket token
 */
export function generateTicketToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Hash a ticket token with sha256 to store securely in MongoDB
 */
export function hashTicketToken(token) {
  return crypto.createHash('sha256').update(token.trim()).digest('hex');
}

/**
 * Generate a high quality QR Code as a Data URL
 * @param {string|object} payload
 * @returns {Promise<string>}
 */
export async function generateQrDataUrl(payload) {
  const content = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return QRCode.toDataURL(content, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    margin: 2,
    scale: 8,
    color: {
      dark: '#1e1b4b', // deep indigo
      light: '#ffffff',
    },
  });
}
