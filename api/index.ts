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

// Global Error Handler to override Vercel's default HTML 500 error string
app.use((err: any, req: any, res: any, next: any) => {
  console.error("Global API Error:", err);
  res.status(500).json({ 
    success: false, 
    error: "Internal Server API Error",
    message: err?.message || String(err)
  });
});

// Start the app locally if this file is executed directly
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

// Export the Express API for Vercel
export default function handler(req: any, res: any) {
  return app(req, res);
}
