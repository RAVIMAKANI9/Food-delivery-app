# BriefForge API - Verification Guide

This guide helps verify that the API foundation setup is complete and working correctly.

## Pre-Verification Checklist

### 1. Required Services

Before verifying the API, ensure these services are running:

**MongoDB:**
```bash
# Start MongoDB via Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Or check if already running
docker ps | grep mongodb
# or
mongo --version && mongosh --eval "db.version()"
```

**Redis:**
```bash
# Start Redis via Docker
docker run -d -p 6379:6379 --name redis redis:latest

# Or check if already running
docker ps | grep redis
# or
redis-cli ping  # Should return "PONG"
```

### 2. Environment Configuration

```bash
# Ensure .env exists
ls apps/api/.env

# If not, copy from example
cp apps/api/.env.example apps/api/.env

# Verify critical variables are set
grep -E "MONGODB_URI|REDIS_URL|JWT_SECRET" apps/api/.env
```

## Verification Steps

### Step 1: Install Dependencies

```bash
# From project root
npm install
```

**Expected:** No errors, ~560 packages installed

### Step 2: TypeScript Compilation

```bash
cd apps/api
npm run typecheck
```

**Expected:** No TypeScript errors

```bash
npm run build
```

**Expected:** 
- No compilation errors
- `dist/` directory created with compiled JavaScript

### Step 3: Code Quality

```bash
npm run lint
```

**Expected:** 
- 0 errors
- 0-1 warnings (rate limiter any type is acceptable)

```bash
npm run format:check
```

**Expected:** All files properly formatted

### Step 4: Project Structure

Verify all critical files exist:

```bash
# Models
ls src/models/{User,ProjectBrief,BriefSection,Refinement,SubscriptionPlan}.ts

# Controllers
ls src/controllers/{healthController,briefsController,refinementsController}.ts

# Routes
ls src/routes/{health,briefs,refinements}.ts

# Config
ls src/config/{env,logger,database,redis,constants}.ts

# Middleware
ls src/middleware/{rateLimiter,errorHandler}.ts
```

**Expected:** All files found

### Step 5: Start Development Server

```bash
# From project root
npm run dev
```

**Expected Output:**
```
✅ MongoDB connected successfully
✅ Redis connected successfully
🚀 Server running on port 3000
```

If you see connection errors, check that MongoDB and Redis are running (Step 1).

### Step 6: API Health Check

In a new terminal:

```bash
curl http://localhost:3000/api/health
```

**Expected Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T...",
  "uptime": 5.123,
  "services": {
    "database": "connected",
    "redis": "connected"
  }
}
```

**Status Code:** 200

### Step 7: Create a Brief

```bash
curl -X POST http://localhost:3000/api/briefs \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Project Brief",
    "description": "A test brief for verification",
    "prompt": "Create a comprehensive brief for a mobile app development project"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "title": "Test Project Brief",
    "status": "generating",
    "message": "Brief generation has been scheduled and will be processed shortly.",
    "estimatedCompletionTime": "2-5 minutes"
  }
}
```

**Status Code:** 202

**Save the ID** from the response for the next steps.

### Step 8: Get Brief by ID

```bash
# Replace {id} with the ID from Step 7
curl http://localhost:3000/api/briefs/{id}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "{id}",
    "userId": "000000000000000000000001",
    "title": "Test Project Brief",
    "description": "A test brief for verification",
    "status": "generating",
    "prompt": "Create a comprehensive brief...",
    "sections": [],
    "createdAt": "2024-01-15T...",
    "updatedAt": "2024-01-15T..."
  }
}
```

**Status Code:** 200

### Step 9: List Briefs

```bash
curl "http://localhost:3000/api/briefs?page=1&limit=10"
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "userId": "000000000000000000000001",
      "title": "Test Project Brief",
      ...
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

**Status Code:** 200

### Step 10: Create a Refinement

```bash
# Replace {id} with your brief ID
curl -X POST http://localhost:3000/api/refinements \
  -H "Content-Type: application/json" \
  -d '{
    "projectBriefId": "{id}",
    "prompt": "Add more details about technical requirements",
    "sectionName": "Technical Requirements"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "projectBriefId": "{id}",
    "status": "pending",
    "message": "Refinement request has been queued and will be processed shortly."
  }
}
```

**Status Code:** 202

### Step 11: Test Rate Limiting

Run this command multiple times rapidly (more than 5 times within a minute):

