# Docker Quick Start 🐳

## One Command Setup

### Production Mode

```bash
docker-compose up --build
```

That's it! Your application is now running:
- **Frontend**: http://localhost
- **Backend**: http://localhost:5000

### Development Mode (with hot reload)

```bash
docker-compose -f docker-compose.dev.yml up
```

Your application with live reload:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

## Common Commands

| Command | Description |
|---------|-------------|
| `docker-compose up` | Start all services |
| `docker-compose up -d` | Start in background (detached) |
| `docker-compose down` | Stop all services |
| `docker-compose logs -f` | View live logs |
| `docker-compose ps` | Check status |
| `docker-compose restart` | Restart services |
| `docker-compose up --build` | Rebuild and start |

## Two Terminal Alternative

If you prefer running services in separate terminals:

**Terminal 1 - Backend:**
```bash
docker-compose up backend
```

**Terminal 2 - Frontend:**
```bash
docker-compose up frontend
```

## Stopping Services

Press `Ctrl+C` in the terminal, then:
```bash
docker-compose down
```

## Troubleshooting

**Port conflict?**
```bash
# Change ports in docker-compose.yml
ports:
  - "8080:80"    # Frontend on port 8080
  - "5001:5000"  # Backend on port 5001
```

**Clean slate?**
```bash
docker-compose down -v
docker system prune -a
docker-compose up --build
```

## Need More Details?

See [DOCKER_GUIDE.md](./DOCKER_GUIDE.md) for comprehensive documentation.
