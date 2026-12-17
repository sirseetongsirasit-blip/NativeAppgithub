import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { categoryRouter } from './routes/category.routes.js';
import { healthRouter } from './routes/health.routes.js';
import { productRouter } from './routes/product.routes.js';

const app = express();

const rawOrigins = env.corsOrigin.trim();
const allowedOrigins = rawOrigins
  .split(',')
  .map((item) => item.trim())
  .filter((item) => item.length > 0);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (rawOrigins === '*' || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
  }),
);
app.use(express.json({ limit: '1mb' }));

app.use('/api/health', healthRouter);
app.use('/api/categories', categoryRouter);
app.use('/api/products', productRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
