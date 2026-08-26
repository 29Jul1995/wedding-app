import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { getDatabase } from './server/db/database.js';

import authRoutes from './server/routes/authRoutes.js';
import invitationRoutes from './server/routes/invitationRoutes.js';
import guestBookRoutes from './server/routes/guestBookRoutes.js';
import publicRoutes from './server/routes/publicRoutes.js';
import uploadRoutes from './server/routes/uploadRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Inisialisasi Database SQLite
  try {
    await getDatabase();
    console.log('📦 SQLite database initialized successfully.');
  } catch (err) {
    console.error('Failed to initialize SQLite database:', err);
  }

  // Global Middlewares
  app.use(cors());
  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // Static Uploads Serving
  const uploadDir = path.join(process.cwd(), 'data', 'uploads');
  app.use('/uploads', express.static(uploadDir));

  // API Health Check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'UndanganKu SaaS API',
      database: 'SQLite',
      timestamp: new Date().toISOString()
    });
  });

  // REST API Endpoints
  app.use('/api/auth', authRoutes);
  app.use('/api/invitations', invitationRoutes);
  app.use('/api/guestbook', guestBookRoutes);
  app.use('/api/public', publicRoutes);
  app.use('/api/upload', uploadRoutes);

  // Vite Middleware untuk Development / Static File Serving untuk Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 UndanganKu Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failure:', err);
});
