# Agent Charlie Backend - Project Overview

## 📋 Summary

A complete Node.js/Express backend for Agent Charlie, featuring:
- ✅ ElevenLabs text-to-speech integration
- ✅ OpenAI Whisper speech-to-text integration
- ✅ Intelligent audio caching system
- ✅ Voice command processing with NLP
- ✅ RESTful inventory management API
- ✅ Full TypeScript implementation

## 🏗️ Architecture

```
Agent Charlie Backend
│
├── Voice Processing Layer
│   ├── Speech-to-Text (Whisper API)
│   ├── Text-to-Speech (ElevenLabs API)
│   └── Audio Cache (Memory + File)
│
├── Business Logic Layer
│   ├── Command Parser (NLP)
│   ├── Voice Command Handler
│   └── Inventory Manager
│
└── API Layer
    ├── Voice Routes
    ├── Inventory Routes
    └── Health Check
```

## 📂 Project Structure

```
Agent-Charlie-Back-End/
├── src/
│   ├── server.ts                    # Application entry point
│   │
│   ├── middleware/
│   │   ├── errorHandler.ts          # Global error handling
│   │   └── notFoundHandler.ts       # 404 handler
│   │
│   ├── routes/
│   │   ├── voice.routes.ts          # Voice command endpoints
│   │   ├── inventory.routes.ts      # Inventory CRUD endpoints
│   │   └── health.routes.ts         # Health check
│   │
│   ├── services/
│   │   ├── elevenlabs.service.ts    # ElevenLabs TTS integration
│   │   ├── whisper.service.ts       # OpenAI Whisper STT
│   │   ├── audioCache.service.ts    # Audio caching (memory + file)
│   │   ├── commandParser.service.ts # NLP command parser
│   │   └── voiceCommand.service.ts  # Command processing logic
│   │
│   └── types/
│       └── index.ts                 # TypeScript interfaces
│
├── cache/
│   └── audio/                       # Cached audio files
│
├── Configuration Files
│   ├── .env.example                 # Environment template
│   ├── .gitignore
│   ├── tsconfig.json                # TypeScript config
│   ├── nodemon.json                 # Dev server config
│   ├── .eslintrc.json              # Linting rules
│   └── .prettierrc                 # Code formatting
│
├── Documentation
│   ├── README.md                    # Main documentation
│   ├── SETUP.md                     # Detailed setup guide
│   ├── QUICKSTART.md               # Quick start (5 min)
│   ├── API_EXAMPLES.md             # API usage examples
│   └── PROJECT_OVERVIEW.md         # This file
│
└── package.json                     # Dependencies & scripts
```

## 🔌 API Endpoints

### Voice Processing

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/voice/transcribe` | Convert audio to text (Whisper) |
| POST | `/api/voice/synthesize` | Convert text to audio (ElevenLabs) |
| POST | `/api/voice/command` | Process text command |
| POST | `/api/voice/command/audio` | Process audio command |
| GET | `/api/voice/voices` | Get available voices |
| GET | `/api/voice/cache/stats` | Cache statistics |
| DELETE | `/api/voice/cache` | Clear audio cache |

### Inventory Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/inventory` | Get all items (with filters) |
| GET | `/api/inventory/:id` | Get single item |
| POST | `/api/inventory` | Create new item |
| PUT | `/api/inventory/:id` | Update item |
| PATCH | `/api/inventory/:id/quantity` | Update quantity only |
| DELETE | `/api/inventory/:id` | Delete item |
| GET | `/api/inventory/stats/summary` | Get statistics |

### System

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check & service status |

## 🎤 Supported Voice Commands

The command parser recognizes these patterns:

### 1. Check Stock
- "Check stock of blue widgets"
- "How many units of product SKU 12345?"
- "What's the inventory for red gadgets in warehouse A?"

### 2. Add Item
- "Add 50 units of product SKU 12345 to warehouse B"
- "Create new item blue widget with 100 units"

### 3. Find Product
- "Find product SKU 12345"
- "Where is the blue widget located?"

### 4. Update Quantity
- "Update product SKU 12345 to 200 units"
- "Change quantity of blue widget to 150"

### 5. Generate Report
- "Generate inventory report"
- "Create warehouse summary"

## 🔧 Technologies

### Core
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type safety

### APIs
- **ElevenLabs API** - Text-to-speech
- **OpenAI Whisper API** - Speech-to-text

### Utilities
- **Axios** - HTTP client
- **Multer** - File uploads
- **Node-Cache** - Memory caching
- **Form-Data** - Multipart forms
- **UUID** - Unique IDs

### Development
- **Nodemon** - Auto-reload
- **ts-node** - TypeScript execution
- **ESLint** - Code linting
- **Prettier** - Code formatting

### Security
- **Helmet** - Security headers
- **CORS** - Cross-origin support
- **Compression** - Response compression

## 🚀 Quick Start

```bash
# 1. Install
npm install

# 2. Configure
cp .env.example .env
# Edit .env with your API keys

# 3. Run
npm run dev

# 4. Test
curl http://localhost:3000/api/health
```

See [QUICKSTART.md](./QUICKSTART.md) for more details.

## 💾 Audio Caching System

### How it Works

