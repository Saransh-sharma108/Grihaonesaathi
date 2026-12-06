import dotenv from 'dotenv';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET || (nodeEnv === 'production' ? '' : crypto.randomBytes(32).toString('hex'));
const refreshSecret = process.env.REFRESH_TOKEN_SECRET || (nodeEnv === 'production' ? '' : crypto.randomBytes(32).toString('hex'));
const port = parseInt(process.env.PORT || '5000', 10);
const publicApiUrl = (process.env.API_PUBLIC_URL || (nodeEnv === 'production' ? '' : `http://localhost:${port}`)).replace(/\/+$/, '');

export const config = {
  port,
  nodeEnv,
  apiVersion: process.env.API_VERSION || 'v1',
  publicApiUrl,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  jwt: {
    secret: jwtSecret,
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshSecret,
    refreshExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
  },
  encryptionKey: process.env.ENCRYPTION_KEY || '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
  db: {
    type: process.env.DB_TYPE || 'sqlite',
    file: process.env.DB_FILE || './griha_saathi.sqlite',
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    callbackUrl: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/v1/auth/google/callback',
  },
  email: {
    smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
    smtpPort: parseInt(process.env.SMTP_PORT || '587', 10),
    smtpSecure: process.env.SMTP_SECURE === 'true',
    smtpUser: process.env.SMTP_USER || '',
    smtpPass: process.env.SMTP_PASS || '',
    fromEmail: process.env.FROM_EMAIL || 'Griha Saathi <no-reply@grihasaathi.com>',
  },
  ai: {
    apiKey: process.env.AI_API_KEY || '',
    baseUrl: process.env.AI_BASE_URL || 'https://api.openai.com/v1',
    model: process.env.AI_MODEL || 'gpt-4o-mini',
    timeoutMs: parseInt(process.env.AI_TIMEOUT_MS || '20000', 10),
  },
  partners: {
    ninetyNineAcresApiKey: process.env.NINETY_NINE_ACRES_API_KEY || '',
    ninetyNineAcresFeedUrl: process.env.NINETY_NINE_ACRES_FEED_URL || '',
    magicbricksApiKey: process.env.MAGICBRICKS_API_KEY || '',
    magicbricksFeedUrl: process.env.MAGICBRICKS_FEED_URL || '',
    housingPartnerToken: process.env.HOUSING_PARTNER_TOKEN || '',
    housingFeedUrl: process.env.HOUSING_FEED_URL || '',
    squareyardsApiKey: process.env.SQUAREYARDS_API_KEY || '',
    squareyardsFeedUrl: process.env.SQUAREYARDS_FEED_URL || '',
    nestawayApiKey: process.env.NESTAWAY_API_KEY || '',
    nestawayFeedUrl: process.env.NESTAWAY_FEED_URL || '',
    makaanPartnerToken: process.env.MAKAAN_PARTNER_TOKEN || '',
    makaanFeedUrl: process.env.MAKAAN_FEED_URL || '',
    realestateindiaApiKey: process.env.REALESTATEINDIA_API_KEY || '',
    realestateindiaFeedUrl: process.env.REALESTATEINDIA_FEED_URL || '',
    commonfloorApiKey: process.env.COMMONFLOOR_API_KEY || '',
    commonfloorFeedUrl: process.env.COMMONFLOOR_FEED_URL || '',
    proptigerPartnerToken: process.env.PROPTIGER_PARTNER_TOKEN || '',
    proptigerFeedUrl: process.env.PROPTIGER_FEED_URL || '',
    dataGovInApiKey: process.env.DATA_GOV_IN_API_KEY || '',
  },
};

if (config.nodeEnv === 'production') {
  if (!config.publicApiUrl || !config.publicApiUrl.startsWith('https://')) {
    throw new Error('Production configuration requires an HTTPS API_PUBLIC_URL for uploaded property photos.');
  }

  const insecureSecrets = new Set([
    'griha_saathi_dev_jwt_secret_change_in_production_min32chars',
    'griha_saathi_dev_refresh_secret_min32chars_long',
    '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
  ]);
  const invalidSecrets = [
    ['JWT_SECRET', config.jwt.secret, 32],
    ['REFRESH_TOKEN_SECRET', config.jwt.refreshSecret, 32],
    ['ENCRYPTION_KEY', config.encryptionKey, 64],
  ].filter(([name, value, minimumLength]) =>
    !value || value.length < minimumLength || insecureSecrets.has(value)
  );

  if (invalidSecrets.length) {
    throw new Error(`Production configuration requires strong values for: ${invalidSecrets.map(([name]) => name).join(', ')}`);
  }
}

if (config.db.type !== 'sqlite') {
  throw new Error(`DB_TYPE=${config.db.type} is not supported. This backend currently supports SQLite only.`);
}

export default config;

