# HireVerse Backend Architecture Plan

## Executive Summary

A complete backend system for an AI-powered recruitment platform that handles job postings, candidate management, automated assessments, and intelligent matching.

---

## 1. System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│  Next.js Frontend  │  Candidate Portal  │  Mobile App (Future)              │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              API GATEWAY                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│  Rate Limiting  │  Authentication  │  Request Validation  │  CORS           │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
┌──────────────────────┐ ┌──────────────────┐ ┌──────────────────────┐
│   CORE API SERVICE   │ │  ASSESSMENT SVC  │ │    AI SERVICE        │
├──────────────────────┤ ├──────────────────┤ ├──────────────────────┤
│ • Jobs CRUD          │ │ • Question Bank  │ │ • Resume Parser      │
│ • Candidates CRUD    │ │ • Test Sessions  │ │ • Skill Matcher      │
│ • Pipeline Mgmt      │ │ • Auto Grading   │ │ • AI Summaries       │
│ • User Auth          │ │ • Proctoring     │ │ • Question Generator │
└──────────────────────┘ └──────────────────┘ └──────────────────────┘
          │                       │                       │
          └───────────────────────┼───────────────────────┘
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            DATA LAYER                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│  PostgreSQL (Primary)  │  Redis (Cache/Sessions)  │  S3 (File Storage)      │
└─────────────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         BACKGROUND SERVICES                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│  Email Queue (Bull)  │  Scheduled Jobs  │  Webhook Handlers  │  Analytics   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Technology Stack

### Primary Stack (Recommended)

| Layer | Technology | Justification |
|-------|------------|---------------|
| **Runtime** | Node.js 20 LTS | JavaScript ecosystem, async I/O |
| **Framework** | Next.js 14 API Routes | Unified codebase, serverless-ready |
| **ORM** | Prisma | Type-safe, migrations, excellent DX |
| **Database** | PostgreSQL 16 | ACID, JSON support, full-text search |
| **Cache** | Redis | Sessions, rate limiting, job queues |
| **File Storage** | AWS S3 / Cloudflare R2 | Resume storage, scalable |
| **Email** | Resend / SendGrid | Transactional emails |
| **Auth** | NextAuth.js + JWT | OAuth, credentials, session management |
| **AI/ML** | OpenAI API | Resume parsing, summaries, questions |
| **Queue** | Bull / BullMQ | Background jobs, email sending |
| **Search** | PostgreSQL Full-Text / Meilisearch | Candidate search |
| **Hosting** | Vercel + PlanetScale/Supabase | Serverless, auto-scaling |

### Alternative Stack (Self-Hosted)

| Layer | Technology |
|-------|------------|
| **Framework** | Express.js / Fastify |
| **Database** | PostgreSQL (self-managed) |
| **Hosting** | Docker + Kubernetes |
| **Email** | AWS SES |

---

## 3. Database Schema

### 3.1 Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────────┐
│   Company   │───┬──▶│    User     │───┬──▶│   ActivityLog   │
└─────────────┘   │   └─────────────┘   │   └─────────────────┘
                  │          │          │
                  │          ▼          │
                  │   ┌─────────────┐   │
                  └──▶│     Job     │◀──┘
                      └─────────────┘
                             │
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
       ┌───────────┐  ┌────────────┐  ┌──────────────┐
       │ Candidate │  │  Question  │  │ JobRequirement│
       └───────────┘  └────────────┘  └──────────────┘
              │              │
              ▼              │
       ┌───────────┐         │
       │Assessment │◀────────┘
       └───────────┘
              │
              ▼
       ┌───────────┐
       │ Response  │
       └───────────┘