1. **Request**: Client requests TTS for text "Hello World"
2. **Cache Check**: System generates MD5 hash of text
3. **Cache Hit**: If cached, return audio immediately
4. **Cache Miss**: Call ElevenLabs API, cache result
5. **Storage**: Save to memory cache + file cache
6. **Expiry**: Auto-cleanup after TTL (default 1 hour)

### Benefits

- ⚡ **Fast responses** - No API call needed for cached audio
- 💰 **Cost savings** - Fewer API calls to ElevenLabs
- 🔄 **Dual storage** - Memory cache + file persistence
- 🧹 **Auto-cleanup** - TTL-based expiration

### Cache Stats

```bash
curl http://localhost:3000/api/voice/cache/stats
```

## 🔐 Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `PORT` | Server port | No | 3000 |
| `NODE_ENV` | Environment | No | development |
| `CORS_ORIGIN` | Allowed origins | No | * |
| `ELEVENLABS_API_KEY` | ElevenLabs key | Yes | - |
| `ELEVENLABS_VOICE_ID` | Voice ID | No | 21m00Tcm4TlvDq8ikWAM |
| `OPENAI_API_KEY` | OpenAI key | Yes | - |
| `AUDIO_CACHE_DIR` | Cache directory | No | ./cache/audio |
| `AUDIO_CACHE_TTL` | Cache TTL (ms) | No | 3600000 |

## 🔄 Request Flow

### Voice Command Flow

```
1. Client sends audio file
   ↓
2. Multer receives upload
   ↓
3. Whisper API transcribes to text
   ↓
4. Command Parser analyzes text
   ↓
5. Voice Command Service executes action
   ↓
6. Response message generated
   ↓
7. ElevenLabs converts to speech (with caching)
   ↓
8. Client receives JSON + audio URL
```

### Inventory Request Flow

```
1. Client sends HTTP request
   ↓
2. Express routes to handler
   ↓
3. Validation & processing
   ↓
4. Mock data operation (replace with DB)
   ↓
5. JSON response
```

## 🧪 Testing

### Manual Testing

```bash
# Health check
curl http://localhost:3000/api/health

# Voice command
curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "Check stock of blue widgets"}'

# Get inventory
curl http://localhost:3000/api/inventory
```

### Automated Testing

```bash
# Run tests (when implemented)
npm test

# Type checking
npm run type-check

# Linting
npm run lint
```

See [API_EXAMPLES.md](./API_EXAMPLES.md) for comprehensive examples.

## 📱 Frontend Integration

### Configuration

Update frontend API base URL:

```typescript
// React Native / Expo
const API_BASE_URL = __DEV__
  ? 'http://YOUR_IP:3000/api'  // For physical device
  : 'http://localhost:3000/api'; // For simulator

// Web
const API_BASE_URL = 'http://localhost:3000/api';
```

### Usage Example

```typescript
// Send voice command
const response = await fetch(`${API_BASE_URL}/voice/command`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ command: 'Check stock' })
});

const data = await response.json();
console.log(data.message); // Text response
console.log(data.audioUrl); // Audio URL to play
```

## 🔄 Future Enhancements

### Planned Features
- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] User authentication & authorization
- [ ] WebSocket support for real-time updates
- [ ] Advanced analytics & reporting
- [ ] Multi-language support
- [ ] Batch operations
- [ ] Export/import functionality
- [ ] Advanced command parsing with AI/ML

### Production Readiness
- [ ] Rate limiting
- [ ] Request logging
- [ ] Error tracking (Sentry)
- [ ] Performance monitoring
- [ ] Load balancing
- [ ] Database connection pooling
- [ ] Automated testing suite
- [ ] CI/CD pipeline

## 📊 Performance

### Optimizations
- ✅ Audio response caching
- ✅ Compression middleware
- ✅ Memory-efficient file handling
- ✅ Async/await pattern throughout
- ✅ Error boundary implementation

### Benchmarks (Estimated)
- Health check: ~5ms
- Cached TTS response: ~10ms
- Uncached TTS response: ~500-1500ms (ElevenLabs API)
- Voice transcription: ~1-3s (Whisper API)
- Inventory operations: ~5-20ms (in-memory)

## 🐛 Debugging

### Enable Debug Logs

```bash
# Development
NODE_ENV=development npm run dev

# With additional logging
DEBUG=* npm run dev
```

### Common Issues

1. **Port in use**: Change `PORT` in `.env`
2. **API errors**: Check API keys in `.env`
3. **CORS issues**: Add frontend URL to `CORS_ORIGIN`
4. **File upload fails**: Check file size (<25MB)

See [SETUP.md](./SETUP.md) for troubleshooting guide.

## 📚 Documentation

- [README.md](./README.md) - Main documentation
- [SETUP.md](./SETUP.md) - Detailed setup guide
- [QUICKSTART.md](./QUICKSTART.md) - Quick start (5 min)
- [API_EXAMPLES.md](./API_EXAMPLES.md) - API usage examples
- [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) - This file

## 🤝 Contributing

This is a private project. For internal development:

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit for review

## 📄 License

Private - All rights reserved

---

**Built for Agent Charlie** - AI-Powered Inventory Management 🚀
