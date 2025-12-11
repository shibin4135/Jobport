# JobPort - Production-Grade Job Portal Platform

A comprehensive, scalable job portal built with Next.js, TypeScript, Prisma, and PostgreSQL. This platform connects job seekers with recruiters through an intuitive interface with advanced features like AI-powered recommendations, resume parsing, messaging, and analytics.

## 🚀 Features

### Core Features
- **Multi-role Authentication**: Job Seekers, Recruiters, and Admins with role-based access control
- **Advanced Job Search**: Full-text search with filters (category, experience, salary, location, job type)
- **Job Management**: Create, update, and manage job postings with rich metadata
- **Application Tracking**: Complete application lifecycle management with status updates
- **Resume Upload & Parsing**: Automatic extraction of skills, experience, and education from PDF resumes
- **AI-Powered Recommendations**: Smart job matching based on user profile and skills
- **Saved Jobs**: Bookmark favorite jobs for later
- **Messaging System**: Direct communication between applicants and recruiters
- **Notifications**: Real-time notifications for applications, messages, and updates
- **Company Profiles**: Rich company profiles with branding and job listings
- **Analytics Dashboards**: Comprehensive analytics for recruiters and admins
- **Dark Mode**: Full dark mode support with theme toggle

### Technical Features
- **Type-Safe API**: Fully typed API routes with Zod validation
- **Service Layer Architecture**: Clean separation of business logic
- **Rate Limiting**: API protection against abuse
- **Error Handling**: Centralized error handling middleware
- **SEO Optimized**: Metadata, structured data, and sitemap support
- **Responsive Design**: Mobile-first, fully responsive UI
- **Performance Optimized**: Optimized queries, caching, and lazy loading

## 📋 Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- PostgreSQL database
- GitHub OAuth credentials (for GitHub login)
- OpenAI API key (optional, for enhanced AI recommendations)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Jobport
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   # Database
   DATABASE_URL="postgresql://user:password@localhost:5432/jobport?schema=public"

   # NextAuth
   AUTH_SECRET="your-secret-key-here"
   NEXTAUTH_URL="http://localhost:3000"

   # GitHub OAuth (optional)
   GITHUB_CLIENT_ID="your-github-client-id"
   GITHUB_CLIENT_SECRET="your-github-client-secret"

   # OpenAI (optional, for AI recommendations)
   OPENAI_API_KEY="your-openai-api-key"

   # Email (optional, for notifications)
   SMTP_HOST="smtp.example.com"
   SMTP_PORT=587
   SMTP_USER="your-email@example.com"
   SMTP_PASSWORD="your-email-password"
   ```

4. **Run database migrations**
   ```bash
   npx prisma migrate dev
   ```

5. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
Jobport/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/
│   │   ├── api/               # API routes
│   │   │   ├── jobs/         # Job endpoints
│   │   │   ├── applications/ # Application endpoints
│   │   │   ├── messages/     # Messaging endpoints
│   │   │   ├── notifications/# Notification endpoints
│   │   │   └── upload/       # File upload endpoints
│   │   ├── (auth)/           # Auth pages
│   │   ├── (dashboard)/      # Dashboard pages
│   │   ├── jobs/             # Job listing pages
│   │   └── layout.tsx        # Root layout
│   ├── components/
│   │   ├── ui/               # ShadCN UI components
│   │   ├── jobs/             # Job-specific components
│   │   ├── dashboard/       # Dashboard components
│   │   └── forms/            # Form components
│   ├── services/             # Business logic layer
│   │   ├── job.service.ts
│   │   ├── application.service.ts
│   │   ├── user.service.ts
│   │   ├── message.service.ts
│   │   ├── notification.service.ts
│   │   ├── company.service.ts
│   │   ├── recommendation.service.ts
│   │   ├── resume.service.ts
│   │   └── analytics.service.ts
│   ├── middleware/          # Middleware functions
│   │   ├── auth.ts          # Authentication middleware
│   │   └── rateLimit.ts     # Rate limiting
│   ├── lib/
│   │   ├── validations/     # Zod schemas
│   │   ├── constants/       # App constants
│   │   └── utils.ts         # Utility functions
│   └── types/               # TypeScript types
├── public/                   # Static assets
└── package.json
```

