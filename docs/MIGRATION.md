# Migration Guide

## Database Migration

The Prisma schema has been completely redesigned. You'll need to run migrations to update your database.

### Option 1: Fresh Start (Recommended for Development)

If you're okay with losing existing data:

```bash
# Reset the database
npx prisma migrate reset

# This will:
# 1. Drop the database
# 2. Create a new database
# 3. Apply all migrations
# 4. Run seed script (if exists)
```

### Option 2: Create New Migration

If you want to preserve data (may require manual data migration):

```bash
# Create a new migration
npx prisma migrate dev --name enhanced_schema

# Review the migration SQL
# Manually migrate data if needed
# Apply the migration
```

### Option 3: Manual Migration

For production or when you need to preserve data:

1. **Backup your database**
   ```bash
   pg_dump your_database > backup.sql
   ```

2. **Review the new schema** in `prisma/schema.prisma`

3. **Create migration**
   ```bash
   npx prisma migrate dev --create-only --name enhanced_schema
   ```

4. **Edit the migration SQL** to handle data migration:
   - Map existing `userid` to `userId` in Job model
   - Add default roles to existing users
   - Migrate existing data to new structure

5. **Apply migration**
   ```bash
   npx prisma migrate deploy
   ```

## Schema Changes Summary

### New Models
- `Company` - Company profiles
- `SavedJob` - Bookmarked jobs
- `Message` - Direct messaging
- `Notification` - User notifications
- `Resume` - Resume storage
- `UserSkill` - User skills
- `ActivityLog` - Analytics

### Enhanced Models
- `User` - Added role, bio, phone, location, password
- `Job` - Added slug, remote, jobType, experienceLevel, category, salary range, status, featured, views
- `Application` - Added coverLetter, resumeUrl, enhanced status enum

### Removed/Changed
- `Job.userid` → `Job.userId` (camelCase)
- Application status is now an enum instead of string

## Code Migration

### Update Imports

Old API routes need to be updated to use new services:

**Before:**
```typescript
import { prisma } from "../../lib/prisma";
const jobs = await prisma.job.findMany();
```

**After:**
```typescript
import * as jobService from "@/services/job.service";
const result = await jobService.searchJobs(filters);
```

### Update Components

Components using old API endpoints need to be updated:

**Before:**
```typescript
fetch('/api/get-jobs')
```

**After:**
```typescript
fetch('/api/jobs?page=1&limit=12')
```

## Environment Variables

Add these to your `.env`:

```env
# Required
DATABASE_URL="postgresql://..."
AUTH_SECRET="..."
NEXTAUTH_URL="http://localhost:3000"

# Optional
GITHUB_CLIENT_ID="..."
GITHUB_CLIENT_SECRET="..."
OPENAI_API_KEY="..."
```

## Testing After Migration

1. **Test Authentication**
   - Sign in with GitHub
   - Sign in with credentials (if implemented)

2. **Test Job Creation**
   - Create a job as recruiter
   - Verify all fields are saved

3. **Test Job Search**
   - Search with filters
   - Verify pagination

4. **Test Applications**
   - Apply for a job
   - Update application status

5. **Test Saved Jobs**
   - Save a job
   - View saved jobs

## Rollback Plan

If you need to rollback:

```bash
# Revert to previous migration
npx prisma migrate resolve --rolled-back <migration_name>

# Or restore from backup
psql your_database < backup.sql
```

## Common Issues

### Issue: Foreign Key Constraint Errors
**Solution**: Ensure all referenced records exist before creating relationships.

### Issue: Enum Values Not Recognized
**Solution**: Regenerate Prisma client:
```bash
npx prisma generate
```

### Issue: Type Errors
**Solution**: Restart TypeScript server in your IDE and ensure all dependencies are installed.

## Next Steps

After migration:

1. Update existing user roles if needed
2. Create company profiles for existing recruiters
3. Migrate existing job data to new structure
4. Test all functionality
5. Deploy to staging environment first

