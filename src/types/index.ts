export interface VoiceCommandRequest {
  command: string;
  userId?: string;
  context?: Record<string, any>;
}

export interface VoiceCommandResponse {
  success: boolean;
  action: string;
  data?: any;
  message?: string;
  audioUrl?: string;
}

export interface TextToSpeechRequest {
  text: string;
  voiceId?: string;
  modelId?: string;
}

export interface SpeechToTextRequest {
  audioFile: Express.Multer.File;
  language?: string;
}

export interface AudioCacheEntry {
  key: string;
  audioBuffer: Buffer;
  mimeType: string;
  timestamp: number;
}

export interface CommandParseResult {
  action: 'check_stock' | 'add_item' | 'find_product' | 'generate_report' | 'update_quantity' | 'unknown';
  parameters: Record<string, any>;
  confidence: number;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  quantity: number;
  warehouse?: string;
  category?: string;
  lastUpdated: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
