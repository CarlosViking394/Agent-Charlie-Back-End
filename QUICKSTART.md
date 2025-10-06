# Quick Start Guide

Get Agent Charlie Backend up and running in 5 minutes!

## 1. Install Dependencies

```bash
npm install
```

## 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```env
ELEVENLABS_API_KEY=your_key_here
OPENAI_API_KEY=your_key_here
CORS_ORIGIN=http://localhost:19006
```

## 3. Start Server

```bash
npm run dev
```

Server runs at: `http://localhost:3000`

## 4. Test It

```bash
# Health check
curl http://localhost:3000/api/health

# Test voice command
curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "Check stock of blue widgets"}'
```

## 5. Connect Frontend

Update your frontend API URL to:
```
http://localhost:3000/api
```

Or use your IP for mobile devices:
```
http://YOUR_IP:3000/api
```

## API Endpoints

- `POST /api/voice/transcribe` - Speech to text
- `POST /api/voice/synthesize` - Text to speech
- `POST /api/voice/command` - Process text command
- `POST /api/voice/command/audio` - Process audio command
- `GET /api/inventory` - Get inventory items
- `POST /api/inventory` - Create item
- `GET /api/health` - Health check

See [README.md](./README.md) for complete API documentation.

## Troubleshooting

**Server won't start?**
- Check if port 3000 is available
- Verify Node.js version (v18+)

**API key errors?**
- Double-check keys in `.env`
- Restart server after `.env` changes

**Frontend can't connect?**
- Add frontend URL to `CORS_ORIGIN`
- Use IP address instead of localhost for mobile

Need more help? See [SETUP.md](./SETUP.md) for detailed instructions.
