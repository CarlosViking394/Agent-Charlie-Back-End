# Docker Setup for Agent Charlie Backend

This guide explains how to run the Agent Charlie Backend using Docker.

## Prerequisites

- Docker installed on your system
- Docker Compose installed (usually comes with Docker Desktop)

## Quick Start

### 1. Set up environment variables

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Then edit `.env` and add your API keys:

```env
# Required API Keys
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
ELEVENLABS_VOICE_ID=your_voice_id_here

# CORS Configuration
CORS_ORIGIN=http://localhost:19006,exp://192.168.1.1:8081
```

### 2. Build and run with Docker Compose

```bash
# Build and start the container
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the container
docker-compose down
```

### 3. Verify the service is running

The API should be available at `http://localhost:3000`

Check health status:
```bash
curl http://localhost:3000/health
```

## Docker Commands

### Build the image manually
```bash
docker build -t agent-charlie-backend .
```

### Run without Docker Compose
```bash
docker run -d \
  --name agent-charlie-backend \
  -p 3000:3000 \
  --env-file .env \
  agent-charlie-backend
```

### View container logs
```bash
docker-compose logs -f agent-charlie-backend
```

### Restart the container
```bash
docker-compose restart
```

### Stop and remove containers
```bash
docker-compose down
```

### Remove volumes (clears audio cache)
```bash
docker-compose down -v
```

## Configuration

### Port Mapping

By default, the service runs on port 3000. To change it:

1. Set `PORT` in your `.env` file
2. Update the port mapping in `docker-compose.yml`

### Volume Management

The audio cache is persisted in a Docker volume named `audio-cache`. This prevents re-downloading audio files when containers restart.

## Troubleshooting

### Container won't start
Check logs for errors:
```bash
docker-compose logs agent-charlie-backend
```

### Port already in use
Change the port mapping in `docker-compose.yml`:
```yaml
ports:
  - "3001:3000"  # Use port 3001 instead
```

### Clear cache and rebuild
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

## Production Deployment

For production environments:

1. Set `NODE_ENV=production` in your `.env` file
2. Use appropriate CORS origins
3. Consider using Docker secrets for API keys
4. Set up proper logging and monitoring
5. Use a reverse proxy (nginx, Traefik) in front of the container

## Health Checks

The container includes health checks that run every 30 seconds. Check status:

```bash
docker inspect agent-charlie-backend --format='{{.State.Health.Status}}'
```
