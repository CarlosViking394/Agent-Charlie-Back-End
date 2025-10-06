# API Examples

Complete examples for testing Agent Charlie Backend API.

## Voice Commands

### 1. Text-based Voice Command

```bash
curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{
    "command": "Check stock of blue widgets in warehouse A"
  }'
```

Response:
```json
{
  "success": true,
  "action": "check_stock",
  "message": "There are 250 units of blue widgets in warehouse A in stock.",
  "audioUrl": "/cache/audio/abc123.mp3",
  "data": {
    "action": "check_stock",
    "parameters": {
      "product": "blue widgets",
      "warehouse": "A"
    }
  }
}
```

### 2. Audio-based Voice Command

```bash
curl -X POST http://localhost:3000/api/voice/command/audio \
  -F "audio=@/path/to/voice_command.mp3" \
  -F "userId=user123"
```

Response:
```json
{
  "success": true,
  "action": "add_item",
  "transcription": "Add 50 units of product SKU 12345 to warehouse B",
  "message": "Successfully added 50 units of product SKU 12345 to warehouse B.",
  "audioUrl": "/cache/audio/def456.mp3"
}
```

### 3. Speech-to-Text (Transcribe)

```bash
curl -X POST http://localhost:3000/api/voice/transcribe \
  -F "audio=@/path/to/audio.mp3" \
  -F "language=en"
```

Response:
```json
{
  "success": true,
  "data": {
    "text": "Check stock of blue widgets"
  }
}
```

### 4. Text-to-Speech (Synthesize)

```bash
curl -X POST http://localhost:3000/api/voice/synthesize \
  -H "Content-Type: application/json" \
  -d '{
    "text": "There are 250 units in stock"
  }' \
  --output response.mp3
```

Returns audio/mpeg file.

### 5. Get Available Voices

```bash
curl http://localhost:3000/api/voice/voices
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "voice_id": "21m00Tcm4TlvDq8ikWAM",
      "name": "Rachel",
      "category": "premade"
    }
  ]
}
```

## Inventory Management

### 1. Get All Inventory Items

```bash
curl http://localhost:3000/api/inventory
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "sku": "WIDGET-001",
      "name": "Blue Widget",
      "quantity": 250,
      "warehouse": "A",
      "category": "widgets",
      "lastUpdated": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 3
}
```

### 2. Filter Inventory

```bash
# By warehouse
curl "http://localhost:3000/api/inventory?warehouse=A"

# By category
curl "http://localhost:3000/api/inventory?category=widgets"

# Search
curl "http://localhost:3000/api/inventory?search=blue"

# Combined
curl "http://localhost:3000/api/inventory?warehouse=A&category=widgets"
```

### 3. Get Single Item

```bash
curl http://localhost:3000/api/inventory/1
```

### 4. Create New Item

```bash
curl -X POST http://localhost:3000/api/inventory \
  -H "Content-Type: application/json" \
  -d '{
    "sku": "TOOL-004",
    "name": "Yellow Tool",
    "quantity": 100,
    "warehouse": "C",
    "category": "tools"
  }'
```

Response:
```json
{
  "success": true,
  "data": {
    "id": "abc-123",
    "sku": "TOOL-004",
    "name": "Yellow Tool",
    "quantity": 100,
    "warehouse": "C",
    "category": "tools",
    "lastUpdated": "2024-01-01T00:00:00.000Z"
  },
  "message": "Item created successfully"
}
```

### 5. Update Item

```bash
curl -X PUT http://localhost:3000/api/inventory/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Blue Widget Pro",
    "quantity": 300,
    "warehouse": "B"
  }'
```

### 6. Update Quantity Only

```bash
# Set quantity
curl -X PATCH http://localhost:3000/api/inventory/1/quantity \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 200,
    "operation": "set"
  }'

# Add to quantity
curl -X PATCH http://localhost:3000/api/inventory/1/quantity \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 50,
    "operation": "add"
  }'

# Subtract from quantity
curl -X PATCH http://localhost:3000/api/inventory/1/quantity \
  -H "Content-Type: application/json" \
  -d '{
    "quantity": 25,
    "operation": "subtract"
  }'
```

### 7. Delete Item

```bash
curl -X DELETE http://localhost:3000/api/inventory/1
```

### 8. Get Statistics

```bash
curl http://localhost:3000/api/inventory/stats/summary
```

Response:
```json
{
  "success": true,
  "data": {
    "totalItems": 475,
    "totalProducts": 3,
    "warehouses": 2,
    "categories": 3,
    "lowStockItems": 1
  }
}
```

## Voice Command Patterns

### Check Stock

```bash
curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "Check stock of blue widgets"}'

curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "How many units of product SKU 12345?"}'

curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "What is the inventory for red gadgets in warehouse A?"}'
```

### Add Item

```bash
curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "Add 50 units of product SKU 12345 to warehouse B"}'

curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "Create new item blue widget with 100 units"}'
```

### Find Product

```bash
curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "Find product SKU 12345"}'

curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "Where is the blue widget located?"}'
```

### Update Quantity

```bash
curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "Update product SKU 12345 to 200 units"}'

curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "Change quantity of blue widget to 150"}'
```

### Generate Report

```bash
curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "Generate inventory report"}'

curl -X POST http://localhost:3000/api/voice/command \
  -H "Content-Type: application/json" \
  -d '{"command": "Create warehouse summary"}'
```

## Cache Management

### Get Cache Stats

```bash
curl http://localhost:3000/api/voice/cache/stats
```

Response:
```json
{
  "success": true,
  "data": {
    "keys": 15,
    "hits": 42,
    "misses": 15,
    "ttl": 3600
  }
}
```

### Clear Cache

```bash
curl -X DELETE http://localhost:3000/api/voice/cache
```

## Health Check

```bash
curl http://localhost:3000/api/health
```

Response:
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

## Error Responses

### 400 Bad Request

```json
{
  "success": false,
  "error": "Command is required"
}
```

### 404 Not Found

```json
{
  "success": false,
  "error": "Item not found"
}
```

### 500 Internal Server Error

```json
{
  "success": false,
  "error": "Text-to-speech conversion failed"
}
```

## Testing with JavaScript/TypeScript

```typescript
// Text-based voice command
const response = await fetch('http://localhost:3000/api/voice/command', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    command: 'Check stock of blue widgets'
  })
});

const data = await response.json();
console.log(data.message);

// Audio command
const formData = new FormData();
formData.append('audio', audioBlob, 'command.mp3');
formData.append('userId', 'user123');

const audioResponse = await fetch('http://localhost:3000/api/voice/command/audio', {
  method: 'POST',
  body: formData
});

const audioData = await audioResponse.json();
```

## Testing with Python

```python
import requests

# Text command
response = requests.post(
    'http://localhost:3000/api/voice/command',
    json={'command': 'Check stock of blue widgets'}
)
print(response.json())

# Audio command
with open('voice_command.mp3', 'rb') as f:
    files = {'audio': f}
    response = requests.post(
        'http://localhost:3000/api/voice/command/audio',
        files=files
    )
    print(response.json())
```

## Postman Collection

Import this into Postman:

```json
{
  "info": {
    "name": "Agent Charlie Backend",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Voice Command",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\"command\": \"Check stock of blue widgets\"}"
        },
        "url": "http://localhost:3000/api/voice/command"
      }
    },
    {
      "name": "Get Inventory",
      "request": {
        "method": "GET",
        "url": "http://localhost:3000/api/inventory"
      }
    }
  ]
}
```
