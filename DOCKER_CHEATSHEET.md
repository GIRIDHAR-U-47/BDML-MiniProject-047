# Docker Cheatsheet 📝

Quick reference for common Docker commands for this project.

## 🚀 Starting & Stopping

| Action | Command |
|--------|---------|
| **Start (Production)** | `docker-compose up` |
| **Start (Development)** | `docker-compose -f docker-compose.dev.yml up` |
| **Start in Background** | `docker-compose up -d` |
| **Stop Services** | `docker-compose down` |
| **Restart Services** | `docker-compose restart` |
| **Force Rebuild** | `docker-compose up --build` |

## 📊 Monitoring

| Action | Command |
|--------|---------|
| **View All Logs** | `docker-compose logs -f` |
| **Backend Logs** | `docker-compose logs -f backend` |
| **Frontend Logs** | `docker-compose logs -f frontend` |
| **Container Status** | `docker-compose ps` |
| **Resource Usage** | `docker stats` |

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| **Port in use** | Change ports in `docker-compose.yml` |
| **Build failed** | `docker-compose down -v && docker-compose up --build` |
| **Clear everything** | `docker system prune -a` (⚠️ removes all unused data) |
| **View container shell** | `docker-compose exec backend /bin/bash` |
| **Check configuration** | `docker-compose config` |

## 🌐 Access Points

### Production Mode
- Frontend: **http://localhost**
- Backend: **http://localhost:5000**
- Health Check: **http://localhost:5000/api/health**

### Development Mode
- Frontend: **http://localhost:3000**
- Backend: **http://localhost:5000**
- Health Check: **http://localhost:5000/api/health**

## 🗂️ File Structure

```
├── Dockerfile                    # Frontend (production)
├── docker-compose.yml            # Production orchestration
├── docker-compose.dev.yml        # Development orchestration
├── nginx.conf                    # Frontend server config
├── .dockerignore                 # Frontend ignore rules
└── backend/
    ├── Dockerfile                # Backend image
    └── .dockerignore             # Backend ignore rules
```

## ⚡ Quick Commands

### First Time Setup
```bash
docker-compose up --build
```

### Daily Development
```bash
# Start dev environment
docker-compose -f docker-compose.dev.yml up

# Make changes in your IDE (auto-reloads)

# Stop when done (Ctrl+C)
```

### Production Testing
```bash
# Build and start
docker-compose up --build -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

### Cleanup
```bash
# Stop and remove containers
docker-compose down

# Remove volumes too
docker-compose down -v

# Nuclear option (removes everything)
docker system prune -a -f
```

## 🐛 Debug Commands

```bash
# Check compose file syntax
docker-compose config

# View environment variables
docker-compose config | grep -A 10 environment

# Access backend shell
docker-compose exec backend /bin/bash

# Access frontend shell
docker-compose exec frontend /bin/sh

# View container networks
docker network ls

# Inspect network
docker network inspect website_stock-prediction-network

# View images
docker images

# View all containers (including stopped)
docker ps -a
```

## 📦 Image Management

```bash
# List images
docker images

# Remove specific image
docker rmi stock-prediction-backend

# Remove all unused images
docker image prune -a

# Build specific service
docker-compose build backend

# Build without cache
docker-compose build --no-cache
```

## 🔄 Service-Specific Commands

```bash
# Start only backend
docker-compose up backend

# Start only frontend
docker-compose up frontend

# Restart backend
docker-compose restart backend

# View backend logs
docker-compose logs backend --tail=100

# Scale backend (multiple instances)
docker-compose up --scale backend=3
```

## 💡 Tips

1. **Use `-d` flag** to run in background (detached mode)
2. **Use `-f` flag** with logs to follow live updates
3. **Use `--build` flag** after code changes in production
4. **Development mode** has hot reload, no rebuild needed
5. **Check logs first** when something doesn't work
6. **Ctrl+C** to stop foreground containers gracefully

## 🆘 Common Issues

### "Port already in use"
```bash
# Find what's using the port (Windows)
netstat -ano | findstr :5000

# Kill the process
taskkill /PID <process_id> /F
```

### "Cannot connect to Docker daemon"
```bash
# Restart Docker Desktop
# Or check Docker service is running
```

### "No space left on device"
```bash
# Clean up Docker
docker system prune -a --volumes
```

### "Build fails with network error"
```bash
# Build with no cache
docker-compose build --no-cache

# Or pull base images first
docker pull node:18-alpine
docker pull python:3.11-slim
```

## 📖 More Information

- 📘 [DOCKER_QUICKSTART.md](./DOCKER_QUICKSTART.md) - Quick start guide
- 📗 [DOCKER_GUIDE.md](./DOCKER_GUIDE.md) - Comprehensive guide
- 📙 [DOCKER_FILES_SUMMARY.md](./DOCKER_FILES_SUMMARY.md) - Architecture overview

---

**Pro Tip**: Pin this file for quick reference during development! 📌
