# Agent Charlie Backend - Setup Guide

Complete setup guide for the Agent Charlie backend server.

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Server
PORT=3000
NODE_ENV=development

# CORS - Add your frontend URLs (comma-separated)
CORS_ORIGIN=http://localhost:19006,exp://192.168.1.1:8081

# ElevenLabs API (Required for TTS)
ELEVENLABS_API_KEY=sk_xxxxxxxxxxxxxxxxxxxxx
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM

# OpenAI API (Required for STT)
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxx

# Audio Cache
AUDIO_CACHE_DIR=./cache/audio
AUDIO_CACHE_TTL=3600000
```

### 3. Start Development Server

```bash
npm run dev
```

The server will be available at `http://localhost:3000`

## API Keys Setup

### ElevenLabs (Text-to-Speech)

1. **Sign up** at [elevenlabs.io](https://elevenlabs.io)
2. **Navigate** to your profile settings
3. **Copy** your API key
4. **Add** to `.env` as `ELEVENLABS_API_KEY`

**Voice ID Options:**
- Use default: `21m00Tcm4TlvDq8ikWAM` (Rachel)
- Get available voices: `GET /api/voice/voices`
- Choose your preferred voice and update `ELEVENLABS_VOICE_ID`

### OpenAI (Speech-to-Text with Whisper)

1. **Sign up** at [platform.openai.com](https://platform.openai.com)
2. **Create** an API key in settings
3. **Ensure** Whisper API access is enabled
4. **Add** to `.env` as `OPENAI_API_KEY`

**Note:** Whisper API supports audio files up to 25MB.

## Testing the Setup

### 1. Health Check

```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "services": {
    "elevenlabs": true,
    "whisper": true
  }
}
```

### 2. Test Text-to-Speech

```bash
curl -X POST http://localhost:3000/api/voice/synthesize \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello, this is a test"}' \
  --output test.mp3
```

Play `test.mp3` to verify audio generation.

### 3. Test Voice Command

```bash
curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "Check stock of blue widgets"}'
```

Expected response:
```json
{
  "success": true,
  "action": "check_stock",
  "message": "There are 250 units of blue widgets in stock.",
  "audioUrl": "/cache/audio/xxxxx.mp3"
}
```

### 4. Test Inventory API

```bash
# Get all items
curl http://localhost:3000/api/inventory

# Get statistics
curl http://localhost:3000/api/inventory/stats/summary
```

## Frontend Integration

### Update Frontend API Configuration

In your React Native frontend, update the API base URL:

```typescript
// lib/api.ts or similar
const API_BASE_URL = 'http://localhost:3000/api';
// For physical device: 'http://YOUR_IP:3000/api'
```

### CORS Configuration

Add your frontend URL to `.env`:

```env
# For Expo web
CORS_ORIGIN=http://localhost:19006

# For Expo development (find your IP with `ipconfig` or `ifconfig`)
CORS_ORIGIN=http://localhost:19006,exp://192.168.1.100:8081

# For production
CORS_ORIGIN=https://your-production-domain.com
```

### Network Configuration

**Local Development:**
- Use `http://localhost:3000` from web browser
- Use `http://YOUR_COMPUTER_IP:3000` from physical device

**Find your IP:**
```bash
# macOS/Linux
ifconfig | grep "inet "

# Windows
ipconfig
```

## Directory Structure

After setup, your directory should look like:

```
Agent-Charlie-Back-End/
├── node_modules/
├── src/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── types/
│   └── server.ts
├── cache/
│   └── audio/              # Created automatically
├── dist/                   # Created after build
├── .env                    # Your configuration
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

## Development Workflow

### 1. Running the Server

```bash
# Development (with auto-reload)
npm run dev

# Production build
npm run build
npm start
```

### 2. Code Quality

```bash
# Lint code
npm run lint

# Format code
npm run format
```

### 3. Testing Endpoints

Use tools like:
- **Postman** - GUI for API testing
- **curl** - Command line testing
- **Thunder Client** - VS Code extension
- **Insomnia** - API client

## Common Issues

### Issue: "ElevenLabs API key not configured"

**Solution:**
- Ensure `ELEVENLABS_API_KEY` is set in `.env`
- Restart the server after updating `.env`

### Issue: "OpenAI rate limit exceeded"

**Solution:**
- Check your OpenAI usage quota
- Implement rate limiting on frontend
- Consider upgrading OpenAI plan

### Issue: CORS errors from frontend

**Solution:**
- Add frontend URL to `CORS_ORIGIN` in `.env`
- Ensure URL format is correct (no trailing slash)
- Restart server after changes

### Issue: Audio files not caching

**Solution:**
- Check `AUDIO_CACHE_DIR` path is writable
- Verify disk space available
- Check server logs for errors

### Issue: Cannot connect from mobile device

**Solution:**
- Use your computer's IP instead of localhost
- Ensure both devices are on same network
- Check firewall settings
- Verify port 3000 is not blocked

## Production Deployment

### Environment Variables

Set these in your production environment:

```env
NODE_ENV=production
PORT=3000
CORS_ORIGIN=https://your-domain.com
ELEVENLABS_API_KEY=your_production_key
OPENAI_API_KEY=your_production_key
```

### Build and Run

```bash
npm run build
npm start
```

### Recommended Setup

- **Reverse Proxy**: Use Nginx or Apache
- **Process Manager**: Use PM2 or systemd
- **HTTPS**: Use Let's Encrypt for SSL
- **Monitoring**: Set up logging and monitoring
- **Database**: Replace mock data with real database (PostgreSQL, MongoDB, etc.)

### PM2 Example

```bash
# Install PM2
npm install -g pm2

# Start server
pm2 start dist/server.js --name agent-charlie-backend

# Auto-restart on server reboot
pm2 startup
pm2 save
```

## Database Integration (Future)

The current implementation uses in-memory mock data. To integrate a real database:

1. Choose database (PostgreSQL, MongoDB, etc.)
2. Install database driver
3. Update `src/routes/inventory.routes.ts`
4. Create database models
5. Add migration system

## Security Considerations

- Keep API keys in `.env`, never commit them
- Use environment variables in production
- Implement rate limiting for production
- Add authentication/authorization
- Validate all inputs
- Sanitize error messages
- Use HTTPS in production
- Keep dependencies updated

## Support

For issues or questions:
- Check logs: Server console output
- Review API documentation in README.md
- Test with curl or Postman
- Verify environment configuration

## Next Steps

1. ✅ Setup complete
2. Test all API endpoints
3. Integrate with frontend
4. Replace mock data with real database
5. Add authentication
6. Deploy to production
7. Set up monitoring and logging

Happy coding! 🚀
