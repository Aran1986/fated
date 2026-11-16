import express from 'express';
import { apiRouter } from '../server/api/index';
import { initDatabase } from '../server/db/postgres';

const app = express();

// CORS middleware without external dependency
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-user-id');
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
});

// Safe body parsing - skip if serverless runtime already parsed it
app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0) {
    (req as any)._body = true;
  }
  next();
});

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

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

// Mount routers
app.use("/api", apiRouter);
app.use(apiRouter); // fallback

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Global API Error:", err);
  const status = err?.status || err?.statusCode || 500;
  res.status(status).json({
    success: false,
    error: err?.message || "Internal Server API Error"
  });
});

export default function handler(req: any, res: any) {
  return app(req, res);
}
