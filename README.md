# Agent Charlie Backend

Backend API for Agent Charlie - AI-powered inventory management system with voice commands.

## Features

- 🎤 **Voice Command Processing** - Natural language inventory control
- 🔊 **Text-to-Speech** - ElevenLabs integration for audio responses
- 🎧 **Speech-to-Text** - OpenAI Whisper API for voice transcription
- 💾 **Audio Caching** - Intelligent caching system for TTS responses
- 📦 **Inventory Management** - RESTful API for inventory operations
- 🚀 **High Performance** - Built with Node.js/Express and TypeScript

## Tech Stack

- **Node.js** with **Express.js**
- **TypeScript** for type safety
- **ElevenLabs API** for text-to-speech
- **OpenAI Whisper API** for speech-to-text
- **Node-Cache** for audio caching
- **Multer** for file uploads
- **Helmet** & **CORS** for security

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- ElevenLabs API key
- OpenAI API key

### Installation

1. Clone the repository:
```bash
cd Agent-Charlie-Back-End
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure your `.env` file:
```env
PORT=3000
NODE_ENV=development

# CORS - Add your frontend URL
CORS_ORIGIN=http://localhost:19006,exp://192.168.1.1:8081

# ElevenLabs API
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM

# OpenAI Whisper API
OPENAI_API_KEY=your_openai_api_key_here

# Audio Cache
AUDIO_CACHE_DIR=./cache/audio
AUDIO_CACHE_TTL=3600000
```

5. Start the development server:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

## API Endpoints

### Health Check

```
GET /api/health
```

Returns server health status and API configuration.

### Voice Commands

#### Transcribe Audio (Speech-to-Text)
```
POST /api/voice/transcribe
Content-Type: multipart/form-data

Body:
- audio: Audio file (mp3, wav, webm, ogg, m4a)
- language: (optional) Language code (e.g., "en")
```

#### Synthesize Speech (Text-to-Speech)
```
POST /api/voice/synthesize
Content-Type: application/json

Body:
{
  "text": "Hello, there are 250 units in stock",
  "voiceId": "21m00Tcm4TlvDq8ikWAM" // optional
}
```

#### Process Text Command
```
POST /api/voice/command
Content-Type: application/json

Body:
{
  "command": "Check stock of blue widgets",
  "userId": "user123", // optional
  "context": {} // optional
}
```

#### Process Audio Command
```
POST /api/voice/command/audio
Content-Type: multipart/form-data

Body:
- audio: Audio file
- userId: (optional) User ID
- context: (optional) JSON context
- language: (optional) Language code
```

#### Get Available Voices
```
GET /api/voice/voices
```

#### Cache Statistics
```
GET /api/voice/cache/stats
```

#### Clear Cache
```
DELETE /api/voice/cache
```

### Inventory Management

#### Get All Items
```
GET /api/inventory
Query params:
- warehouse: Filter by warehouse
- category: Filter by category
- search: Search by name or SKU
```

#### Get Single Item
```
GET /api/inventory/:id
```

#### Create Item
```
POST /api/inventory
Content-Type: application/json

Body:
{
  "sku": "WIDGET-001",
  "name": "Blue Widget",
  "quantity": 250,
  "warehouse": "A",
  "category": "widgets"
}
```

#### Update Item
```
PUT /api/inventory/:id
Content-Type: application/json

Body:
{
  "name": "Blue Widget",
  "quantity": 300,
  "warehouse": "B"
}
```

#### Update Quantity
```
PATCH /api/inventory/:id/quantity
Content-Type: application/json

Body:
{
  "quantity": 50,
  "operation": "add" // "add", "subtract", or "set"
}
```

#### Delete Item
```
DELETE /api/inventory/:id
```

#### Get Statistics
```
GET /api/inventory/stats/summary
```

## Voice Commands

The system recognizes the following voice command patterns:

### Check Stock
- "Check stock of blue widgets"
- "How many units of product SKU 12345?"
- "What's the inventory for red gadgets in warehouse A?"

### Add Item
- "Add 50 units of product SKU 12345 to warehouse B"
- "Create new item blue widget with 100 units"

### Find Product
- "Find product SKU 12345"
- "Where is the blue widget located?"

### Update Quantity
- "Update product SKU 12345 to 200 units"
- "Change quantity of blue widget to 150"

### Generate Report
- "Generate inventory report"
- "Create warehouse summary"

## Project Structure

```
src/
├── server.ts                    # Application entry point
├── types/
│   └── index.ts                # TypeScript interfaces
├── middleware/
│   ├── errorHandler.ts         # Global error handling
│   └── notFoundHandler.ts      # 404 handler
├── routes/
│   ├── voice.routes.ts         # Voice command endpoints
│   ├── inventory.routes.ts     # Inventory endpoints
│   └── health.routes.ts        # Health check
├── services/
│   ├── elevenlabs.service.ts   # ElevenLabs TTS integration
│   ├── whisper.service.ts      # OpenAI Whisper STT integration
│   ├── audioCache.service.ts   # Audio caching system
│   ├── commandParser.service.ts # Voice command parser
│   └── voiceCommand.service.ts # Command processing logic
└── cache/
    └── audio/                  # Cached audio files
```

## Scripts

```bash
# Development
npm run dev          # Start with nodemon

# Production
npm run build        # Compile TypeScript
npm start           # Run compiled code

# Code Quality
npm run lint        # Run ESLint
npm run format      # Format with Prettier
npm test           # Run tests
```

## Audio Caching

The backend implements intelligent audio caching for TTS responses:

- **Memory Cache**: Fast in-memory cache using node-cache
- **File Cache**: Persistent storage for audio files
- **Cache Key**: MD5 hash of text content
- **TTL**: Configurable expiration time (default: 1 hour)
- **Automatic Cleanup**: Expired entries are automatically removed

Benefits:
- Reduces API calls to ElevenLabs
- Faster response times
- Lower costs
- Better user experience

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment | development |
| `CORS_ORIGIN` | Allowed origins | * |
| `ELEVENLABS_API_KEY` | ElevenLabs API key | - |
| `ELEVENLABS_VOICE_ID` | Default voice ID | 21m00Tcm4TlvDq8ikWAM |
| `OPENAI_API_KEY` | OpenAI API key | - |
| `AUDIO_CACHE_DIR` | Cache directory | ./cache/audio |
| `AUDIO_CACHE_TTL` | Cache TTL (ms) | 3600000 |

## Error Handling

The API uses consistent error responses:

```json
{
  "success": false,
  "error": "Error message here"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `413` - Payload Too Large
- `429` - Rate Limit Exceeded
- `500` - Internal Server Error

## Security

- **Helmet**: Security headers
- **CORS**: Cross-origin resource sharing
- **File Upload Limits**: 25MB max for audio files
- **Input Validation**: Request validation
- **Error Sanitization**: No sensitive data in error responses

## Integration with Frontend

The backend is designed to work seamlessly with the Agent Charlie React Native frontend:

1. Configure CORS to allow your frontend origin
2. Frontend uses `/api/voice/command/audio` for voice commands
3. Audio responses are cached and served from `/cache/audio/:key.mp3`
4. Inventory updates are synchronized via REST API

## API Keys Setup

### ElevenLabs
1. Sign up at [elevenlabs.io](https://elevenlabs.io)
2. Get your API key from settings
3. Choose a voice ID or use the default

### OpenAI
1. Sign up at [platform.openai.com](https://platform.openai.com)
2. Create an API key
3. Ensure Whisper API access is enabled

## Contributing

This is a private project. For issues or questions, contact the development team.

## License

Private - All rights reserved