```

### 3.2 Complete Schema (Prisma)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// COMPANY & USER MANAGEMENT
// ============================================

model Company {
  id        String   @id @default(cuid())
  name      String
  logo      String?
  website   String?
  industry  String?
  size      String?  // "1-10", "11-50", "51-200", "201-500", "500+"
  
  users     User[]
  jobs      Job[]
  settings  CompanySettings?
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model CompanySettings {
  id                    String  @id @default(cuid())
  companyId             String  @unique
  company               Company @relation(fields: [companyId], references: [id])
  
  // Assessment Settings
  defaultAssessmentDuration Int     @default(60) // minutes
  assessmentLinkExpiry      Int     @default(7)  // days
  passingScore              Int     @default(70) // percentage
  
  // Email Settings
  senderName               String  @default("Hiring Team")
  replyToEmail             String?
  includeLogoInEmails      Boolean @default(true)
  emailTrackingEnabled     Boolean @default(true)
  
  // Notification Settings
  notifyOnNewApplication   Boolean @default(true)
  notifyOnAssessmentComplete Boolean @default(true)
  weeklyReportEnabled      Boolean @default(false)
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  passwordHash  String?
  name          String
  avatar        String?
  role          UserRole  @default(RECRUITER)
  
  companyId     String
  company       Company   @relation(fields: [companyId], references: [id])
  
  // Relations
  jobsCreated   Job[]     @relation("CreatedBy")
  notes         Note[]
  activities    ActivityLog[]
  
  // Auth
  emailVerified DateTime?
  lastLoginAt   DateTime?
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  @@index([companyId])
}

enum UserRole {
  ADMIN
  RECRUITER
  HIRING_MANAGER
  VIEWER
}

// ============================================
// JOB MANAGEMENT
// ============================================

model Job {
  id              String    @id @default(cuid())
  title           String
  slug            String    @unique
  description     String    @db.Text
  requirements    String[]
  responsibilities String[]
  
  department      String
  location        String
  locationType    LocationType @default(HYBRID)
  employmentType  EmploymentType @default(FULL_TIME)
  experienceLevel ExperienceLevel
  salaryMin       Int?
  salaryMax       Int?
  salaryCurrency  String    @default("USD")
  
  status          JobStatus @default(DRAFT)
  isRemote        Boolean   @default(false)
  applicationDeadline DateTime?
  
  // Relations
  companyId       String
  company         Company   @relation(fields: [companyId], references: [id])
  createdById     String
  createdBy       User      @relation("CreatedBy", fields: [createdById], references: [id])
  
  skills          JobSkill[]
  candidates      Candidate[]
  questions       Question[]
  assessments     Assessment[]
  
  // Metrics (denormalized for performance)
  totalApplications Int     @default(0)
  totalHired        Int     @default(0)
  
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  publishedAt     DateTime?
  closedAt        DateTime?
  
  @@index([companyId])
  @@index([status])
  @@index([createdAt])
}

model JobSkill {
  id        String   @id @default(cuid())
  jobId     String
  job       Job      @relation(fields: [jobId], references: [id], onDelete: Cascade)
  name      String
  isRequired Boolean @default(true)
  
  @@unique([jobId, name])
}

enum JobStatus {
  DRAFT
  ACTIVE
  PAUSED
  CLOSED
  ARCHIVED
}

enum LocationType {
  ONSITE
  REMOTE
  HYBRID
}

enum EmploymentType {
  FULL_TIME
  PART_TIME
  CONTRACT
  INTERNSHIP
  FREELANCE
}

enum ExperienceLevel {
  ENTRY
  MID
  SENIOR
  LEAD
  EXECUTIVE
}

// ============================================
// CANDIDATE MANAGEMENT
// ============================================

model Candidate {
  id              String    @id @default(cuid())
  
  // Basic Info
  email           String
  name            String
  phone           String?
  linkedIn        String?
  portfolio       String?
  location        String?
  
  // Resume & Parsing
  resumeUrl       String?
  resumeText      String?   @db.Text  // Extracted text for search
  resumeParsed    Json?     // Structured data from AI parsing
  
  // AI-Generated Insights
  aiSummary       String?   @db.Text
  skillMatch      Int?      // Percentage match with job
  matchingSkills  String[]
  missingSkills   String[]
  
  // Pipeline
  stage           CandidateStage @default(APPLIED)
  rating          Int?      // 1-5 stars
  
  // Relations
  jobId           String
  job             Job       @relation(fields: [jobId], references: [id])
  
  assessments     Assessment[]
  notes           Note[]
  activities      ActivityLog[]
  education       Education[]
  experience      Experience[]
  
  // Source Tracking
  source          String?   // "linkedin", "referral", "website", etc.
  referredBy      String?
  
  // Status
  isArchived      Boolean   @default(false)
  rejectionReason String?
  
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  appliedAt       DateTime  @default(now())
  
  @@unique([email, jobId])
  @@index([jobId])
  @@index([stage])
  @@index([skillMatch])
}

model Education {
  id          String    @id @default(cuid())
  candidateId String
  candidate   Candidate @relation(fields: [candidateId], references: [id], onDelete: Cascade)
  
  institution String
  degree      String
  field       String?
  startDate   DateTime?
  endDate     DateTime?
  gpa         Float?
  
  @@index([candidateId])
}

model Experience {
  id          String    @id @default(cuid())
  candidateId String
  candidate   Candidate @relation(fields: [candidateId], references: [id], onDelete: Cascade)
  
  company     String
  title       String
  location    String?
  startDate   DateTime?
  endDate     DateTime?
  isCurrent   Boolean   @default(false)
  description String?   @db.Text
  
  @@index([candidateId])
}

enum CandidateStage {
  APPLIED
  SCREENING
  SHORTLISTED
  ASSESSMENT
  INTERVIEW
  OFFER
  HIRED
  REJECTED
}

// ============================================
// ASSESSMENT SYSTEM
// ============================================

model Question {
  id            String    @id @default(cuid())
  
  text          String    @db.Text
  options       String[]  // Array of 4 options
  correctAnswer Int       // Index of correct option (0-3)
  explanation   String?   @db.Text
  
  category      String    // "JavaScript", "React", "System Design"
  difficulty    QuestionDifficulty @default(MEDIUM)
  timeLimit     Int?      // seconds per question
  
  // Can be global or job-specific
  jobId         String?
  job           Job?      @relation(fields: [jobId], references: [id])
  isGlobal      Boolean   @default(false)
  
  // AI Generation
  isAiGenerated Boolean   @default(false)
  
  // Usage tracking
  timesUsed     Int       @default(0)
  avgCorrectRate Float?
  
  responses     Response[]
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  @@index([jobId])
  @@index([category])
  @@index([difficulty])
}

enum QuestionDifficulty {
  EASY
  MEDIUM
  HARD
}

model Assessment {
  id              String    @id @default(cuid())
  
  // Unique session token for the assessment link
  sessionToken    String    @unique @default(cuid())
  
  // Relations
  candidateId     String
  candidate       Candidate @relation(fields: [candidateId], references: [id])
  jobId           String
  job             Job       @relation(fields: [jobId], references: [id])
  
  // Configuration
  questionCount   Int       @default(20)
  duration        Int       @default(60) // minutes
  
  // Status & Timing
  status          AssessmentStatus @default(PENDING)
  score           Int?      // Percentage
  totalCorrect    Int?
  
  expiresAt       DateTime
  sentAt          DateTime  @default(now())
  startedAt       DateTime?
  completedAt     DateTime?
  
  // Security
  ipAddress       String?
  userAgent       String?
  browserFingerprint String?
  tabSwitchCount  Int       @default(0)
  
  // Results Breakdown
  topicScores     Json?     // { "React": 80, "TypeScript": 70 }
  
  responses       Response[]
  
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  @@index([candidateId])
  @@index([jobId])
  @@index([status])
  @@index([sessionToken])
}

enum AssessmentStatus {
  PENDING     // Link sent, not started
  IN_PROGRESS // Candidate started
  COMPLETED   // Submitted
  EXPIRED     // Time ran out
  CANCELLED   // Cancelled by recruiter
}

model Response {
  id            String    @id @default(cuid())
  
  assessmentId  String
  assessment    Assessment @relation(fields: [assessmentId], references: [id], onDelete: Cascade)
  questionId    String
  question      Question   @relation(fields: [questionId], references: [id])
  
  selectedAnswer Int?      // Index of selected option
  isCorrect      Boolean?
  timeTaken      Int?      // seconds
  
  answeredAt     DateTime  @default(now())
  
  @@unique([assessmentId, questionId])
  @@index([assessmentId])
}

// ============================================
// COLLABORATION & ACTIVITY
// ============================================

model Note {
  id          String    @id @default(cuid())
  content     String    @db.Text
  
  candidateId String
  candidate   Candidate @relation(fields: [candidateId], references: [id], onDelete: Cascade)
  authorId    String
  author      User      @relation(fields: [authorId], references: [id])
  
  isPrivate   Boolean   @default(false)
  
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  @@index([candidateId])
}

model ActivityLog {
  id          String    @id @default(cuid())
  
  action      String    // "stage_changed", "note_added", "assessment_sent"
  details     Json?     // Additional context
  
  candidateId String?
  candidate   Candidate? @relation(fields: [candidateId], references: [id], onDelete: SetNull)
  userId      String?
  user        User?      @relation(fields: [userId], references: [id], onDelete: SetNull)
  
  createdAt   DateTime  @default(now())
  
  @@index([candidateId])
  @@index([createdAt])
}

// ============================================
// EMAIL TEMPLATES
// ============================================

model EmailTemplate {
  id          String    @id @default(cuid())
  
  name        String
  subject     String
  body        String    @db.Text
  variables   String[]  // ["candidateName", "jobTitle", etc.]
  category    String    // "interview", "assessment", "offer", "rejection"
  
  isDefault   Boolean   @default(false)
  usageCount  Int       @default(0)
  
  companyId   String?   // null = system template
  
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  
  @@index([category])
}

// ============================================
// INTERVIEWS & CALENDAR
// ============================================

model Interview {
  id            String    @id @default(cuid())
  
  candidateId   String
  jobId         String
  
  title         String
  type          InterviewType
  
  scheduledAt   DateTime
  duration      Int       @default(60) // minutes
  timezone      String    @default("UTC")
  
  meetingLink   String?
  location      String?
  
  interviewers  String[]  // User IDs
  
  status        InterviewStatus @default(SCHEDULED)
  feedback      Json?
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  @@index([candidateId])
  @@index([scheduledAt])
}

enum InterviewType {
  PHONE_SCREEN
  VIDEO
  ONSITE
  TECHNICAL
  BEHAVIORAL
  FINAL
}

enum InterviewStatus {
  SCHEDULED
  CONFIRMED
  IN_PROGRESS
  COMPLETED
  CANCELLED
  NO_SHOW
}
```

