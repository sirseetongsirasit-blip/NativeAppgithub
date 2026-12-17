import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../middlewares/errorHandler.js';
import { getProductById, listProducts } from '../services/product.service.js';

const MAX_SEARCH_QUERY_LENGTH = 100;

function parsePositiveInt(raw: string, fieldName: string): number {
  if (!/^\d+$/.test(raw)) {
    throw new AppError(400, `${fieldName} must be a positive integer`);
  }
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new AppError(400, `${fieldName} must be a positive integer`);
  }
  return value;
}

export async function getProducts(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const rawQ = req.query.q;
    let q: string | undefined;

    if (rawQ !== undefined) {
      if (typeof rawQ !== 'string') {
        throw new AppError(400, 'q must be a string');
      }
      const trimmed = rawQ.trim();
      if (trimmed.length > MAX_SEARCH_QUERY_LENGTH) {
        throw new AppError(
          400,
          `q must be ${MAX_SEARCH_QUERY_LENGTH} characters or fewer`,
        );
      }
      if (trimmed.length > 0) {
        q = trimmed;
      }
    }

    const rawCategoryId = req.query.category_id;
    let categoryId: number | undefined;

    if (rawCategoryId !== undefined) {
      if (typeof rawCategoryId !== 'string') {
        throw new AppError(400, 'category_id must be a positive integer');
      }
      const trimmedCategoryId = rawCategoryId.trim();
      if (trimmedCategoryId.length > 0) {
        categoryId = parsePositiveInt(trimmedCategoryId, 'category_id');
      }
    }

    const products = await listProducts({ q, categoryId });
    res.status(200).json({ data: products });
  } catch (err) {
    next(err);
  }
}

export async function getProductDetail(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const rawId = req.params.id;
    if (typeof rawId !== 'string') {
      throw new AppError(400, 'id must be a positive integer');
    }

    const id = parsePositiveInt(rawId, 'id');
    const product = await getProductById(id);

    if (!product) {
      throw new AppError(404, 'Product not found');
    }

    res.status(200).json({ data: product });
  } catch (err) {
    next(err);
  }
}
