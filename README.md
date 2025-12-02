# BriefForge Monorepo

A modern monorepo for BriefForge - an AI-powered project brief generation platform.

## Structure

```
.
├── apps/
│   ├── api/          # Node 20 + Express + TypeScript API service
│   └── web/          # Web application (future)
├── my-backend/       # Legacy food delivery backend
└── frontend/         # Legacy food delivery frontend
```

## Getting Started

### Prerequisites

- Node.js >= 20.0.0
- npm >= 10.0.0
- MongoDB instance
- Redis instance (Upstash or local)

### Installation

Install dependencies for all workspaces:

```bash
npm install
```

### Development

Start the API server:

```bash
npm run dev
# or specifically
npm run dev:api
```

### Workspace Commands

Run commands in specific workspaces:

```bash
# Run in API workspace
npm run <script> --workspace=apps/api

# Run in Web workspace
npm run <script> --workspace=apps/web

# Run in all workspaces
npm run <script> --workspaces
```

## Apps

### API (`apps/api`)

Node 20 + Express + TypeScript service for BriefForge.

**Features:**
- RESTful API with TypeScript
- MongoDB with Mongoose ODM
- Redis integration (Upstash compatible)
- Configurable rate limiting (5 req/min free, 50 req/min paid)
- Environment validation with Zod
- Structured logging with Winston
- ESLint + Prettier for code quality

**API Endpoints:**
- `GET /api/health` - Health check
- `POST /api/briefs` - Create brief (schedules generation)
- `GET /api/briefs` - List briefs with pagination
- `GET /api/briefs/:id` - Get brief details
- `POST /api/refinements` - Create refinement request

**Documentation:** See [apps/api/README.md](apps/api/README.md)

### Web (`apps/web`)

Web application - Coming soon

## Scripts

- `npm run dev` - Start API development server
- `npm run dev:api` - Start API development server
- `npm run dev:web` - Start web development server
- `npm run build` - Build all workspaces
- `npm run lint` - Lint all workspaces
- `npm run test` - Test all workspaces

## Environment Setup

Each workspace requires its own environment configuration. Copy `.env.example` files and configure:

```bash
# API
cp apps/api/.env.example apps/api/.env
```

## Tech Stack

### API
- **Runtime:** Node.js 20
- **Framework:** Express
- **Language:** TypeScript
- **Database:** MongoDB (Mongoose)
- **Cache/Queue:** Redis (ioredis)
- **Validation:** Zod
- **Logging:** Winston
- **Rate Limiting:** express-rate-limit + rate-limit-redis
- **Code Quality:** ESLint + Prettier
- **Testing:** Jest + ts-jest

## Legacy Code

The `my-backend/` and `frontend/` directories contain a legacy food delivery application. These are preserved for reference but are not part of the BriefForge platform.

## Contributing

1. Ensure all tests pass: `npm run test`
2. Ensure linting passes: `npm run lint`
3. Ensure TypeScript compiles: `npm run build`

## License

Proprietary
