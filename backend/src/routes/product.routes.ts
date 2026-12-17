import { Router } from 'express';
import {
  getProductDetail,
  getProducts,
} from '../controllers/product.controller.js';

export const productRouter = Router();

productRouter.get('/', getProducts);
productRouter.get('/:id', getProductDetail);
