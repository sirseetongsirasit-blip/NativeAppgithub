import fs from 'node:fs';
import mysql, { type PoolOptions, type SslOptions } from 'mysql2/promise';
import { env } from './env.js';

function buildSslOptions(): SslOptions | undefined {
  if (!env.db.ssl) {
    return undefined;
  }

  // WARNING: In production on real networks, set DB_SSL_REJECT_UNAUTHORIZED=true together with DB_SSL_CA_PATH.
  if (env.db.sslCaPath) {
    return {
      ca: fs.readFileSync(env.db.sslCaPath, 'utf8'),
      rejectUnauthorized: true,
    };
  }

  return {
    rejectUnauthorized: env.db.sslRejectUnauthorized,
  };
}

const sslOptions = buildSslOptions();

const poolOptions: PoolOptions = {
  host: env.db.host,
  port: env.db.port,
  database: env.db.name,
  user: env.db.user,
  password: env.db.password,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  ...(sslOptions ? { ssl: sslOptions } : {}),
};

export const pool = mysql.createPool(poolOptions);
