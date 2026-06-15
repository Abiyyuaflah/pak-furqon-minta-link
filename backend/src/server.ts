import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import pageRoutes from './routes/pages';
import serviceRoutes from './routes/services';
import projectRoutes from './routes/projects';
import contactRoutes from './routes/contact';
import configRoutes from './routes/config';
import userRoutes from './routes/users';
import uploadRoutes from './routes/upload';
import mediaRoutes from './routes/media';
import partnerRoutes from './routes/partners';
import contentRoutes from './routes/content';
import analyticsRoutes from './routes/analytics';
import galleryRoutes from './routes/gallery';
import articleRoutes from './routes/articles';
import publicArticlesRoutes from './routes/publicArticles';
import categoryRoutes from './routes/categories';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));
const allowedOrigins = process.env.CLIENT_URL?.split(',') || [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  'http://127.0.0.1:3000'
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`CORS blocked for origin: ${origin}`);
      callback(new Error('CORS: Origin not allowed'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

const BASE_URL = process.env.BASE_URL || 'http://localhost:3001';

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/pages', pageRoutes);
app.use('/api/v1/services', serviceRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/contact', contactRoutes);
app.use('/api/v1/config', configRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/upload', uploadRoutes);
app.use('/api/v1/media', mediaRoutes);
app.use('/api/v1/partners', partnerRoutes);
app.use('/api/v1/content', contentRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/gallery', galleryRoutes);
app.use('/api/v1/articles/public', publicArticlesRoutes);
app.use('/api/v1/articles', articleRoutes);
app.use('/api/v1/categories', categoryRoutes);

app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Global Error Handler:', err.message);
  if (err.stack) console.error(err.stack);
  
  const status = err.message.startsWith('CORS:') ? 403 : 500;
  res.status(status).json({ 
    error: err.message || 'Something went wrong!',
    path: req.path
  });
});

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on ${BASE_URL}/api/v1`);
});

// Handle graceful shutdown for nodemon
process.once('SIGUSR2', () => {
  server.close(() => {
    process.kill(process.pid, 'SIGUSR2');
  });
});

process.on('SIGINT', () => {
  server.close(() => {
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  server.close(() => {
    process.exit(0);
  });
});

export { app };
