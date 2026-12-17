import type { RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/db.js';
import type { Product, ProductFilters } from '../types/index.js';

type ProductRow = Product & RowDataPacket;

const PRODUCT_SELECT_COLUMNS = `
  p.id,
  p.category_id,
  c.name AS category_name,
  p.title,
  p.author,
  p.publisher,
  p.isbn,
  p.description,
  p.price,
  p.stock,
  p.image_url,
  p.is_active,
  p.created_at,
  p.updated_at
`;

const MAX_PRODUCTS_LIMIT = 50;

function escapeLikePattern(value: string): string {
  return value.replace(/[!%_]/g, '!$&');
}

export async function listProducts(filters: ProductFilters): Promise<Product[]> {
  const conditions: string[] = ['p.is_active = 1'];
  const params: Array<string | number> = [];

  if (filters.categoryId !== undefined) {
    conditions.push('p.category_id = ?');
    params.push(filters.categoryId);
  }

  if (filters.q !== undefined && filters.q !== '') {
    const pattern = `%${escapeLikePattern(filters.q)}%`;
    conditions.push(
      `(p.title LIKE ? ESCAPE '!' OR p.author LIKE ? ESCAPE '!' OR p.publisher LIKE ? ESCAPE '!' OR p.isbn LIKE ? ESCAPE '!')`,
    );
    params.push(pattern, pattern, pattern, pattern);
  }

  const sql = `
    SELECT
      ${PRODUCT_SELECT_COLUMNS}
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE ${conditions.join(' AND ')}
    ORDER BY p.id ASC
    LIMIT ?
  `;
  params.push(MAX_PRODUCTS_LIMIT);

  const [rows] = await pool.query<ProductRow[]>(sql, params);
  return rows;
}

export async function getProductById(id: number): Promise<Product | null> {
  const sql = `
    SELECT
      ${PRODUCT_SELECT_COLUMNS}
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.id = ? AND p.is_active = 1
    LIMIT 1
  `;

  const [rows] = await pool.query<ProductRow[]>(sql, [id]);
  return rows[0] ?? null;
}
