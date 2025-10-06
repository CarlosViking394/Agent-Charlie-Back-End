import { Router, Request, Response } from 'express';
import elevenlabsService from '../services/elevenlabs.service';
import whisperService from '../services/whisper.service';

const router = Router();

/**
 * GET /api/health
 * Health check endpoint
 */
router.get('/', (_req: Request, res: Response) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: {
      elevenlabs: elevenlabsService.isConfigured(),
      whisper: whisperService.isConfigured(),
    },
  });
});

export default router;
