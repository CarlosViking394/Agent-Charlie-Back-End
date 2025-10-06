import axios from 'axios';
import FormData from 'form-data';
import { SpeechToTextRequest } from '../types';
import { AppError } from '../middleware/errorHandler';

const OPENAI_BASE_URL = 'https://api.openai.com/v1';

export class WhisperService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY || '';

    if (!this.apiKey) {
      console.warn('⚠️  OpenAI API key not configured');
    }
  }

  /**
   * Convert speech to text using OpenAI Whisper API
   */
  async speechToText(request: SpeechToTextRequest): Promise<string> {
    if (!this.apiKey) {
      throw new AppError(500, 'OpenAI API key not configured');
    }

    const formData = new FormData();
    formData.append('file', request.audioFile.buffer, {
      filename: request.audioFile.originalname,
      contentType: request.audioFile.mimetype,
    });
    formData.append('model', 'whisper-1');

    if (request.language) {
      formData.append('language', request.language);
    }

    try {
      const response = await axios.post(
        `${OPENAI_BASE_URL}/audio/transcriptions`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            ...formData.getHeaders(),
          },
        }
      );

      return response.data.text;
    } catch (error: any) {
      console.error('Whisper API error:', error.response?.data || error.message);

      if (error.response?.status === 401) {
        throw new AppError(401, 'Invalid OpenAI API key');
      }

      if (error.response?.status === 429) {
        throw new AppError(429, 'OpenAI rate limit exceeded');
      }

      if (error.response?.status === 413) {
        throw new AppError(413, 'Audio file too large (max 25MB)');
      }

      throw new AppError(500, 'Speech-to-text conversion failed');
    }
  }

  /**
   * Check if the service is configured
   */
  isConfigured(): boolean {
    return !!this.apiKey;
  }
}

export default new WhisperService();