---

## 4. API Design

### 4.1 API Structure

```
/api
├── /auth
│   ├── POST   /register        → Create account
│   ├── POST   /login           → Login
│   ├── POST   /logout          → Logout
│   ├── POST   /forgot-password → Request reset
│   ├── POST   /reset-password  → Reset password
│   └── GET    /me              → Current user
│
├── /jobs
│   ├── GET    /                → List jobs (paginated)
│   ├── POST   /                → Create job
│   ├── GET    /:id             → Get job details
│   ├── PUT    /:id             → Update job
│   ├── DELETE /:id             → Delete job
│   ├── POST   /:id/publish     → Publish job
│   ├── POST   /:id/close       → Close job
│   └── GET    /:id/candidates  → Get candidates for job
│
├── /candidates
│   ├── GET    /                → List candidates (paginated, filtered)
│   ├── POST   /                → Create candidate (manual)
│   ├── GET    /:id             → Get candidate details
│   ├── PUT    /:id             → Update candidate
│   ├── DELETE /:id             → Archive candidate
│   ├── PUT    /:id/stage       → Update stage
│   ├── POST   /:id/notes       → Add note
│   ├── GET    /:id/timeline    → Get activity timeline
│   └── POST   /:id/parse-resume → Parse resume with AI
│
├── /assessments
│   ├── GET    /                → List assessments
│   ├── POST   /send            → Send assessment to candidate
│   ├── GET    /:sessionToken   → Get assessment (for candidate)
│   ├── POST   /:sessionToken/start → Start assessment
│   ├── POST   /:sessionToken/submit → Submit assessment
│   ├── GET    /:id/results     → Get results (for recruiter)
│   └── POST   /:id/cancel      → Cancel assessment
│
├── /questions
│   ├── GET    /                → List questions
│   ├── POST   /                → Create question
│   ├── POST   /generate        → AI generate questions for job
│   └── DELETE /:id             → Delete question
│
├── /interviews
│   ├── GET    /                → List interviews
│   ├── POST   /                → Schedule interview
│   ├── PUT    /:id             → Update interview
│   ├── DELETE /:id             → Cancel interview
│   └── POST   /:id/feedback    → Add feedback
│
├── /templates
│   ├── GET    /                → List email templates
│   ├── POST   /                → Create template
│   ├── PUT    /:id             → Update template
│   └── DELETE /:id             → Delete template
│
├── /analytics
│   ├── GET    /dashboard       → Dashboard stats
│   ├── GET    /pipeline        → Pipeline metrics
│   ├── GET    /assessments     → Assessment analytics
│   └── GET    /hiring          → Hiring funnel report
│
├── /settings
│   ├── GET    /                → Get company settings
│   ├── PUT    /                → Update settings
│   └── PUT    /team/:userId    → Update team member role
│
└── /webhooks
    ├── POST   /email-events    → Email delivery webhooks
    └── POST   /calendar-sync   → Calendar webhooks
```

