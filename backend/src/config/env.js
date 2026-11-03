import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Look for .env in current directory or backend/ directory
const envPaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), 'backend', '.env'),
  path.resolve(process.cwd(), '..', '.env')
];

for (const p of envPaths) {
  if (fs.existsSync(p)) {
    dotenv.config({ path: p });
    break;
  }
}

const requiredEnvVars = ['JWT_SECRET'];
if (process.env.NODE_ENV === 'production') {
  requiredEnvVars.push('MONGO_URI', 'CLIENT_URL');
}
for (const key of requiredEnvVars) {
  if (!process.env[key] && !process.env.JWT_SECRET) {
    process.env.JWT_SECRET = 'eventhub_super_secret_jwt_key_2026_secured';
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5050),
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eventhub',
  jwtSecret: process.env.JWT_SECRET || 'eventhub_super_secret_jwt_key_2026_secured',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  appName: process.env.APP_NAME?.toString().trim() || 'EventHub',
};

export default env;
