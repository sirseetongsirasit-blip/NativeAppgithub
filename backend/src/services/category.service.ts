import type { RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/db.js';
import type { Category } from '../types/index.js';

type CategoryRow = Category & RowDataPacket;

export async function listCategories(): Promise<Category[]> {
  const [rows] = await pool.query<CategoryRow[]>(
    `SELECT
       id,
       name,
       slug,
       created_at
     FROM categories
     ORDER BY id ASC`,
  );
  return rows;
}
