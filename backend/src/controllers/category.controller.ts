import type { NextFunction, Request, Response } from 'express';
import { listCategories } from '../services/category.service.js';

export async function getCategories(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const categories = await listCategories();
    res.status(200).json({ data: categories });
  } catch (err) {
    next(err);
  }
}
