# BriefForge Setup Guide

## Quick Start

### 1. Prerequisites Installation

#### Node.js 20+
```bash
# Check if Node.js 20+ is installed
node --version

# If not, install via nvm (recommended)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 20
nvm use 20
```

#### MongoDB
```bash
# Docker (recommended for development)
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Or install locally
# macOS: brew install mongodb-community
# Ubuntu: sudo apt-get install mongodb
# Windows: Download from mongodb.com
```

#### Redis
```bash
# Docker (recommended for development)
docker run -d -p 6379:6379 --name redis redis:latest

# Or install locally
# macOS: brew install redis
# Ubuntu: sudo apt-get install redis
# Windows: Download from redis.io

# Or use Upstash (cloud Redis)
# Sign up at https://upstash.com and get your Redis URL
```

### 2. Install Dependencies

```bash
# From project root
npm install
```

### 3. Configure Environment

```bash
# Copy environment example
cp apps/api/.env.example apps/api/.env

# Edit apps/api/.env with your configuration
# Minimum required:
# - MONGODB_URI
# - REDIS_URL
# - JWT_SECRET
```

### 4. Start Development Server

```bash
# From project root
npm run dev

# Or from apps/api directory
cd apps/api
npm run dev
```

The API will be available at `http://localhost:3000`.

### 5. Verify Installation

```bash
# Test health endpoint
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 5.123,
  "services": {
    "database": "connected",
    "redis": "connected"
  }
}
```

## Development Workflow

### Running the API

```bash
npm run dev              # Hot reload with ts-node-dev
```

### Code Quality

```bash
npm run lint             # Check for linting errors
npm run lint:fix         # Auto-fix linting errors
npm run format           # Format code with Prettier
npm run format:check     # Check code formatting
npm run typecheck        # TypeScript type checking
```

### Building

```bash
npm run build            # Compile TypeScript to dist/
npm run start            # Run production build
```

### Testing

```bash
npm run test             # Run Jest tests
npm run test:watch       # Run tests in watch mode
```

## Docker Setup (Alternative)

If you prefer Docker for the entire stack:

```bash
# Start MongoDB and Redis
docker-compose up -d

# Install dependencies and start dev server
npm install
npm run dev
```

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db

  redis:
    image: redis:latest
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  mongodb_data:
  redis_data:
```

## Environment Variables Reference

See `apps/api/.env.example` for all available configuration options.

### Essential Variables

- `NODE_ENV` - Environment (development/production/test)
- `PORT` - Server port (default: 3000)
- `MONGODB_URI` - MongoDB connection string
- `REDIS_URL` - Redis connection URL
- `JWT_SECRET` - Secret for JWT tokens

### Optional Variables

- `RATE_LIMIT_FREE_TIER` - Free tier rate limit (default: 5)
- `RATE_LIMIT_PAID_TIER` - Paid tier rate limit (default: 50)
- `BRIEF_DRAFT_TTL_HOURS` - Draft expiration time (default: 24)
- `LOG_LEVEL` - Logging level (default: info)

## Troubleshooting

### MongoDB Connection Failed

```bash
# Check if MongoDB is running
docker ps | grep mongodb
# or
mongo --version

# Check connection string in .env
# Should be: mongodb://localhost:27017/briefforge
```

### Redis Connection Failed

```bash
# Check if Redis is running
docker ps | grep redis
# or
redis-cli ping

# Check connection string in .env
# Should be: redis://localhost:6379
```

### Port Already in Use

```bash
# Change PORT in .env to a different port
PORT=3001

# Or kill the process using the port
lsof -i :3000
kill -9 <PID>
```

### TypeScript Errors

```bash
# Clean build and reinstall
rm -rf dist node_modules
npm install
npm run build
```

## Production Deployment

### Build for Production

```bash
npm run build --workspace=apps/api
```

### Environment Setup

- Set `NODE_ENV=production`
- Use strong `JWT_SECRET`
- Configure production MongoDB URI
- Configure production Redis URL (recommend Upstash)
- Set up proper logging (file-based)

### Run Production Server

```bash
cd apps/api
npm start
```

### Recommended: Use PM2

```bash
npm install -g pm2
pm2 start dist/index.js --name briefforge-api
pm2 save
pm2 startup
```

## Next Steps

1. Review API documentation: `apps/api/API.md`
2. Explore the codebase: `apps/api/src/`
3. Test the endpoints with Postman or curl
4. Review the data models: `apps/api/src/models/`
5. Understand rate limiting: `apps/api/src/middleware/rateLimiter.ts`

## Support

For issues or questions, please refer to:
- API Documentation: `apps/api/API.md`
- README: `apps/api/README.md`
- Code comments in source files
