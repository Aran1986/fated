import express from 'express';
import { apiRouter } from '../server/api/index';
import { initDatabase } from '../server/db/postgres';

const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

let isDbInitialized = false;

app.use(async (req, res, next) => {
  if (!isDbInitialized) {
    try {
      await initDatabase();
      isDbInitialized = true;
    } catch (e) {
      console.error("Vercel DB init failed", e);
    }
  }
  next();
});

// Since Vercel might pass the URL with `/api/` or strip it, we mount it directly, but also under /api just in case.
app.use("/api", apiRouter);

// Fallback for Vercel stripping /api prefix
app.use(apiRouter);

export default app;
