# Docker Setup Guide

This guide explains how to run the Stock Prediction application using Docker.

## Prerequisites

- Docker Desktop installed ([Download here](https://www.docker.com/products/docker-desktop))
- Docker Compose (included with Docker Desktop)

## Architecture

The application consists of two services:
- **Backend**: Flask API server running on port 5000
- **Frontend**: React application served via Nginx on port 80

Both services run in separate containers and communicate through a Docker network.

## Quick Start

### Production Mode

### 1. Build and Run All Services

```bash
docker-compose up --build
```

This command will:
- Build both frontend and backend Docker images
- Start both containers
- Set up networking between them
- Display logs from both services

### Development Mode (with hot reload)

For development with live code changes:

```bash
docker-compose -f docker-compose.dev.yml up
```

This uses `docker-compose.dev.yml` which:
- Mounts your local code into containers
- Enables hot reload for both frontend and backend
- Runs React dev server (port 3000) instead of production build
- Enables Flask debug mode

### 2. Run in Detached Mode (Background)

```bash
docker-compose up -d
```

### 3. View Logs

```bash
# View all logs
docker-compose logs -f

# View only backend logs
docker-compose logs -f backend

# View only frontend logs
docker-compose logs -f frontend
```

### 4. Stop Services

```bash
docker-compose down
```

### 5. Stop and Remove Volumes

```bash
docker-compose down -v
```

## Accessing the Application

- **Frontend**: http://localhost or http://localhost:80
- **Backend API**: http://localhost:5000
- **Backend Health Check**: http://localhost:5000/api/health
- **API Documentation**: http://localhost:5000/docs

## Environment Variables

The application uses environment variables from the `.env` file. Make sure you have:

```env
REACT_APP_USE_RAPIDAPI=true
REACT_APP_RAPIDAPI_KEY=your_api_key_here
REACT_APP_USE_REAL_TIME=true
REACT_APP_PREDICTION_API_URL=http://localhost:5000/api/predict
```

## Individual Service Commands

### Backend Only

```bash
# Build backend
docker build -t stock-backend ./backend

# Run backend
docker run -p 5000:5000 stock-backend
```

### Frontend Only

```bash
# Build frontend
docker build -t stock-frontend .

# Run frontend
docker run -p 80:80 stock-frontend
```

## Troubleshooting

### Port Already in Use

If ports 80 or 5000 are already in use, modify `docker-compose.yml`:

```yaml
ports:
  - "8080:80"  # Change frontend to port 8080
  - "5001:5000"  # Change backend to port 5001
```

### Container Won't Start

Check logs:
```bash
docker-compose logs backend
docker-compose logs frontend
```

### Rebuild After Code Changes

```bash
docker-compose up --build
```

### Clear Everything and Start Fresh

```bash
docker-compose down -v
docker system prune -a
docker-compose up --build
```

## Development vs Production

### Development (with hot reload)
For development, continue using your local setup with `npm start` and `python prediction_server.py`.

### Production (Docker)
Docker setup is optimized for production with:
- Multi-stage builds for smaller images
- Nginx for efficient static file serving
- Health checks for reliability
- Automatic restart policies

## Monitoring

### Check Container Status

```bash
docker-compose ps
```

### Check Resource Usage

```bash
docker stats
```

### Access Container Shell

```bash
# Backend container
docker-compose exec backend /bin/bash

# Frontend container
docker-compose exec frontend /bin/sh
```

## Advanced Configuration

### Custom Network

The services communicate through `stock-prediction-network`. This is automatically created by Docker Compose.

### Health Checks

The backend has a health check configured:
- Endpoint: `/api/health`
- Interval: 30 seconds
- Timeout: 10 seconds
- Retries: 3

### Scaling (Future)

To run multiple backend instances:
```bash
docker-compose up --scale backend=3
```

## File Structure

```
.
├── Dockerfile                  # Frontend Dockerfile
├── nginx.conf                  # Nginx configuration
├── docker-compose.yml          # Orchestration file
├── .dockerignore              # Files to ignore in frontend build
└── backend/
    ├── Dockerfile             # Backend Dockerfile
    └── .dockerignore          # Files to ignore in backend build
```

## Performance Tips

1. **Use BuildKit**: Enable Docker BuildKit for faster builds
   ```bash
   DOCKER_BUILDKIT=1 docker-compose build
   ```

2. **Layer Caching**: Dependencies are cached separately from code for faster rebuilds

3. **Multi-stage Builds**: Frontend uses multi-stage build to reduce final image size

## Security Notes

- Never commit `.env` file with real API keys
- Use Docker secrets for sensitive data in production
- Keep Docker and images updated
- Use specific version tags instead of `latest`

## Support

For issues or questions:
1. Check container logs: `docker-compose logs`
2. Verify environment variables are set correctly
3. Ensure ports are not in use by other applications
4. Check Docker daemon is running

## Next Steps

- Set up CI/CD pipeline for automated builds
- Configure reverse proxy (Traefik/Nginx) for production
- Set up monitoring (Prometheus/Grafana)
- Implement log aggregation (ELK Stack)
