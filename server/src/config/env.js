import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/opspulse',
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  serveClient: process.env.SERVE_CLIENT === 'true',
  autoSeedIfEmpty: process.env.AUTO_SEED_IF_EMPTY === 'true',
};
