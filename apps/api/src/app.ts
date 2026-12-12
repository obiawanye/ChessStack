import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import authRoutes from './routes/auth';
import gameRoutes from './routes/games';
import settingsRoutes from './routes/settings';
import analysisRoutes from './routes/analysis.routes';
import { errorMiddleware } from './middleware/error.middleware';

const app = express();

app.set('trust proxy', process.env.NODE_ENV === 'production' ? 1 : false);

// Security middleware
app.use(helmet());

// Cross-origin resource sharing
app.use(
  cors({
    origin: (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    credentials: true,
  }),
);

// Request logging
app.use(pinoHttp());

// Request body parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/games', gameRoutes);
app.use('/api/v1/settings', settingsRoutes);
app.use('/api/v1/analysis', analysisRoutes);

// Health check
app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'ChessStack API',
    timestamp: new Date().toISOString(),
  });
});

app.use((_request, response) => {
  response.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'Endpoint not found.' },
  });
});

app.use(errorMiddleware);

export default app;
