# BriefForge API Documentation

Base URL: `http://localhost:3000` (development)

## Authentication

Authentication will be implemented in Week 2. For Week 1, endpoints use a hardcoded user ID.

## Endpoints

### Health Check

Check the health status of the API and its dependencies.

**Endpoint:** `GET /api/health`

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 123.45,
  "services": {
    "database": "connected",
    "redis": "connected"
  }
}
```

**Status Codes:**
- `200` - Service is healthy
- `503` - Service is unhealthy

---

### Create Brief

Schedule the generation of a new project brief.

**Endpoint:** `POST /api/briefs`

**Request Body:**
```json
{
  "title": "E-commerce Website Redesign",
  "description": "Optional description",
  "prompt": "Create a comprehensive brief for redesigning an e-commerce website focusing on user experience and conversion optimization",
  "metadata": {
    "industry": "retail",
    "budget": "50000-100000"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "title": "E-commerce Website Redesign",
    "status": "generating",
    "message": "Brief generation has been scheduled and will be processed shortly.",
    "estimatedCompletionTime": "2-5 minutes"
  }
}
```

**Status Codes:**
- `202` - Brief generation scheduled
- `400` - Invalid request body

---

### Get Brief by ID

Retrieve a specific project brief with all its sections.

**Endpoint:** `GET /api/briefs/:id`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "userId": "507f1f77bcf86cd799439012",
    "title": "E-commerce Website Redesign",
    "description": "Optional description",
    "status": "completed",
    "prompt": "Create a comprehensive brief...",
    "metadata": {
      "industry": "retail",
      "budget": "50000-100000"
    },
    "sections": [
      {
        "id": "507f1f77bcf86cd799439013",
        "sectionName": "Executive Summary",
        "content": "This project aims to...",
        "order": 0
      },
      {
        "id": "507f1f77bcf86cd799439014",
        "sectionName": "Project Overview",
        "content": "The redesign will focus on...",
        "order": 1
      }
    ],
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:35:00.000Z"
  }
}
```

**Status Codes:**
- `200` - Success
- `404` - Brief not found

---

### List Briefs

Retrieve a paginated list of project briefs.

**Endpoint:** `GET /api/briefs`

**Query Parameters:**
- `page` (optional, default: 1) - Page number
- `limit` (optional, default: 10, max: 100) - Items per page
- `status` (optional) - Filter by status (draft, generating, completed, failed)

**Example:** `GET /api/briefs?page=1&limit=20&status=completed`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439012",
      "title": "E-commerce Website Redesign",
      "description": "Optional description",
      "status": "completed",
      "prompt": "Create a comprehensive brief...",
      "metadata": {
        "industry": "retail"
      },
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:35:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3,
    "hasNext": true,
    "hasPrev": false
  }
}
```

**Status Codes:**
- `200` - Success

---

### Create Refinement

Request a refinement for a specific brief or section.

**Endpoint:** `POST /api/refinements`

**Request Body:**
```json
{
  "projectBriefId": "507f1f77bcf86cd799439011",
  "prompt": "Add more details about the technical stack recommendations",
  "sectionName": "Technical Requirements"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439015",
    "projectBriefId": "507f1f77bcf86cd799439011",
    "status": "pending",
    "message": "Refinement request has been queued and will be processed shortly."
  }
}
```

**Status Codes:**
- `202` - Refinement queued
- `400` - Invalid request body
- `404` - Brief not found

---

## Rate Limiting

The API implements rate limiting based on subscription tier:

- **Free Tier:** 5 requests per minute
- **Paid Tier:** 50 requests per minute

When rate limit is exceeded:
```json
{
  "success": false,
  "error": "Too many requests",
  "message": "Rate limit exceeded. Maximum 5 requests per 1 minute(s).",
  "retryAfter": 30
}
```

**Status Code:** `429 Too Many Requests`

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": "Error message",
  "message": "Optional detailed message"
}
```

**Common Status Codes:**
- `400` - Bad Request
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error
- `503` - Service Unavailable

---

## Data Models

### Brief Status
- `draft` - Initial state for drafts (expires after 24 hours)
- `generating` - Brief generation in progress
- `completed` - Brief generation completed
- `failed` - Brief generation failed

### Refinement Status
- `pending` - Awaiting processing
- `processing` - Currently being processed
- `completed` - Refinement completed
- `failed` - Refinement failed

### Subscription Tiers
- `free` - Free tier with limited features
- `pro` - Professional tier
- `enterprise` - Enterprise tier

---

## Notes

- All timestamps are in ISO 8601 format (UTC)
- All IDs are MongoDB ObjectIds (24-character hex strings)
- Draft briefs are automatically deleted after 24 hours via TTL index
- Brief generation and refinement processing happens asynchronously
- Week 1 implementation uses stub generation - actual AI integration comes in Week 2
