# BriefForge API

Node 20 + Express + TypeScript API service for BriefForge.

## Features

- **Express + TypeScript** - Type-safe REST API
- **MongoDB** - Database with Mongoose ODM
- **Redis (Upstash)** - Caching and rate limiting
- **Rate Limiting** - Configurable per-tier limits (5 req/min free, 50 req/min paid)
- **ESLint + Prettier** - Code quality and formatting
- **Winston** - Structured logging
- **Zod** - Environment validation

## Prerequisites

- Node.js >= 20.0.0
- MongoDB instance
- Redis instance (Upstash or local)

## Setup

1. Install dependencies (from monorepo root):
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and configure:
   ```bash
   cp .env.example .env
   ```

3. Update environment variables in `.env`:
   - `MONGODB_URI` - Your MongoDB connection string
   - `REDIS_URL` - Your Redis connection URL
   - `JWT_SECRET` - Secret key for JWT tokens

## Development

Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3000`.

## API Endpoints

### Health Check
- `GET /api/health` - Service health status

### Briefs
- `POST /api/briefs` - Create a new brief (schedules generation)
- `GET /api/briefs` - List briefs (with pagination)
- `GET /api/briefs/:id` - Get brief details with sections

### Refinements
- `POST /api/refinements` - Request a refinement

## Models

### User
- Email (unique index)
- Subscription tier
- Email verification status

### ProjectBrief
- User association
- Title, description, prompt
- Status (draft, generating, completed, failed)
- TTL for draft briefs (24 hours by default)
- Indexes: `userId + createdAt`, `expiresAt` (TTL)

### BriefSection
- Associated with ProjectBrief
- Section name and content
- Order for sorting
- Index: `projectBriefId + order`

### Refinement
- Associated with ProjectBrief and User
- Refinement prompt and result
- Status tracking
- Indexes: `projectBriefId + createdAt`, `userId + createdAt`

### SubscriptionPlan
- Tier-based pricing
- Feature limits (briefs/month, refinements/brief, requests/minute)
- Index: `tier` (unique)

## Rate Limiting

The API includes a configurable rate limiter middleware:

```typescript
import { createRateLimiter } from './middleware';

// Custom rate limit
const limiter = createRateLimiter({
  requestsPerWindow: 10,
  windowMinutes: 1,
});

// Apply to route
router.use('/api/resource', limiter);
```

Default limits:
- Free tier: 5 requests/minute
- Paid tier: 50 requests/minute

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Lint code
- `npm run lint:fix` - Fix linting issues
- `npm run format` - Format code with Prettier
- `npm run typecheck` - Type check without emitting
- `npm run test` - Run tests

## Project Structure

```
src/
├── config/          # Configuration (env, logger, db, redis)
├── models/          # Mongoose models
├── controllers/     # Route controllers
├── routes/          # Express routes
├── middleware/      # Custom middleware (rate limiter, error handler)
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
├── app.ts           # Express app setup
└── index.ts         # Entry point
```
