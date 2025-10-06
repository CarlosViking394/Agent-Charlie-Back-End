import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Import routes
import voiceRoutes from './routes/voice.routes';
import inventoryRoutes from './routes/inventory.routes';
import healthRoutes from './routes/health.routes';

// Import middleware
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFoundHandler';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Create cache directory if it doesn't exist
const cacheDir = process.env.AUDIO_CACHE_DIR || './cache/audio';
if (!fs.existsSync(cacheDir)) {
  fs.mkdirSync(cacheDir, { recursive: true });
}

// Middleware
app.use(helmet());
app.use(compression());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN?.split(',') || '*',
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/inventory', inventoryRoutes);

// Serve static files (cached audio)
app.use('/cache/audio', express.static(path.join(__dirname, '../cache/audio')));

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Agent Charlie Backend running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🎤 Voice API endpoints available at /api/voice`);
  console.log(`📦 Inventory API endpoints available at /api/inventory`);
});

export default app;