### 4.2 Key API Implementations

#### Send Assessment Link

```typescript
// POST /api/assessments/send

interface SendAssessmentRequest {
  candidateId: string;
  jobId: string;
  questionCount?: number;  // default: 20
  duration?: number;       // default: 60 minutes
  expiresInDays?: number;  // default: 7
  customMessage?: string;
}

interface SendAssessmentResponse {
  assessmentId: string;
  sessionToken: string;
  assessmentUrl: string;
  expiresAt: string;
}

// Implementation
async function sendAssessment(req: SendAssessmentRequest) {
  // 1. Validate candidate exists and belongs to job
  const candidate = await prisma.candidate.findUnique({
    where: { id: req.candidateId },
    include: { job: true }
  });
  
  if (!candidate || candidate.jobId !== req.jobId) {
    throw new Error("Invalid candidate or job");
  }
  
  // 2. Generate unique session token
  const sessionToken = generateSecureToken(); // UUID v4
  
  // 3. Calculate expiry
  const expiresAt = addDays(new Date(), req.expiresInDays || 7);
  
  // 4. Select questions for this job
  const questions = await selectQuestionsForJob(req.jobId, req.questionCount || 20);
  
  // 5. Create assessment record
  const assessment = await prisma.assessment.create({
    data: {
      sessionToken,
      candidateId: req.candidateId,
      jobId: req.jobId,
      questionCount: questions.length,
      duration: req.duration || 60,
      expiresAt,
      status: 'PENDING',
    }
  });
  
  // 6. Update candidate stage
  await prisma.candidate.update({
    where: { id: req.candidateId },
    data: { stage: 'ASSESSMENT' }
  });
  
  // 7. Queue email
  await emailQueue.add('send-assessment-link', {
    to: candidate.email,
    candidateName: candidate.name,
    jobTitle: candidate.job.title,
    assessmentUrl: `${process.env.APP_URL}/assessment/${sessionToken}`,
    expiresAt,
    duration: req.duration || 60,
    customMessage: req.customMessage,
  });
  
  // 8. Log activity
  await prisma.activityLog.create({
    data: {
      action: 'assessment_sent',
      candidateId: req.candidateId,
      details: { assessmentId: assessment.id }
    }
  });
  
  return {
    assessmentId: assessment.id,
    sessionToken,
    assessmentUrl: `${process.env.APP_URL}/assessment/${sessionToken}`,
    expiresAt: expiresAt.toISOString(),
  };
}
```

