import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import voiceCommandService from '../services/voiceCommand.service';
import whisperService from '../services/whisper.service';
import elevenlabsService from '../services/elevenlabs.service';
import audioCacheService from '../services/audioCache.service';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// Configure multer for audio file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit (Whisper API limit)
  },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = [
      'audio/mpeg',
      'audio/mp3',
      'audio/wav',
      'audio/webm',
      'audio/ogg',
      'audio/m4a',
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError(400, 'Invalid file type. Only audio files are allowed.'));
    }
  },
});

/**
 * POST /api/voice/transcribe
 * Convert speech to text using Whisper API
 */
router.post(
  '/transcribe',
  upload.single('audio'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw new AppError(400, 'No audio file provided');
      }

      const transcription = await whisperService.speechToText({
        audioFile: req.file,
        language: req.body.language,
      });

      res.json({
        success: true,
        data: {
          text: transcription,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/voice/synthesize
 * Convert text to speech using ElevenLabs API
 */
router.post('/synthesize', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { text, voiceId } = req.body;

    if (!text) {
      throw new AppError(400, 'Text is required');
    }

    // Check cache first
    const cacheKey = audioCacheService.generatePublicKey(text);
    const { buffer, fromCache } = await audioCacheService.getOrSet(
      text,
      () => elevenlabsService.textToSpeech({ text, voiceId })
    );

    res.set({
      'Content-Type': 'audio/mpeg',
      'X-Cache-Hit': fromCache ? 'true' : 'false',
    });

    res.send(buffer);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/voice/command
 * Process voice command (text-based)
 */
router.post('/command', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { command, userId, context } = req.body;

    if (!command) {
      throw new AppError(400, 'Command is required');
    }

    const response = await voiceCommandService.processCommand({
      command,
      userId,
      context,
    });

    res.json(response);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/voice/command/audio
 * Process voice command from audio file
 */
router.post(
  '/command/audio',
  upload.single('audio'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        throw new AppError(400, 'No audio file provided');
      }

      // Transcribe audio to text
      const command = await whisperService.speechToText({
        audioFile: req.file,
        language: req.body.language,
      });

      // Process command
      const response = await voiceCommandService.processCommand({
        command,
        userId: req.body.userId,
        context: req.body.context ? JSON.parse(req.body.context) : undefined,
      });

      res.json({
        ...response,
        transcription: command,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/voice/voices
 * Get available ElevenLabs voices
 */
router.get('/voices', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const voices = await elevenlabsService.getVoices();

    res.json({
      success: true,
      data: voices,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/voice/cache/stats
 * Get audio cache statistics
 */
router.get('/cache/stats', (req: Request, res: Response) => {
  const stats = audioCacheService.getStats();

  res.json({
    success: true,
    data: stats,
  });
});

/**
 * DELETE /api/voice/cache
 * Clear audio cache
 */
router.delete('/cache', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await audioCacheService.clearAll();

    res.json({
      success: true,
      message: 'Cache cleared successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;
