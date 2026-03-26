# 🔧 HireVerse Backend Development Plan

## Complete Backend Architecture & Implementation Guide

---

## 📋 Table of Contents

1. [Feature Priority Matrix](#-feature-priority-matrix)
2. [Technology Stack](#-technology-stack)
3. [System Architecture](#-system-architecture)
4. [Database Schema](#-database-schema)
5. [API Endpoints](#-api-endpoints)
6. [Core Services](#-core-services)
7. [Development Phases](#-development-phases)

---

## 🎯 Feature Priority Matrix

### Priority Definitions

| Priority | Label | Definition | Timeline |
|----------|-------|------------|----------|
| **P0** | 🔴 Critical | Must have for MVP | Week 1-2 |
| **P1** | 🟠 High | Core functionality | Week 3-4 |
| **P2** | 🟡 Medium | Important UX features | Week 5-6 |
| **P3** | 🟢 Low | Nice to have | Week 7-8 |
| **P4** | 🔵 Future | Post-MVP backlog | Later |

---

### 🔐 Authentication & Authorization

| Feature | Priority | Endpoints |
|---------|----------|-----------|
| Email/Password Login | 🔴 P0 | `POST /auth/login` |
| User Registration | 🔴 P0 | `POST /auth/register` |
| JWT Tokens | 🔴 P0 | `POST /auth/refresh` |
| Password Reset | 🔴 P0 | `POST /auth/forgot-password` |
| Role-Based Access | 🔴 P0 | Middleware |
| Session Management | 🟠 P1 | `GET /auth/sessions` |
| OAuth (Google) | 🟡 P2 | `GET /auth/oauth/google` |
| MFA (TOTP) | 🟡 P2 | `POST /auth/mfa/enable` |
| SSO (SAML) | 🟢 P3 | Enterprise only |
| API Keys | 🟢 P3 | `POST /auth/api-keys` |

---

### 💼 Job Management

| Feature | Priority | Endpoints |
|---------|----------|-----------|
| Create/Edit Job | 🔴 P0 | `POST/PUT /jobs` |
| List/Filter Jobs | 🔴 P0 | `GET /jobs` |
| Job Status Flow | 🔴 P0 | `PUT /jobs/:id/status` |
| Public Apply Link | 🔴 P0 | Auto-generated |
| AI Skill Extraction | 🟠 P1 | Background worker |
| Job Templates | 🟡 P2 | `POST /job-templates` |
| Job Cloning | 🟡 P2 | `POST /jobs/:id/clone` |
| Job Analytics | 🟡 P2 | `GET /jobs/:id/analytics` |
| Bulk Import | 🟢 P3 | `POST /jobs/import` |
| Job Board Posting | 🔵 P4 | LinkedIn, Indeed |

---

### 👥 Candidate Management

| Feature | Priority | Endpoints |
|---------|----------|-----------|
| Create Candidate | 🔴 P0 | `POST /candidates` |
| List/Search Candidates | 🔴 P0 | `GET /candidates` |
| Candidate Profile | 🔴 P0 | `GET /candidates/:id` |
| Stage Management | 🔴 P0 | `PUT /candidates/:id/stage` |
| Resume Upload | 🔴 P0 | `POST /candidates/:id/resume` |
| Notes & Comments | 🟠 P1 | `POST /candidates/:id/notes` |
| Activity Timeline | 🟠 P1 | `GET /candidates/:id/timeline` |
| AI Resume Parsing | 🟠 P1 | Background worker |
| AI Match Score | 🟠 P1 | Background worker |
| AI Summary | 🟠 P1 | Background worker |
| Bulk Actions | 🟡 P2 | `PUT /candidates/bulk` |
| Candidate Merge | 🟡 P2 | `POST /candidates/merge` |
| Tags & Labels | 🟡 P2 | `POST /candidates/:id/tags` |
| Export (CSV) | 🟢 P3 | `GET /candidates/export` |
| Candidate Portal | 🟢 P3 | Self-service |

---

### 📋 Assessment Engine

| Feature | Priority | Endpoints |
|---------|----------|-----------|
| Send Assessment | 🔴 P0 | `POST /assessments/send` |
| Get Assessment | 🔴 P0 | `GET /assessments/:token` |
| Start Assessment | 🔴 P0 | `POST /assessments/:token/start` |
| Submit Answers | 🔴 P0 | `POST /assessments/:token/submit` |
| View Results | 🔴 P0 | `GET /assessments/:id/results` |
| AI Question Gen | 🔴 P0 | Background worker |
| Timer (Server-side) | 🔴 P0 | Middleware |
| Browser Fingerprint | 🟠 P1 | Middleware |
| Link Expiry (24h) | 🟠 P1 | Cron job |
| Tab Switch Detection | 🟠 P1 | `POST /assessments/:token/event` |
| Topic Breakdown | 🟠 P1 | `GET /assessments/:id/breakdown` |
| Question Bank | 🟡 P2 | `POST /questions` |
| Bulk Send | 🟡 P2 | `POST /assessments/bulk-send` |
| Re-assessment | 🟡 P2 | `POST /assessments/:id/resend` |
| Proctoring | 🟢 P3 | WebRTC |
| Coding Challenges | 🔵 P4 | Sandboxed runtime |

---

### 📅 Interviews

| Feature | Priority | Endpoints |
|---------|----------|-----------|
| Schedule Interview | 🟠 P1 | `POST /interviews` |
| List Interviews | 🟠 P1 | `GET /interviews` |
| Update/Cancel | 🟠 P1 | `PUT/DELETE /interviews/:id` |
| Feedback Form | 🟠 P1 | `POST /interviews/:id/feedback` |
| Calendar Sync | 🟡 P2 | Google/Outlook OAuth |
| Scorecards | 🟡 P2 | Structured evaluation |
| Video Interview | 🔵 P4 | Built-in |

---

### 📧 Notifications

| Feature | Priority | Endpoints |
|---------|----------|-----------|
| Email Templates | 🔴 P0 | `POST /email-templates` |
| Transactional Email | 🔴 P0 | Resend API |
| Template Variables | 🟠 P1 | `{{candidateName}}` |
| In-App Notifications | 🟡 P2 | WebSocket |
| Email Tracking | 🟡 P2 | Open/click webhooks |
| Bulk Email | 🟢 P3 | `POST /emails/bulk` |
| SMS | 🔵 P4 | Twilio |

---

### 📊 Analytics

| Feature | Priority | Endpoints |
|---------|----------|-----------|
| Dashboard Stats | 🟠 P1 | `GET /analytics/dashboard` |
| Pipeline Metrics | 🟠 P1 | `GET /analytics/pipeline` |
| Assessment Analytics | 🟡 P2 | `GET /analytics/assessments` |
| Time-to-Hire | 🟡 P2 | `GET /analytics/velocity` |
| Source Analysis | 🟡 P2 | `GET /analytics/sources` |
| Custom Reports | 🟢 P3 | `POST /reports` |
| Scheduled Reports | 🟢 P3 | Cron + email |

---

## 💻 Technology Stack

```
┌────────────────────────────────────────────────────────────┐
│                    RECOMMENDED STACK                        │
├────────────────────────────────────────────────────────────┤
│                                                             │
│  RUNTIME & FRAMEWORK                                        │
│  • Node.js 20 LTS                                          │
│  • Next.js 14 API Routes                                   │
│  • TypeScript 5.x                                          │
│  • FastAPI (Python) - AI service                           │
│                                                             │
│  DATABASE                                                   │
│  • PostgreSQL 16 + pgvector                                │
│  • Prisma ORM                                              │
│  • Redis (Upstash)                                         │
│                                                             │
│  AI / ML                                                    │
│  • OpenAI GPT-4 Turbo                                      │
│  • sentence-transformers (embeddings)                       │
│  • LangChain                                               │
│                                                             │
│  INFRASTRUCTURE                                             │
│  • Vercel (hosting)                                        │
│  • PlanetScale (database)                                  │
│  • Cloudflare R2 (storage)                                 │
│  • Resend (email)                                          │
│  • BullMQ (job queue)                                      │
│                                                             │
│  MONITORING                                                 │
│  • Sentry (errors)                                         │
│  • Axiom (logs)                                            │
│  • Checkly (uptime)                                        │
│                                                             │
└────────────────────────────────────────────────────────────┘
```

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT LAYER                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │  Recruiter  │  │  Candidate  │  │   Public    │         │
│  │    App      │  │   Portal    │  │   Careers   │         │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘         │
└─────────┼────────────────┼────────────────┼─────────────────┘
          └────────────────┼────────────────┘
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                     API GATEWAY                              │
│  Rate Limiting │ JWT Auth │ Validation │ CORS               │
└────────────────────────────┬────────────────────────────────┘
                             │
         ┌───────────────────┼───────────────────┐
         ▼                   ▼                   ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│   CORE API      │ │  ASSESSMENT     │ │   AI SERVICE    │
│   (Next.js)     │ │   SERVICE       │ │   (FastAPI)     │
├─────────────────┤ ├─────────────────┤ ├─────────────────┤
│ • Auth          │ │ • Generate MCQs │ │ • Resume Parse  │
│ • Jobs CRUD     │ │ • Deliver Test  │ │ • Skill Match   │
│ • Candidates    │ │ • Score         │ │ • Summaries     │
│ • Pipeline      │ │ • Proctor       │ │ • Question Gen  │
│ • Interviews    │ │ • Security      │ │ • Embeddings    │
└────────┬────────┘ └────────┬────────┘ └────────┬────────┘
         │                   │                   │
         └───────────────────┼───────────────────┘
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                      DATA LAYER                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ PostgreSQL  │  │    Redis    │  │  S3 / R2    │         │
│  │ + pgvector  │  │   (Cache)   │  │  (Storage)  │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
└─────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                   BACKGROUND WORKERS                         │
│  • Resume Parsing    • Email Queue      • Cleanup           │
│  • Matching          • Report Gen       • Assessment Expiry │
│  • Question Gen      • Webhooks         • Analytics Rollup  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Schema (Key Tables)

### Core Entities

```sql
-- Company (Multi-tenant)
Company: id, name, slug, logo, settings

-- Users
User: id, email, name, role, companyId, mfaEnabled

-- Jobs
Job: id, title, description, requirements[], skills[], 
     status, location, salary, companyId

-- Candidates
Candidate: id, email, name, resumeUrl, resumeParsed,
           aiSummary, skillMatch, stage, jobId

-- Assessments
Assessment: id, sessionToken, candidateId, jobId,
            questionIds[], status, score, expiresAt,
            browserFingerprint, tabSwitchCount

-- Questions
Question: id, text, options[], correctAnswer, difficulty,
          category, isAiGenerated, jobId

-- Responses
Response: id, assessmentId, questionId, selectedAnswer,
          isCorrect, timeTaken

-- Interviews
Interview: id, candidateId, scheduledAt, type, status,
           feedback, rating

-- Activity Logs
ActivityLog: id, action, entityType, entityId, userId,
             details, createdAt
```

### Enums

```typescript
enum UserRole {
  ADMIN, HIRING_MANAGER, RECRUITER, INTERVIEWER, VIEWER
}

enum JobStatus {
  DRAFT, ACTIVE, PAUSED, CLOSED, ARCHIVED
}

enum CandidateStage {
  APPLIED, SCREENING, SHORTLISTED, ASSESSMENT_SENT,
  ASSESSMENT_COMPLETED, INTERVIEW, OFFER, HIRED, REJECTED
}

enum AssessmentStatus {
  PENDING, IN_PROGRESS, COMPLETED, PASSED, FAILED, EXPIRED
}

enum QuestionDifficulty {
  EASY, MEDIUM, HARD
}
```

---

## 🔌 API Endpoints Summary

### Authentication
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
GET    /api/auth/me
POST   /api/auth/mfa/enable
```

### Jobs
```
GET    /api/jobs
POST   /api/jobs
GET    /api/jobs/:id
PUT    /api/jobs/:id
DELETE /api/jobs/:id
POST   /api/jobs/:id/publish
POST   /api/jobs/:id/close
GET    /api/jobs/:id/candidates
```

### Candidates
```
GET    /api/candidates
POST   /api/candidates
GET    /api/candidates/:id
PUT    /api/candidates/:id
PUT    /api/candidates/:id/stage
POST   /api/candidates/:id/resume
POST   /api/candidates/:id/notes
GET    /api/candidates/:id/timeline
POST   /api/candidates/:id/parse
```

### Assessments
```
POST   /api/assessments/send
GET    /api/assessments/:token          (public)
POST   /api/assessments/:token/start    (public)
POST   /api/assessments/:token/submit   (public)
GET    /api/assessments/:id/results
POST   /api/assessments/:token/event    (tab switch, etc.)
```

### Questions
```
GET    /api/questions
POST   /api/questions
POST   /api/questions/generate
DELETE /api/questions/:id
```

### Interviews
```
GET    /api/interviews
POST   /api/interviews
PUT    /api/interviews/:id
DELETE /api/interviews/:id
POST   /api/interviews/:id/feedback
```

### Analytics
```
GET    /api/analytics/dashboard
GET    /api/analytics/pipeline
GET    /api/analytics/assessments
```

### Public (No Auth)
```
GET    /api/public/jobs
GET    /api/public/jobs/:slug
POST   /api/public/apply
```

---

## ⚡ Core Services

### 1. Assessment Service Flow

```
┌─────────────────────────────────────────────────────────────┐
│                  ASSESSMENT FLOW                             │
└─────────────────────────────────────────────────────────────┘

1. SEND ASSESSMENT
   Recruiter → POST /assessments/send
   │
   ├─ Validate candidate exists
   ├─ Generate unique sessionToken
   ├─ AI generates 20 questions
   ├─ Store assessment (expires in 24h)
   ├─ Update candidate stage → ASSESSMENT_SENT
   ├─ Queue email with link
   └─ Return { assessmentId, link }

2. CANDIDATE OPENS LINK
   GET /assessments/:token
   │
   ├─ Validate token not expired
   ├─ Validate not already completed
   ├─ Return questions (without answers!)
   └─ Record browserFingerprint

3. START ASSESSMENT
   POST /assessments/:token/start
   │
   ├─ Validate same browser fingerprint
   ├─ Set startedAt = now()
   ├─ Set status = IN_PROGRESS
   └─ Start server-side timer

4. SUBMIT ANSWERS
   POST /assessments/:token/submit
   │
   ├─ Validate within time limit
   ├─ Calculate score
   ├─ Save responses
   ├─ Generate topic breakdown
   ├─ Update assessment status (PASSED/FAILED)
   ├─ Update candidate stage
   ├─ Notify recruiter
   └─ Cleanup session data
```

### 2. AI Resume Processing Pipeline

```
RESUME UPLOAD
     │
     ▼
┌─────────────────┐
│  File Ingestion │
├─────────────────┤
│ • PDF/DOC/DOCX  │
│ • S3 Upload     │
│ • Hash for dupe │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Text Extract   │
├─────────────────┤
│ • pdf-parse     │
│ • mammoth       │
│ • OCR fallback  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   AI Parsing    │
├─────────────────┤
│ • GPT-4 prompt  │
│ • Structured    │
│   JSON output   │
│ • Validation    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Skill Matching  │
├─────────────────┤
│ • Embeddings    │
│ • Cosine sim    │
│ • Score 0-100   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  AI Summary     │
├─────────────────┤
│ • 2-3 sentences │
│ • Key strengths │
│ • Experience    │
└────────┬────────┘
         │
         ▼
    DB UPDATE
    • resumeParsed
    • aiSummary
    • skillMatch
    • matchingSkills[]
    • missingSkills[]
```

### 3. Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  LAYER 1: API GATEWAY                                        │
│  ├─ Rate limiting (100 req/min per IP)                      │
│  ├─ CORS whitelist                                          │
│  ├─ Request size limits                                     │
│  └─ Input sanitization                                      │
│                                                              │
│  LAYER 2: AUTHENTICATION                                     │
│  ├─ JWT with short expiry (1h)                              │
│  ├─ Refresh token rotation                                  │
│  ├─ Password hashing (bcrypt)                               │
│  └─ MFA support (TOTP)                                      │
│                                                              │
│  LAYER 3: AUTHORIZATION                                      │
│  ├─ Role-based access control                               │
│  ├─ Resource-level permissions                              │
│  ├─ Company isolation (multi-tenant)                        │
│  └─ Audit logging                                           │
│                                                              │
│  LAYER 4: ASSESSMENT SECURITY                                │
│  ├─ Browser fingerprinting                                  │
│  ├─ One-time tokens                                         │
│  ├─ 24h link expiry                                         │
│  ├─ Tab switch detection                                    │
│  ├─ Server-side timer                                       │
│  └─ Auto-cleanup after submit                               │
│                                                              │
│  LAYER 5: DATA PROTECTION                                    │
│  ├─ Encryption at rest                                      │
│  ├─ TLS 1.3 in transit                                      │
│  ├─ PII field encryption                                    │
│  └─ GDPR data export/delete                                 │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 📅 Development Phases

### Phase 1: Foundation (Week 1-2) 🔴 P0

```
□ Project setup (Next.js, Prisma, TypeScript)
□ Database schema & migrations
□ Authentication (register, login, JWT)
□ Jobs CRUD API
□ Candidates CRUD API
□ File upload (S3)
□ Basic email (Resend)
```

### Phase 2: Assessment Core (Week 3-4) 🔴 P0 + 🟠 P1

```
□ Assessment send API
□ AI question generation (OpenAI)
□ Candidate test UI API
□ Answer submission & scoring
□ Timer enforcement
□ Browser fingerprinting
□ Link expiry (24h)
□ Email notifications
```

### Phase 3: AI Features (Week 5-6) 🟠 P1

```
□ Resume parsing (GPT-4)
□ Text extraction (PDF/DOC)
□ Skill matching engine
□ Embeddings (pgvector)
□ AI summaries
□ JD skill extraction
□ Background job queue
```

### Phase 4: Polish (Week 7-8) 🟡 P2

```
□ Interview scheduling
□ Analytics dashboard
□ Topic score breakdown
□ Bulk actions
□ Email templates UI
□ Activity timeline
□ Notes & collaboration
□ Performance optimization
```

### Post-MVP 🟢 P3 + 🔵 P4

```
□ OAuth (Google, Microsoft)
□ MFA
□ Calendar sync
□ Custom reports
□ Webhooks
□ Public API
□ Video interviews
□ Mobile app
```

---

## 📊 Estimated Costs (Monthly)

| Service | Tier | Est. Cost |
|---------|------|-----------|
| Vercel | Pro | $20 |
| PlanetScale | Scaler | $29 |
| Upstash Redis | Pay-as-go | $10 |
| Cloudflare R2 | Usage | $5 |
| Resend | Pro | $20 |
| OpenAI | Usage | $50-200 |
| Sentry | Team | $26 |
| **Total** | | **$160-310/mo** |

---

## 🚀 Quick Start

```bash
# 1. Clone and install
pnpm install

# 2. Setup environment
cp .env.example .env.local
# Fill in DATABASE_URL, OPENAI_API_KEY, etc.

# 3. Database
pnpm prisma generate
pnpm prisma db push

# 4. Seed data
pnpm prisma db seed

# 5. Run development
pnpm dev
```

---

## ✅ Ready to Build?

This plan provides a complete roadmap from MVP to production.

**Next Steps:**
1. Set up the project structure
2. Create Prisma schema
3. Build P0 APIs first
4. Add AI features in Phase 3
5. Polish and ship!