## 🗄️ Database Schema

The database includes the following main models:

- **User**: Users with roles (JOB_SEEKER, RECRUITER, ADMIN)
- **Company**: Company profiles linked to recruiters
- **Job**: Job postings with rich metadata
- **Application**: Job applications with status tracking
- **SavedJob**: Bookmarked jobs
- **Message**: Direct messages between users
- **Notification**: User notifications
- **Resume**: Resume files with parsed data
- **UserSkill**: User skills and proficiency levels
- **ActivityLog**: Analytics and activity tracking

See `prisma/schema.prisma` for the complete schema.

## 🔌 API Endpoints

### Jobs
- `GET /api/jobs` - Search and filter jobs
- `GET /api/jobs/[id]` - Get job by ID
- `GET /api/jobs/featured` - Get featured jobs
- `GET /api/jobs/recommendations` - Get AI recommendations
- `POST /api/jobs` - Create job (Recruiter only)
- `PATCH /api/jobs/[id]` - Update job
- `DELETE /api/jobs/[id]` - Delete job

### Applications
- `GET /api/applications` - Get user's applications
- `GET /api/applications/[id]` - Get application by ID
- `POST /api/applications` - Submit application
- `PATCH /api/applications/[id]` - Update application status (Recruiter)
- `DELETE /api/applications/[id]` - Withdraw application

### Saved Jobs
- `GET /api/saved-jobs` - Get saved jobs
- `POST /api/saved-jobs` - Save a job
- `DELETE /api/saved-jobs?jobId=...` - Unsave a job

### Messages
- `GET /api/messages` - Get conversations
- `POST /api/messages` - Send message

### Upload
- `POST /api/upload/resume` - Upload and parse resume

See `docs/API.md` for complete API documentation.

## 🎨 UI Components

The project uses ShadCN UI components built on Radix UI:

- Button, Card, Input, Textarea, Select
- Badge, Separator, Skeleton
- Toast notifications (Sonner)
- Theme toggle for dark mode

All components are fully typed and customizable.

## 🔐 Authentication & Authorization

- **NextAuth.js** for authentication
- **GitHub OAuth** provider
- **Credentials** provider (email/password)
- **Role-based access control** (RBAC)
- Protected routes with middleware

## 📊 Analytics

- **Job Seeker Dashboard**: Application tracking, saved jobs
- **Recruiter Dashboard**: Job management, applicant analytics
- **Admin Dashboard**: Platform-wide analytics and monitoring

## 🚧 Development Status

### ✅ Completed
- [x] Database schema redesign
- [x] Service layer architecture
- [x] API routes with validation
- [x] Role-based access control
- [x] Job search and filtering
- [x] Application management
- [x] Saved jobs functionality
- [x] Messaging system
- [x] Notification system
- [x] Resume upload and parsing
- [x] AI recommendations (basic)
- [x] Analytics services
- [x] Dark mode support
- [x] UI components

### 🚧 In Progress / TODO
- [ ] Complete UI pages implementation
- [ ] Email notification service
- [ ] Enhanced AI recommendations with OpenAI
- [ ] Recruiter dashboard UI
- [ ] Admin dashboard UI
- [ ] Company profile pages
- [ ] SEO optimization (sitemap, structured data)
- [ ] File upload to cloud storage (S3)
- [ ] Comprehensive testing
- [ ] Performance optimization
- [ ] Documentation completion

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run type checking
npm run type-check

# Run linter
npm run lint
```

## 📦 Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Prisma for the excellent ORM
- ShadCN for the beautiful UI components
- Radix UI for accessible primitives

## 📧 Contact

For questions or support, please open an issue on GitHub.

---

**Built with ❤️ using Next.js, TypeScript, Prisma, and TailwindCSS**
