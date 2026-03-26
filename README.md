# HireVerse — AI-Powered Candidate Assessment Portal

A full-stack ATS (Applicant Tracking System) with AI resume parsing, semantic skill matching, and dynamic MCQ assessment generation.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: NextAuth.js (Credentials)
- **AI**: OpenAI GPT-4 Turbo
- **Storage**: AWS S3 / Cloudflare R2
- **Email**: Resend
- **Queue**: BullMQ + Redis
- **Styling**: Tailwind CSS + shadcn/ui

---

## Quick Start

### 1. Install dependencies
```bash
pnpm install
```

### 2. Start infrastructure (PostgreSQL + Redis)
```bash
docker-compose up -d
```

### 3. Configure environment
```bash
cp .env.example .env.local
# Fill in your values in .env.local
```

### 4. Set up the database
```bash
pnpm prisma:generate   # Generate Prisma client
pnpm prisma:migrate    # Run migrations
pnpm prisma:seed       # Seed with demo data
```

### 5. Start the development server
```bash
pnpm dev
```

### 6. Start the background worker (separate terminal)
```bash
pnpm worker
```

---

## Demo Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@acmecorp.com | password123 |
| Recruiter | recruiter@acmecorp.com | password123 |

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register company + admin user |
| POST | `/api/auth/signin` | Login (NextAuth) |
| GET | `/api/auth/me` | Get current user |

### Jobs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/jobs` | List jobs (with filters) |
| POST | `/api/jobs` | Create job |
| GET | `/api/jobs/:id` | Get job details |
| PUT | `/api/jobs/:id` | Update job |
| DELETE | `/api/jobs/:id` | Archive job |
| POST | `/api/jobs/:id/publish` | Publish job |
| POST | `/api/jobs/:id/close` | Close job |

### Candidates
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/candidates` | List candidates (with filters) |
| POST | `/api/candidates` | Create candidate manually |
| GET | `/api/candidates/:id` | Get candidate details |
| PUT | `/api/candidates/:id` | Update candidate |
| PUT | `/api/candidates/:id/stage` | Update pipeline stage |
| POST | `/api/candidates/:id/resume` | Upload resume |
| POST | `/api/candidates/:id/parse` | Trigger AI resume parse |
| GET | `/api/candidates/:id/notes` | Get notes |
| POST | `/api/candidates/:id/notes` | Add note |
| GET | `/api/candidates/:id/timeline` | Get activity timeline |

### Assessments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/assessments/send` | Generate + send assessment |
| GET | `/api/assessments/:token` | Get assessment (public) |
| POST | `/api/assessments/:token/start` | Start assessment |
| POST | `/api/assessments/:token/submit` | Submit answers |
| POST | `/api/assessments/:token/event` | Log security event |
| GET | `/api/assessments/results/:id` | Get results (recruiter) |

### Questions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/questions` | List question bank |
| POST | `/api/questions` | Create question manually |
| POST | `/api/questions/generate` | AI-generate questions for job |
| DELETE | `/api/questions/:id` | Delete question |

### Interviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/interviews` | List interviews |
| POST | `/api/interviews` | Schedule interview |
| PUT | `/api/interviews/:id` | Update interview |
| DELETE | `/api/interviews/:id` | Cancel interview |
| POST | `/api/interviews/:id/feedback` | Submit feedback |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/dashboard` | Dashboard overview |
| GET | `/api/analytics/pipeline` | Pipeline breakdown |

### Public (no auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/public/jobs` | Browse active jobs |
| GET | `/api/public/jobs/:slug` | Get job by slug or code |
| POST | `/api/public/apply` | Submit application |

### Settings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/settings` | Get company settings |
| PUT | `/api/settings` | Update company settings |

---

## Key Features

- **AI Resume Parsing**: Extracts structured data (skills, experience, education) from PDF/DOC resumes using GPT-4
- **Semantic Skill Matching**: AI scores candidates against job requirements (0–100%)
- **Dynamic Question Generation**: GPT-4 generates role-specific MCQ assessments
- **Secure Assessment Delivery**: Tab-switch detection, browser fingerprinting, time limits
- **Auto-grading**: Instant scoring with topic-wise breakdown
- **Email Automation**: Sends assessment invites and completion notifications via Resend
- **Background Processing**: BullMQ workers for non-blocking resume parsing and email sending
- **Full ATS Pipeline**: APPLIED → SCREENING → SHORTLISTED → ASSESSMENT → INTERVIEW → OFFER → HIRED

---

## Project Structure

```
.
├── app/
│   ├── api/
│   │   ├── auth/           # Register, NextAuth, Me
│   │   ├── jobs/           # Jobs CRUD + publish/close
│   │   ├── candidates/     # Candidates CRUD + stage/resume/notes
│   │   ├── assessments/    # Send + take + submit + results
│   │   ├── questions/      # Question bank + AI generate
│   │   ├── interviews/     # Interview scheduling + feedback
│   │   ├── analytics/      # Dashboard + pipeline
│   │   ├── public/         # Apply page + job listing
│   │   └── settings/       # Company settings
├── lib/
│   ├── ai/                 # parse-resume, match-skills, generate-questions, process-resume
│   ├── queue/              # BullMQ queues + workers
│   ├── auth.ts             # NextAuth config + helpers
│   ├── prisma.ts           # Prisma singleton
│   ├── storage.ts          # S3/R2 file operations
│   ├── email.ts            # Resend email + templates
│   └── file-utils.ts       # PDF/DOC text extraction
├── prisma/
│   ├── schema.prisma       # Full database schema
│   └── seed.ts             # Demo data seeder
├── types/
│   └── next-auth.d.ts      # NextAuth type extensions
├── middleware.ts            # Route protection
├── docker-compose.yml       # PostgreSQL + Redis
└── .env.example            # Environment variables template
```
