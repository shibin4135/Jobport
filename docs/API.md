# JobPort API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication

Most endpoints require authentication. Include the session cookie in requests, or use the `Authorization` header for API tokens (when implemented).

## Rate Limiting

- **General API**: 100 requests per 15 minutes
- **Authentication**: 5 requests per 15 minutes
- **Job Posting**: 10 requests per hour

## Response Format

All responses follow this format:

```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

Error responses:

```json
{
  "success": false,
  "error": "Error message"
}
```

## Endpoints

### Jobs

#### GET /api/jobs
Search and filter jobs.

**Query Parameters:**
- `search` (string, optional): Search term
- `category` (string, optional): Job category
- `location` (string, optional): Location filter
- `jobType` (string, optional): Comma-separated job types (FULL_TIME, PART_TIME, etc.)
- `experienceLevel` (string, optional): Comma-separated levels (ENTRY, MID, SENIOR, etc.)
- `salaryMin` (number, optional): Minimum salary
- `salaryMax` (number, optional): Maximum salary
- `remote` (boolean, optional): Remote jobs only
- `featured` (boolean, optional): Featured jobs only
- `page` (number, default: 1): Page number
- `limit` (number, default: 12): Items per page

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [...jobs],
    "pagination": {
      "page": 1,
      "limit": 12,
      "total": 100,
      "totalPages": 9
    }
  }
}
```

#### GET /api/jobs/[id]
Get job by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "title": "Software Engineer",
    "description": "...",
    ...
  }
}
```

#### GET /api/jobs/featured
Get featured jobs.

**Query Parameters:**
- `limit` (number, default: 6): Number of jobs to return

#### GET /api/jobs/recommendations
Get AI-powered job recommendations (requires authentication).

**Query Parameters:**
- `limit` (number, default: 10): Number of recommendations
- `ai` (boolean, default: false): Use OpenAI for recommendations

#### POST /api/jobs
Create a new job (Recruiter/Admin only).

**Request Body:**
```json
{
  "title": "Software Engineer",
  "description": "Job description...",
  "requirements": "Requirements...",
  "location": "San Francisco, CA",
  "remote": false,
  "jobType": "FULL_TIME",
  "experienceLevel": "MID",
  "category": "Software Engineering",
  "salaryMin": 100000,
  "salaryMax": 150000,
  "salaryCurrency": "USD"
}
```

#### PATCH /api/jobs/[id]
Update job (Owner only).

#### DELETE /api/jobs/[id]
Delete job (Owner only).

### Applications

#### GET /api/applications
Get applications.

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 12)
- `jobId` (string, optional): Filter by job (Recruiter only)

#### GET /api/applications/[id]
Get application by ID.

#### POST /api/applications
Submit application (Job Seeker only).

**Request Body:**
```json
{
  "jobId": "job-id",
  "coverLetter": "Optional cover letter..."
}
```

#### PATCH /api/applications/[id]
Update application status (Recruiter only).

**Request Body:**
```json
{
  "status": "SHORTLISTED"
}
```

**Status Values:**
- PENDING
- REVIEWING
- SHORTLISTED
- INTERVIEWING
- OFFERED
- ACCEPTED
- REJECTED
- WITHDRAWN

#### DELETE /api/applications/[id]
Withdraw application (Owner only).

### Saved Jobs

#### GET /api/saved-jobs
Get user's saved jobs.

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 12)

#### POST /api/saved-jobs
Save a job.

**Request Body:**
```json
{
  "jobId": "job-id"
}
```

#### DELETE /api/saved-jobs?jobId=...
Unsave a job.

#### GET /api/saved-jobs/[jobId]
Check if job is saved.

### Messages

#### GET /api/messages
Get conversations.

**Query Parameters:**
- `userId` (string, optional): Get conversation with specific user
- `page` (number, default: 1)
- `limit` (number, default: 50)

#### POST /api/messages
Send a message.

**Request Body:**
```json
{
  "receiverId": "user-id",
  "content": "Message content...",
  "jobId": "optional-job-id",
  "applicationId": "optional-application-id"
}
```

### Upload

#### POST /api/upload/resume
Upload and parse resume (Job Seeker only).

**Request:** Multipart form data
- `file`: Resume file (PDF or Word document, max 5MB)

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "resume-id",
    "parsedData": {
      "skills": ["JavaScript", "React", ...],
      "experience": [...],
      "education": [...],
      "summary": "..."
    }
  }
}
```

## Error Codes

- `400` - Bad Request (validation errors)
- `401` - Unauthorized (not authenticated)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error

## Examples

### Search Jobs
```bash
curl "http://localhost:3000/api/jobs?search=engineer&location=San%20Francisco&jobType=FULL_TIME&page=1&limit=10"
```

### Create Job
```bash
curl -X POST "http://localhost:3000/api/jobs" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Senior Software Engineer",
    "description": "We are looking for...",
    "location": "Remote",
    "remote": true,
    "jobType": "FULL_TIME",
    "experienceLevel": "SENIOR",
    "category": "Software Engineering"
  }'
```

### Apply for Job
```bash
curl -X POST "http://localhost:3000/api/applications" \
  -H "Content-Type: application/json" \
  -d '{
    "jobId": "job-id-here",
    "coverLetter": "I am interested in this position..."
  }'
```

