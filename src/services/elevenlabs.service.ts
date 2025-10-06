import axios from 'axios';
import { TextToSpeechRequest } from '../types';
import { AppError } from '../middleware/errorHandler';

const ELEVENLABS_BASE_URL = 'https://api.elevenlabs.io/v1';

export class ElevenLabsService {
  private apiKey: string;
  private defaultVoiceId: string;

  constructor() {
    this.apiKey = process.env.ELEVENLABS_API_KEY || '';
    this.defaultVoiceId = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';

    if (!this.apiKey) {
      console.warn('⚠️  ElevenLabs API key not configured');
    }
  }

  /**
   * Convert text to speech using ElevenLabs API
   */
  async textToSpeech(request: TextToSpeechRequest): Promise<Buffer> {
    if (!this.apiKey) {
      throw new AppError(500, 'ElevenLabs API key not configured');
    }

    const voiceId = request.voiceId || this.defaultVoiceId;
    const modelId = request.modelId || 'eleven_monolingual_v1';

    try {
      const response = await axios.post(
        `${ELEVENLABS_BASE_URL}/text-to-speech/${voiceId}`,
        {
          text: request.text,
          model_id: modelId,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        },
        {
          headers: {
            'xi-api-key': this.apiKey,
            'Content-Type': 'application/json',
            Accept: 'audio/mpeg',
          },
          responseType: 'arraybuffer',
        }
      );

      return Buffer.from(response.data);
    } catch (error: any) {
      console.error('ElevenLabs API error:', error.response?.data || error.message);

      if (error.response?.status === 401) {
        throw new AppError(401, 'Invalid ElevenLabs API key');
      }

      if (error.response?.status === 429) {
        throw new AppError(429, 'ElevenLabs rate limit exceeded');
      }

      throw new AppError(500, 'Text-to-speech conversion failed');
    }
  }

  /**
   * Get available voices from ElevenLabs
   */
  async getVoices() {
    if (!this.apiKey) {
      throw new AppError(500, 'ElevenLabs API key not configured');
    }

    try {
      const response = await axios.get(`${ELEVENLABS_BASE_URL}/voices`, {
        headers: {
          'xi-api-key': this.apiKey,
        },
      });

      return response.data.voices;
    } catch (error: any) {
      console.error('Failed to fetch voices:', error.message);
      throw new AppError(500, 'Failed to fetch available voices');
    }
  }

  /**
   * Check if the service is configured
   */
  isConfigured(): boolean {
    return !!this.apiKey;
  }
}

export default new ElevenLabsService();