```bash
for i in {1..7}; do
  echo "Request $i:"
  curl -w "\nStatus: %{http_code}\n\n" http://localhost:3000/api/health
  sleep 1
done
```

**Expected:**
- First 5 requests: Status 200
- Requests 6+: Status 429 with rate limit error

```json
{
  "success": false,
  "error": "Too many requests",
  "message": "Rate limit exceeded. Maximum 5 requests per 1 minute(s).",
  "retryAfter": 30
}
```

### Step 12: Test Error Handling

**404 Not Found:**
```bash
curl http://localhost:3000/api/nonexistent
```

**Expected:**
```json
{
  "success": false,
  "error": "Not found",
  "message": "Route GET /api/nonexistent not found"
}
```

**Status Code:** 404

**400 Bad Request:**
```bash
curl -X POST http://localhost:3000/api/briefs \
  -H "Content-Type: application/json" \
  -d '{}'
```

**Expected:**
```json
{
  "success": false,
  "error": "Title and prompt are required"
}
```

**Status Code:** 400

## MongoDB Verification

Connect to MongoDB and verify data:

```bash
mongosh mongodb://localhost:27017/briefforge
```

```javascript
// List collections
show collections
// Should show: users, projectbriefs, briefsections, refinements, subscriptionplans

// Check briefs
db.projectbriefs.find().pretty()

// Check indexes
db.projectbriefs.getIndexes()
// Should show: _id, userId_1_createdAt_-1, status_1_createdAt_-1, expiresAt_1

// Check refinements
db.refinements.find().pretty()

// Check users
db.users.find().pretty()
```

## Redis Verification

```bash
redis-cli

# Check rate limiting keys
KEYS rl:*

# Check key TTL (should be ~60 seconds)
TTL rl:127.0.0.1

# Exit
EXIT
```

## Workspace Commands Verification

```bash
# From root, run workspace-specific commands
npm run lint --workspace=apps/api
npm run build --workspace=apps/api
npm run typecheck --workspace=apps/api

# All should work without errors
```

## Documentation Verification

Ensure all documentation exists:

```bash
ls -la {README.md,SETUP.md,IMPLEMENTATION.md,VERIFICATION.md}
ls apps/api/{README.md,API.md,.env.example}
```

## Cleanup (Optional)

To reset the verification:

```bash
# Stop the dev server (Ctrl+C)

# Clear MongoDB test data
mongosh mongodb://localhost:27017/briefforge --eval "db.dropDatabase()"

# Clear Redis cache
redis-cli FLUSHALL

# Remove build artifacts
cd apps/api
rm -rf dist
```

## Success Criteria

✅ All services (MongoDB, Redis) running  
✅ TypeScript compiles without errors  
✅ Linting passes (0 errors, 0-1 warnings)  
✅ Development server starts successfully  
✅ Health endpoint returns 200 with "healthy"  
✅ All CRUD endpoints work as expected  
✅ Rate limiting triggers after threshold  
✅ Error handling returns proper status codes  
✅ MongoDB indexes created correctly  
✅ Redis stores rate limit data  
✅ Documentation is complete  

## Troubleshooting

### Cannot connect to MongoDB
```bash
# Check if running
docker ps | grep mongodb

# Check logs
docker logs mongodb

# Restart
docker restart mongodb
```

### Cannot connect to Redis
```bash
# Check if running
docker ps | grep redis

# Check logs
docker logs redis

# Restart
docker restart redis
```

### TypeScript errors
```bash
# Clean and rebuild
rm -rf node_modules dist
npm install
npm run build --workspace=apps/api
```

### Port 3000 in use
```bash
# Change port in apps/api/.env
PORT=3001

# Or kill process on port 3000
lsof -i :3000
kill -9 <PID>
```

## Next Steps After Verification

Once all checks pass:

1. Review the implementation: `IMPLEMENTATION.md`
2. Explore the API documentation: `apps/api/API.md`
3. Review the codebase structure
4. Plan Week 2 features (authentication, AI integration)
5. Write additional tests
6. Set up CI/CD pipeline

## Summary

This verification confirms:
- ✅ Monorepo structure is correct
- ✅ TypeScript compilation works
- ✅ All endpoints are functional
- ✅ Database connections are stable
- ✅ Rate limiting is operational
- ✅ Error handling is robust
- ✅ Documentation is comprehensive

The BriefForge API foundation is production-ready for Week 2 development!