#### Start Assessment (Candidate Side)

```typescript
// GET /api/assessments/:sessionToken

async function getAssessment(sessionToken: string) {
  const assessment = await prisma.assessment.findUnique({
    where: { sessionToken },
    include: {
      job: { select: { title: true, company: { select: { name: true, logo: true } } } },
      candidate: { select: { name: true } },
    }
  });
  
  // Validate
  if (!assessment) throw new NotFoundError("Assessment not found");
  if (assessment.status === 'COMPLETED') throw new Error("Assessment already completed");
  if (assessment.status === 'EXPIRED' || assessment.expiresAt < new Date()) {
    throw new Error("Assessment link has expired");
  }
  
  // Get questions (don't include correct answers!)
  const questions = await prisma.question.findMany({
    where: { jobId: assessment.jobId },
    select: {
      id: true,
      text: true,
      options: true,
      category: true,
      difficulty: true,
    },
    take: assessment.questionCount,
  });
  
  return {
    id: assessment.id,
    jobTitle: assessment.job.title,
    companyName: assessment.job.company.name,
    companyLogo: assessment.job.company.logo,
    candidateName: assessment.candidate.name,
    duration: assessment.duration,
    questionCount: assessment.questionCount,
    status: assessment.status,
    startedAt: assessment.startedAt,
    questions: shuffleArray(questions), // Randomize order
  };
}

// POST /api/assessments/:sessionToken/start
async function startAssessment(sessionToken: string, metadata: { ip: string, userAgent: string }) {
  const assessment = await prisma.assessment.update({
    where: { sessionToken },
    data: {
      status: 'IN_PROGRESS',
      startedAt: new Date(),
      ipAddress: metadata.ip,
      userAgent: metadata.userAgent,
    }
  });
  
  return { 
    startedAt: assessment.startedAt,
    endsAt: addMinutes(assessment.startedAt, assessment.duration)
  };
}
```

#### Submit Assessment

```typescript
// POST /api/assessments/:sessionToken/submit

interface SubmitRequest {
  answers: Array<{
    questionId: string;
    selectedAnswer: number;
    timeTaken: number;
  }>;
  tabSwitchCount?: number;
}

async function submitAssessment(sessionToken: string, req: SubmitRequest) {
  const assessment = await prisma.assessment.findUnique({
    where: { sessionToken },
    include: { candidate: true, job: true }
  });
  
  if (!assessment || assessment.status !== 'IN_PROGRESS') {
    throw new Error("Invalid assessment state");
  }
  
  // Get correct answers
  const questions = await prisma.question.findMany({
    where: { id: { in: req.answers.map(a => a.questionId) } },
    select: { id: true, correctAnswer: true, category: true }
  });
  
  const questionMap = new Map(questions.map(q => [q.id, q]));
  
  // Calculate scores
  let totalCorrect = 0;
  const topicScores: Record<string, { correct: number; total: number }> = {};
  const responses: any[] = [];
  
  for (const answer of req.answers) {
    const question = questionMap.get(answer.questionId);
    if (!question) continue;
    
    const isCorrect = answer.selectedAnswer === question.correctAnswer;
    if (isCorrect) totalCorrect++;
    
    // Track by topic
    if (!topicScores[question.category]) {
      topicScores[question.category] = { correct: 0, total: 0 };
    }
    topicScores[question.category].total++;
    if (isCorrect) topicScores[question.category].correct++;
    
    responses.push({
      assessmentId: assessment.id,
      questionId: answer.questionId,
      selectedAnswer: answer.selectedAnswer,
      isCorrect,
      timeTaken: answer.timeTaken,
    });
  }
  
  const score = Math.round((totalCorrect / req.answers.length) * 100);
  
  // Convert topic scores to percentages
  const topicScorePercentages: Record<string, number> = {};
  for (const [topic, data] of Object.entries(topicScores)) {
    topicScorePercentages[topic] = Math.round((data.correct / data.total) * 100);
  }
  
  // Save responses
  await prisma.response.createMany({ data: responses });
  
  // Update assessment
  await prisma.assessment.update({
    where: { id: assessment.id },
    data: {
      status: 'COMPLETED',
      completedAt: new Date(),
      score,
      totalCorrect,
      topicScores: topicScorePercentages,
      tabSwitchCount: req.tabSwitchCount || 0,
    }
  });
  
  // Update question usage stats
  await prisma.question.updateMany({
    where: { id: { in: req.answers.map(a => a.questionId) } },
    data: { timesUsed: { increment: 1 } }
  });
  
  // Notify recruiter
  await emailQueue.add('assessment-completed', {
    candidateName: assessment.candidate.name,
    candidateEmail: assessment.candidate.email,
    jobTitle: assessment.job.title,
    score,
    assessmentId: assessment.id,
  });
  
  // Log activity
  await prisma.activityLog.create({
    data: {
      action: 'assessment_completed',
      candidateId: assessment.candidateId,
      details: { score, totalCorrect }
    }
  });
  
  return { 
    score, 
    totalCorrect, 
    totalQuestions: req.answers.length,
    message: "Thank you for completing the assessment!"
  };
}
```

