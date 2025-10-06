import NodeCache from 'node-cache';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { AudioCacheEntry } from '../types';

export class AudioCacheService {
  private cache: NodeCache;
  private cacheDir: string;
  private ttl: number;

  constructor() {
    this.ttl = parseInt(process.env.AUDIO_CACHE_TTL || '3600000') / 1000; // Convert to seconds
    this.cache = new NodeCache({ stdTTL: this.ttl, checkperiod: 600 });
    this.cacheDir = process.env.AUDIO_CACHE_DIR || './cache/audio';

    // Ensure cache directory exists
    this.initCacheDirectory();
  }

  private async initCacheDirectory() {
    try {
      await fs.mkdir(this.cacheDir, { recursive: true });
    } catch (error) {
      console.error('Failed to create cache directory:', error);
    }
  }

  /**
   * Generate cache key from text
   */
  private generateKey(text: string, prefix: string = 'tts'): string {
    const hash = crypto.createHash('md5').update(text).digest('hex');
    return `${prefix}_${hash}`;
  }

  /**
   * Get cached audio buffer
   */
  async get(key: string): Promise<Buffer | null> {
    // Try memory cache first
    const cached = this.cache.get<AudioCacheEntry>(key);
    if (cached) {
      return cached.audioBuffer;
    }

    // Try file cache
    const filePath = path.join(this.cacheDir, `${key}.mp3`);
    try {
      const buffer = await fs.readFile(filePath);
      // Restore to memory cache
      this.cache.set(key, {
        key,
        audioBuffer: buffer,
        mimeType: 'audio/mpeg',
        timestamp: Date.now(),
      });
      return buffer;
    } catch (error) {
      return null;
    }
  }

  /**
   * Store audio buffer in cache
   */
  async set(key: string, audioBuffer: Buffer, mimeType: string = 'audio/mpeg'): Promise<void> {
    const entry: AudioCacheEntry = {
      key,
      audioBuffer,
      mimeType,
      timestamp: Date.now(),
    };

    // Store in memory cache
    this.cache.set(key, entry);

    // Store in file cache
    const filePath = path.join(this.cacheDir, `${key}.mp3`);
    try {
      await fs.writeFile(filePath, audioBuffer);
    } catch (error) {
      console.error('Failed to write to file cache:', error);
    }
  }

  /**
   * Get or generate cached audio for TTS
   */
  async getOrSet(text: string, generator: () => Promise<Buffer>): Promise<{ buffer: Buffer; fromCache: boolean }> {
    const key = this.generateKey(text);
    const cached = await this.get(key);

    if (cached) {
      return { buffer: cached, fromCache: true };
    }

    const buffer = await generator();
    await this.set(key, buffer);
    return { buffer, fromCache: false };
  }

  /**
   * Get file path for cached audio
   */
  getCacheFilePath(key: string): string {
    return path.join(this.cacheDir, `${key}.mp3`);
  }

  /**
   * Generate cache key for public access
   */
  generatePublicKey(text: string): string {
    return this.generateKey(text);
  }

  /**
   * Clear all cache
   */
  async clearAll(): Promise<void> {
    this.cache.flushAll();

    try {
      const files = await fs.readdir(this.cacheDir);
      await Promise.all(
        files.map(file => fs.unlink(path.join(this.cacheDir, file)))
      );
    } catch (error) {
      console.error('Failed to clear file cache:', error);
    }
  }

  /**
   * Get cache statistics
   */
  getStats() {
    return {
      keys: this.cache.keys().length,
      hits: this.cache.getStats().hits,
      misses: this.cache.getStats().misses,
      ttl: this.ttl,
    };
  }
}

export default new AudioCacheService();
