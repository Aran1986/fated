import express from 'express';
import cors from 'cors';
import { apiRouter } from '../server/api/index';
import { initDatabase } from '../server/db/postgres';

const app = express();

// Add CORS just in case
app.use(cors({
    origin: '*', 
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id']
}));

// Safe body parsing - skip if Vercel already parsed it
app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0) {
    req._body = true; // Tell express.json() we already have the body
  }
  next();
});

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

// Mount routers
app.use("/api", apiRouter);
app.use(apiRouter); // fallback

// Global Error Handler
app.use((err: any, req: any, res: any, next: any) => {
  console.error("Global API Error:", err);
  res.status(500).json({ 
    success: false, 
    error: "Internal Server API Error",
    message: err?.message || String(err)
  });
});

export default function handler(req: any, res: any) {
  return app(req, res);
}