---

## 5. AI Integration

### 5.1 Resume Parsing

```typescript
// services/ai/resume-parser.ts

import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface ParsedResume {
  name: string;
  email: string;
  phone?: string;
  linkedIn?: string;
  summary?: string;
  skills: string[];
  experience: Array<{
    company: string;
    title: string;
    startDate?: string;
    endDate?: string;
    description?: string;
  }>;
  education: Array<{
    institution: string;
    degree: string;
    field?: string;
    graduationYear?: number;
  }>;
  totalYearsExperience?: number;
}

export async function parseResume(resumeText: string): Promise<ParsedResume> {
  const response = await openai.chat.completions.create({
    model: "gpt-4-turbo-preview",
    messages: [
      {
        role: "system",
        content: `You are a resume parser. Extract structured information from resumes.
                  Return valid JSON matching the specified schema.
                  For dates, use ISO format (YYYY-MM-DD) or just year.
                  Calculate total years of experience from work history.`
      },
      {
        role: "user",
        content: `Parse this resume and return JSON:\n\n${resumeText}`
      }
    ],
    response_format: { type: "json_object" },
    temperature: 0.1,
  });
  
  return JSON.parse(response.choices[0].message.content);
}
```

### 5.2 Skill Matching

```typescript
// services/ai/skill-matcher.ts

interface SkillMatchResult {
  overallScore: number;
  matchingSkills: string[];
  missingSkills: string[];
  aiSummary: string;
}

export async function matchSkills(
  candidateSkills: string[],
  resumeText: string,
  jobRequirements: string[],
  jobSkills: string[]
): Promise<SkillMatchResult> {
  const response = await openai.chat.completions.create({
    model: "gpt-4-turbo-preview",
    messages: [
      {
        role: "system",
        content: `You are an expert recruiter AI. Analyze candidate-job fit.
                  Consider both explicit skills and inferred abilities from experience.
                  Be fair and thorough in your analysis.`
      },
      {
        role: "user",
        content: `
          JOB REQUIREMENTS:
          ${jobRequirements.join('\n')}
          
          REQUIRED SKILLS:
          ${jobSkills.join(', ')}
          
          CANDIDATE SKILLS:
          ${candidateSkills.join(', ')}
          
          CANDIDATE RESUME:
          ${resumeText}
          
          Analyze the match and return JSON with:
          - overallScore (0-100)
          - matchingSkills (array of skills candidate has)
          - missingSkills (array of required skills candidate lacks)
          - aiSummary (2-3 sentence assessment of the candidate)
        `
      }
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
  });
  
  return JSON.parse(response.choices[0].message.content);
}
```

### 5.3 Question Generation

```typescript
// services/ai/question-generator.ts

interface GeneratedQuestion {
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
}

export async function generateQuestionsForJob(
  jobTitle: string,
  skills: string[],
  count: number = 20
): Promise<GeneratedQuestion[]> {
  const response = await openai.chat.completions.create({
    model: "gpt-4-turbo-preview",
    messages: [
      {
        role: "system",
        content: `You are an expert technical interviewer. Generate multiple choice questions
                  to assess candidates for the given role. Questions should be:
                  - Practical and scenario-based where possible
                  - Cover a range of difficulties
                  - Have exactly 4 options each
                  - Have only ONE correct answer
                  Include explanation for the correct answer.`
      },
      {
        role: "user",
        content: `
          Generate ${count} MCQ questions for: ${jobTitle}
          
          Skills to assess: ${skills.join(', ')}
          
          Distribution:
          - 40% Easy (fundamentals)
          - 40% Medium (practical application)
          - 20% Hard (advanced concepts)
          
          Return as JSON array with each question having:
          text, options (array of 4), correctAnswer (0-3 index), 
          explanation, category, difficulty
        `
      }
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
  });
  
  const result = JSON.parse(response.choices[0].message.content);
  return result.questions;
}
```

