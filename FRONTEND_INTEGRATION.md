# Frontend Integration Guide

## Backend Status
✅ Backend server is running on `http://localhost:3000`
✅ All API endpoints are operational

## Step 1: Get Your IP Address

For mobile device testing, you'll need your computer's IP address:

```bash
# On macOS/Linux
ifconfig | grep "inet " | grep -v 127.0.0.1

# Or use this simpler command
ipconfig getifaddr en0
```

Your IP will look something like: `192.168.1.xxx`

## Step 2: Configure Frontend API URL

In your frontend project, update the API configuration file to point to your backend:

### Option A: For Web/Localhost Testing
```typescript
// In your frontend API config file (e.g., lib/api.ts, config/api.ts, etc.)
export const API_BASE_URL = 'http://localhost:3000/api';
```

### Option B: For Mobile Device Testing
```typescript
// Replace YOUR_IP with your actual IP address (e.g., 192.168.1.10)
export const API_BASE_URL = 'http://YOUR_IP:3000/api';
```

### Option C: For Both (Conditional)
```typescript
import Constants from 'expo-constants';

export const API_BASE_URL = 
  __DEV__ && Constants.platform?.ios 
    ? 'http://YOUR_IP:3000/api'  // For physical device
    : 'http://localhost:3000/api'; // For web/simulator
```

## Step 3: Update CORS Configuration

Make sure your frontend URL is allowed in the backend `.env` file:

```env
# For Expo web
CORS_ORIGIN=http://localhost:19006

# For Expo mobile (add your IP)
CORS_ORIGIN=http://localhost:19006,exp://YOUR_IP:8081

# Multiple origins (comma-separated, no spaces)
CORS_ORIGIN=http://localhost:19006,exp://192.168.1.10:8081,http://192.168.1.10:3000
```

**Important:** After updating `.env`, restart your backend server:
```bash
# The server is already running in the background
# Kill it and restart:
pkill -f nodemon
npm run dev
```

## Step 4: Test the Connection

### From Your Frontend Code:

```typescript
// Test health check
const testBackendConnection = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    const data = await response.json();
    console.log('Backend connected:', data);
    return data.success;
  } catch (error) {
    console.error('Backend connection failed:', error);
    return false;
  }
};
```

### From Command Line:

```bash
# Test from your machine
curl http://localhost:3000/api/health

# Test from network (replace YOUR_IP)
curl http://YOUR_IP:3000/api/health
```

## Available API Endpoints

### Voice Commands
```typescript
// Text-based voice command
POST ${API_BASE_URL}/voice/command
Body: { "command": "Check stock of widgets" }

// Audio-based voice command
POST ${API_BASE_URL}/voice/command/audio
Body: FormData with 'audio' field (MP3, WAV, etc.)

// Speech-to-text
POST ${API_BASE_URL}/voice/transcribe
Body: FormData with 'audio' field

// Text-to-speech
POST ${API_BASE_URL}/voice/synthesize
Body: { "text": "Hello world", "voiceId": "optional" }

// Get available voices
GET ${API_BASE_URL}/voice/voices
```

### Inventory Management
```typescript
// Get all inventory items
GET ${API_BASE_URL}/inventory

// Get single item
GET ${API_BASE_URL}/inventory/:id

// Create item
POST ${API_BASE_URL}/inventory
Body: { name, sku, category, quantity, warehouse, location }

// Update item
PUT ${API_BASE_URL}/inventory/:id
Body: { name, category, quantity, etc. }

// Update quantity
PATCH ${API_BASE_URL}/inventory/:id/quantity
Body: { quantity: number }

// Delete item
DELETE ${API_BASE_URL}/inventory/:id

// Get statistics
GET ${API_BASE_URL}/inventory/stats/summary
```

### Health Check
```typescript
GET ${API_BASE_URL}/health
```

## Example Frontend Integration

### React/React Native Example:

```typescript
// services/api.ts
const API_BASE_URL = 'http://localhost:3000/api'; // Update this

export const voiceCommandAPI = {
  // Send text command
  sendCommand: async (command: string) => {
    const response = await fetch(`${API_BASE_URL}/voice/command`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command }),
    });
    return response.json();
  },

  // Send audio command
  sendAudioCommand: async (audioUri: string) => {
    const formData = new FormData();
    formData.append('audio', {
      uri: audioUri,
      type: 'audio/mp3',
      name: 'command.mp3',
    } as any);

    const response = await fetch(`${API_BASE_URL}/voice/command/audio`, {
      method: 'POST',
      body: formData,
    });
    return response.json();
  },

  // Get available voices
  getVoices: async () => {
    const response = await fetch(`${API_BASE_URL}/voice/voices`);
    return response.json();
  },
};

export const inventoryAPI = {
  // Get all items
  getItems: async () => {
    const response = await fetch(`${API_BASE_URL}/inventory`);
    return response.json();
  },

  // Create item
  createItem: async (item: any) => {
    const response = await fetch(`${API_BASE_URL}/inventory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    return response.json();
  },

  // Get statistics
  getStats: async () => {
    const response = await fetch(`${API_BASE_URL}/inventory/stats/summary`);
    return response.json();
  },
};
```

## Troubleshooting

### Issue: "Network request failed"
**Solutions:**
- Ensure backend server is running (`npm run dev` in backend directory)
- Check if you're using the correct IP address
- Ensure both devices are on the same WiFi network
- Check firewall settings

### Issue: "CORS error"
**Solutions:**
- Add your frontend URL to `CORS_ORIGIN` in `.env`
- Restart the backend server after updating `.env`
- No trailing slashes in CORS_ORIGIN

### Issue: "Connection refused"
**Solutions:**
- Backend might not be running - check with `curl http://localhost:3000/api/health`
- Port 3000 might be blocked - check firewall
- For mobile: Use your IP instead of localhost

### Issue: API keys not working
**Solutions:**
- Check `.env` file has correct API keys
- Ensure no extra spaces or quotes around keys
- Restart backend server after updating `.env`

## Network Setup for Mobile Testing

1. **Ensure same WiFi network**: Both your computer and mobile device must be on the same WiFi
2. **Find your IP**: Use `ipconfig getifaddr en0` (macOS) or `ipconfig` (Windows)
3. **Update frontend**: Change API_BASE_URL to `http://YOUR_IP:3000/api`
4. **Update backend CORS**: Add `exp://YOUR_IP:8081` to CORS_ORIGIN in `.env`
5. **Test connection**: Run `curl http://YOUR_IP:3000/api/health` from another terminal

## Quick Test Commands

```bash
# Test health
curl http://localhost:3000/api/health

# Test voice command
curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "Check stock of widgets"}'

# Test inventory
curl http://localhost:3000/api/inventory

# Test stats
curl http://localhost:3000/api/inventory/stats/summary
```

## Next Steps

1. ✅ Backend is running
2. 📝 Update frontend API_BASE_URL
3. 🔄 Update CORS_ORIGIN if needed
4. 🧪 Test connection from frontend
5. 🚀 Start building features!

## Support

If you encounter issues:
1. Check backend logs in the terminal
2. Check frontend console/logs
3. Verify network connectivity
4. Ensure API keys are properly set in `.env`

Happy coding! 🎉

