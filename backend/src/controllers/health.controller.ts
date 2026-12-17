import type { Request, Response } from 'express';
import { pool } from '../config/db.js';

export async function getHealth(_req: Request, res: Response): Promise<void> {
  try {
    await pool.query('SELECT 1 AS ok');
    res.status(200).json({
      status: 'ok',
      database: 'connected',
    });
  } catch (err) {
    console.error('Database healthcheck failed:', err);
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
    });
  }
}