---

## 6. Email System

### 6.1 Email Queue Setup

```typescript
// lib/queue/email-queue.ts

import { Queue, Worker } from 'bullmq';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export const emailQueue = new Queue('emails', {
  connection: { host: process.env.REDIS_HOST, port: 6379 }
});

// Worker to process emails
new Worker('emails', async (job) => {
  switch (job.name) {
    case 'send-assessment-link':
      await sendAssessmentEmail(job.data);
      break;
    case 'assessment-completed':
      await sendAssessmentCompletedEmail(job.data);
      break;
    case 'interview-invitation':
      await sendInterviewInvitation(job.data);
      break;
  }
}, { connection: { host: process.env.REDIS_HOST, port: 6379 } });
```

### 6.2 Email Templates

```typescript
// lib/email/templates/assessment-link.tsx

import { Html, Head, Body, Container, Text, Button, Link } from '@react-email/components';

interface AssessmentEmailProps {
  candidateName: string;
  jobTitle: string;
  companyName: string;
  assessmentUrl: string;
  duration: number;
  expiresAt: Date;
}

export function AssessmentLinkEmail(props: AssessmentEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ fontFamily: 'sans-serif', padding: '20px' }}>
        <Container>
          <Text>Hi {props.candidateName},</Text>
          
          <Text>
            Thank you for your interest in the <strong>{props.jobTitle}</strong> position
            at {props.companyName}. We'd like you to complete a brief assessment.
          </Text>
          
          <Text>
            <strong>Duration:</strong> {props.duration} minutes<br/>
            <strong>Expires:</strong> {props.expiresAt.toLocaleDateString()}
          </Text>
          
          <Button
            href={props.assessmentUrl}
            style={{
              backgroundColor: '#10b981',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '8px',
              textDecoration: 'none',
            }}
          >
            Start Assessment
          </Button>
          
          <Text style={{ color: '#6b7280', fontSize: '14px' }}>
            This link is unique to you and can only be used once.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
```

---

## 7. Security Implementation

### 7.1 Authentication Middleware

```typescript
// middleware/auth.ts

import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

export async function authMiddleware(req: NextRequest) {
  const token = req.headers.get('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  try {
    const payload = await verifyToken(token);
    
    // Add user to request
    req.headers.set('X-User-Id', payload.userId);
    req.headers.set('X-Company-Id', payload.companyId);
    req.headers.set('X-User-Role', payload.role);
    
    return NextResponse.next();
  } catch (error) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
  }
}
```

### 7.2 Assessment Security

```typescript
// middleware/assessment-security.ts

export async function validateAssessmentAccess(sessionToken: string, req: NextRequest) {
  const assessment = await prisma.assessment.findUnique({
    where: { sessionToken }
  });
  
  if (!assessment) {
    throw new Error('Assessment not found');
  }
  
  // Check expiry
  if (assessment.expiresAt < new Date()) {
    await prisma.assessment.update({
      where: { id: assessment.id },
      data: { status: 'EXPIRED' }
    });
    throw new Error('Assessment link has expired');
  }
  
  // Check if already completed
  if (assessment.status === 'COMPLETED') {
    throw new Error('Assessment already completed');
  }
  
  // If in progress, validate same browser
  if (assessment.status === 'IN_PROGRESS') {
    const currentFingerprint = generateFingerprint(req);
    if (assessment.browserFingerprint !== currentFingerprint) {
      // Log suspicious activity
      await prisma.activityLog.create({
        data: {
          action: 'suspicious_assessment_access',
          candidateId: assessment.candidateId,
          details: {
            originalFingerprint: assessment.browserFingerprint,
            newFingerprint: currentFingerprint,
          }
        }
      });
      throw new Error('Please continue from your original browser');
    }
  }
  
  return assessment;
}
```

### 7.3 Rate Limiting

```typescript
// middleware/rate-limit.ts

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(100, '1 m'), // 100 requests per minute
});

export async function rateLimitMiddleware(req: NextRequest) {
  const ip = req.ip ?? '127.0.0.1';
  const { success, limit, reset, remaining } = await ratelimit.limit(ip);
  
  if (!success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { 
        status: 429,
        headers: {
          'X-RateLimit-Limit': limit.toString(),
          'X-RateLimit-Remaining': remaining.toString(),
          'X-RateLimit-Reset': reset.toString(),
        }
      }
    );
  }
  
  return NextResponse.next();
}
```

---

## 8. File Structure

