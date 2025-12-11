# JobPort Architecture

## Overview

JobPort is built using a modern, scalable architecture following Next.js App Router patterns, with a clear separation of concerns and type-safe code throughout.

## Architecture Layers

### 1. Presentation Layer (UI)
- **Location**: `src/app/`, `src/components/`
- **Technology**: Next.js 15 App Router, React 19, TailwindCSS, ShadCN UI
- **Responsibilities**:
  - User interface rendering
  - Client-side interactivity
  - Form handling
  - Theme management (dark mode)

### 2. API Layer
- **Location**: `src/app/api/`
- **Technology**: Next.js Route Handlers
- **Responsibilities**:
  - HTTP request handling
  - Request validation (Zod)
  - Authentication/Authorization checks
  - Rate limiting
  - Response formatting

### 3. Service Layer
- **Location**: `src/services/`
- **Technology**: TypeScript, Prisma
- **Responsibilities**:
  - Business logic
  - Data transformation
  - Complex queries
  - External API integration (OpenAI, etc.)

### 4. Data Access Layer
- **Location**: Prisma ORM
- **Technology**: Prisma Client, PostgreSQL
- **Responsibilities**:
  - Database queries
  - Data persistence
  - Schema management

### 5. Middleware Layer
- **Location**: `src/middleware/`
- **Technology**: TypeScript
- **Responsibilities**:
  - Authentication checks
  - Authorization (RBAC)
  - Rate limiting
  - Error handling

## Data Flow

```
User Request
    ↓
Next.js Route Handler (API)
    ↓
Middleware (Auth, Rate Limit)
    ↓
Service Layer (Business Logic)
    ↓
Prisma ORM (Data Access)
    ↓
PostgreSQL Database
    ↓
Response back through layers
```

## Key Design Patterns

### 1. Service Layer Pattern
All business logic is encapsulated in service functions, keeping API routes thin and focused on HTTP concerns.

**Example:**
```typescript
// API Route (thin)
export async function POST(req: NextRequest) {
  const authResult = await requireAuth();
  const data = await req.json();
  const job = await jobService.createJob(userId, data);
  return createSuccessResponse(job);
}

// Service (business logic)
export async function createJob(userId: string, data: JobFormData) {
  // Validation, transformation, database operations
}
```

### 2. Repository Pattern (via Prisma)
Prisma acts as our repository, abstracting database operations.

### 3. Middleware Pattern
Reusable middleware functions for cross-cutting concerns.

### 4. Type Safety
- TypeScript for compile-time safety
- Zod for runtime validation
- Prisma for database type safety

## Database Schema Design

### Core Entities

1. **User**: Central entity with roles
2. **Company**: Linked to recruiter users
3. **Job**: Job postings with rich metadata
4. **Application**: Links users to jobs
5. **Message**: Direct messaging
6. **Notification**: User notifications
7. **Resume**: Resume storage and parsing
8. **ActivityLog**: Analytics tracking

### Relationships

- User 1:1 Company (for recruiters)
- User 1:N Jobs (recruiter posts jobs)
- User N:M Jobs (via Applications)
- User N:M Jobs (via SavedJobs)
- User N:M User (via Messages)
- Job 1:N Applications

## Security

### Authentication
- NextAuth.js with JWT strategy
- GitHub OAuth provider
- Credentials provider (email/password)

### Authorization
- Role-based access control (RBAC)
- Resource-level permissions
- Middleware-based route protection

### Data Protection
- Input validation (Zod)
- SQL injection prevention (Prisma)
- Rate limiting
- File upload validation

## Performance Optimizations

1. **Database**
   - Indexed fields for common queries
   - Efficient relationships
   - Pagination for large datasets

2. **API**
   - Rate limiting
   - Response caching (when implemented)
   - Optimized queries

3. **Frontend**
   - Server components where possible
   - Lazy loading
   - Image optimization
   - Code splitting

## Scalability Considerations

### Horizontal Scaling
- Stateless API design
- Database connection pooling
- External file storage (S3)

### Vertical Scaling
- Efficient database queries
- Caching strategies
- Background job processing (future)

## Error Handling

### API Errors
- Consistent error response format
- Appropriate HTTP status codes
- Error logging

### Client Errors
- User-friendly error messages
- Toast notifications
- Form validation feedback

## Testing Strategy (Future)

1. **Unit Tests**: Service layer functions
2. **Integration Tests**: API endpoints
3. **E2E Tests**: Critical user flows
4. **Type Tests**: TypeScript compilation

## Deployment

### Environment Variables
- Database connection
- Authentication secrets
- API keys
- File storage configuration

### Build Process
1. Type checking
2. Linting
3. Build Next.js app
4. Database migrations
5. Deploy

## Future Enhancements

1. **Caching**: Redis for session and query caching
2. **Queue System**: Background job processing
3. **Search**: Elasticsearch for advanced search
4. **Real-time**: WebSocket for live updates
5. **Monitoring**: Application performance monitoring
6. **CI/CD**: Automated testing and deployment

## Technology Stack

- **Framework**: Next.js 15
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Styling**: TailwindCSS
- **UI Components**: ShadCN UI (Radix UI)
- **Authentication**: NextAuth.js
- **Validation**: Zod
- **Forms**: React Hook Form
- **Notifications**: Sonner
- **Charts**: Recharts
- **Theme**: next-themes

## Code Organization Principles

1. **Separation of Concerns**: Each layer has a clear responsibility
2. **DRY**: Reusable functions and components
3. **Type Safety**: TypeScript everywhere
4. **Validation**: Zod schemas for all inputs
5. **Error Handling**: Consistent error patterns
6. **Documentation**: Inline comments and README files