```
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── register/route.ts
│   │   │   ├── login/route.ts
│   │   │   └── [...nextauth]/route.ts
│   │   ├── jobs/
│   │   │   ├── route.ts                 # GET (list), POST (create)
│   │   │   └── [id]/
│   │   │       ├── route.ts             # GET, PUT, DELETE
│   │   │       ├── publish/route.ts
│   │   │       └── candidates/route.ts
│   │   ├── candidates/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       ├── route.ts
│   │   │       ├── stage/route.ts
│   │   │       ├── notes/route.ts
│   │   │       └── parse-resume/route.ts
│   │   ├── assessments/
│   │   │   ├── route.ts
│   │   │   ├── send/route.ts
│   │   │   └── [sessionToken]/
│   │   │       ├── route.ts
│   │   │       ├── start/route.ts
│   │   │       └── submit/route.ts
│   │   ├── questions/
│   │   │   ├── route.ts
│   │   │   └── generate/route.ts
│   │   └── analytics/
│   │       └── dashboard/route.ts
│   │
│   └── assessment/                       # Public assessment pages
│       └── [sessionToken]/
│           └── page.tsx
│
├── lib/
│   ├── prisma.ts                         # Prisma client
│   ├── auth.ts                           # Auth utilities
│   ├── email/
│   │   ├── client.ts                     # Email client (Resend)
│   │   └── templates/
│   │       ├── assessment-link.tsx
│   │       ├── interview-invitation.tsx
│   │       └── offer-letter.tsx
│   ├── queue/
│   │   ├── email-queue.ts
│   │   └── workers/
│   │       └── email-worker.ts
│   └── ai/
│       ├── openai.ts
│       ├── resume-parser.ts
│       ├── skill-matcher.ts
│       └── question-generator.ts
│
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
│
├── middleware.ts                          # Global middleware
├── .env.example
└── docker-compose.yml                     # Local dev environment
```

---

## 9. Deployment Architecture

### 9.1 Infrastructure (Production)

```
                    ┌─────────────────┐
                    │   Cloudflare    │
                    │   (CDN + WAF)   │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │     Vercel      │
                    │  (Next.js App)  │
                    └────────┬────────┘
                             │
         ┌───────────────────┼───────────────────┐
         │                   │                   │
┌────────▼────────┐ ┌────────▼────────┐ ┌────────▼────────┐
│   PlanetScale   │ │   Upstash       │ │   Cloudflare    │
│   (PostgreSQL)  │ │   (Redis)       │ │   R2 (Storage)  │
└─────────────────┘ └─────────────────┘ └─────────────────┘
         │                   │
         │           ┌───────▼───────┐
         │           │   BullMQ      │
         │           │  (Job Queue)  │
         │           └───────────────┘
         │
┌────────▼────────┐
│     Resend      │
│   (Email API)   │
└─────────────────┘
```

### 9.2 Environment Variables

```bash
# .env.example

# Database
DATABASE_URL="postgresql://user:pass@host:5432/hireverse"

# Redis
REDIS_URL="redis://localhost:6379"
UPSTASH_REDIS_REST_URL=""
UPSTASH_REDIS_REST_TOKEN=""

# Auth
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# OpenAI
OPENAI_API_KEY="sk-..."

# Email
RESEND_API_KEY="re_..."

# Storage
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
AWS_S3_BUCKET=""
AWS_REGION="us-east-1"

# App
APP_URL="https://app.hireverse.com"
```

---

## 10. Development Phases

### Phase 1: Foundation (Week 1-2)
- [ ] Set up Next.js with Prisma
- [ ] Create database schema
- [ ] Implement authentication (NextAuth)
- [ ] Basic CRUD for Jobs and Candidates
- [ ] File upload for resumes

### Phase 2: Assessment Core (Week 3-4)
- [ ] Assessment creation and sending
- [ ] Candidate assessment portal
- [ ] Question bank management
- [ ] Auto-grading and results
- [ ] Email notifications (Resend)

### Phase 3: AI Features (Week 5-6)
- [ ] Resume parsing with GPT-4
- [ ] Skill matching algorithm
- [ ] AI candidate summaries
- [ ] Question generation

### Phase 4: Polish (Week 7-8)
- [ ] Analytics dashboard
- [ ] Interview scheduling
- [ ] Calendar integration
- [ ] Performance optimization
- [ ] Security hardening

---

## 11. Cost Estimates (Monthly)

| Service | Tier | Est. Cost |
|---------|------|-----------|
| Vercel | Pro | $20 |
| PlanetScale | Scaler | $29 |
| Upstash Redis | Pay-as-you-go | $10 |
| Resend | Pro | $20 |
| OpenAI | Usage-based | $50-200 |
| Cloudflare R2 | Usage-based | $5 |
| **Total** | | **$134-334/mo** |

---

## Next Steps

1. **Approve this architecture** - Let me know if you want any changes
2. **Set up the project** - I'll create the folder structure and initial files
3. **Database first** - Set up Prisma schema and run migrations
4. **Core APIs** - Build the essential endpoints
5. **Connect frontend** - Wire up the existing UI to real APIs

Ready to start implementing?
