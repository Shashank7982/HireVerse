# HireVerse - Presentation & Demo Guide

---

## Project Overview

| Field | Details |
|-------|---------|
| **Project** | HireVerse - AI-Powered Candidate Assessment Portal |
| **Type** | Full-Stack Web Application |
| **Tech Stack** | Next.js 16, React 19, TypeScript, PostgreSQL, Prisma, NextAuth, OpenAI, BullMQ |
| **Data Source** | PostgreSQL database via Prisma ORM (seeded with demo data) |

---

## What HireVerse Does

HireVerse is a **full-stack AI-powered recruitment platform** with a real backend, database, and AI integration:

- **ATS Features** - Job creation, candidate pipeline, stage management, bulk actions
- **AI Assessment Engine** - OpenAI GPT-4 generates unique MCQ questions per candidate/role
- **Resume Processing** - PDF/DOC parsing via pdf-parse/mammoth, stored in S3 or local filesystem
- **Authentication** - NextAuth with bcrypt password hashing, role-based access control
- **Multi-Tenant** - Company-scoped data isolation on every query
- **Background Jobs** - BullMQ + Redis for async email and resume processing
- **Public Pages** - Careers page, job apply form (no auth required)

---

## Tech Stack (Actual)

| Layer | Technology | Details |
|-------|-----------|---------|
| **Framework** | Next.js 16 (App Router) | SSR + API Routes |
| **Frontend** | React 19, TypeScript | shadcn/ui, Tailwind CSS, Framer Motion, Recharts |
| **Backend** | Next.js API Routes | RESTful, Zod validation, server-side auth |
| **Database** | PostgreSQL + Prisma ORM | 15+ models, enum types, relational integrity |
| **Auth** | NextAuth v4 | Credentials provider, JWT sessions (30-day), bcrypt (12 rounds) |
| **AI** | OpenAI GPT-4 | Dynamic assessment question generation |
| **File Parsing** | pdf-parse, mammoth | Resume text extraction from PDF/DOC/DOCX |
| **Storage** | AWS S3 / Cloudflare R2 | With local filesystem fallback |
| **Queue** | BullMQ + Redis | Email sending, resume processing |
| **Email** | Resend | Transactional emails (assessment invites, password reset) |
| **Icons** | Lucide React | Consistent icon set |
| **Charts** | Recharts | Dashboard analytics |

---

## Design System

- **Cards:** `border-border/50` with `hover:border-primary/30`
- **Page Headers:** `<PageHeader>` component with title, description, actions
- **Badges:** `<StageBadge>` (UPPERCASE enum keys) and `<SkillBadge>` components
- **Animations:** Framer Motion — `initial={{ opacity: 0, y: 20 }}` to `animate={{ opacity: 1, y: 0 }}`
- **Avatars:** Initials fallback with `bg-primary/10 text-primary`
- **Spacing:** `space-y-8` for root page sections, `gap-4` for grids
- **Theme:** Dark/Light mode via next-themes

---

## All Implemented Features

### Dashboard Pages (Authenticated)
- [x] **Dashboard** - KPIs, pipeline funnel, charts, AI insights
- [x] **Jobs** - List, create, publish, close, share application link
- [x] **Job Detail** - Description, candidates, assessments, copy real apply link
- [x] **Candidates** - Table + card views, stage/assessment filters, search
- [x] **Candidate Detail** - AI summary, skills match, assessment results, resume, timeline, notes
- [x] **Pipeline** - Kanban drag-drop between stages
- [x] **Assessments** - Schedule, track, resend invitations
- [x] **Interviews** - Schedule, send reminders, join meeting links
- [x] **Send Links** - Assessment + interview link generation
- [x] **Reports** - Analytics charts and metrics
- [x] **Team** - User management (ADMIN only), role changes, invites
- [x] **Settings** - Profile, notifications, security tabs
- [x] **Calendar** - Event scheduling, interview view
- [x] **Notifications** - Activity log feed
- [x] **Bulk Actions** - Multi-candidate stage changes, assessment sends
- [x] **Email Templates** - Template management
- [x] **AI Insights** - AI-powered analytics

### Public Pages (No Auth)
- [x] **Landing Page** - Product showcase with features
- [x] **Careers** - Public job listings with search/filter
- [x] **Apply** - Application form with resume upload
- [x] **Assessment** - Secure exam UI with timer, tab-switch detection
- [x] **Sign In / Sign Up** - Authentication
- [x] **Forgot / Reset Password** - Token-based password reset

### API Endpoints (30+)
- [x] CRUD for jobs, candidates, assessments, interviews, team
- [x] Candidate stage changes with activity logging
- [x] AI question generation via OpenAI
- [x] Public apply with resume upload (S3 or local fallback)
- [x] Password reset with time-limited tokens
- [x] Company-scoped data isolation on all routes

---

## Demo Script / Flow

### Recommended Demo Order:

1. **Landing Page** (30 sec)
   - Show the hero, explain the product, point out features

2. **Sign In** → **Dashboard** (1 min)
   - Login: `admin@acmecorp.com` / `password123`
   - Point out KPIs, pipeline funnel, charts

3. **Jobs** (2 min)
   - Show job list with filters (ACTIVE/DRAFT/CLOSED)
   - Create a new job (fill form, show validation)
   - Publish the job
   - Click into Job Detail → **Copy application link** (real URL!)

4. **Public Careers Page** (1 min)
   - Open `/careers` in incognito — show public job listings
   - Click into a job → show apply form
   - Upload resume, fill form, submit application

5. **Candidates** (2 min)
   - Show the newly applied candidate appears in the list
   - Click into **Candidate Detail** page
   - Show tabs: Overview (AI summary, skills), Resume, Assessment, Activity

6. **Pipeline** (1 min)
   - Drag candidates between stages on Kanban board
   - Show stage change is persisted

7. **Send Assessment** (1 min)
   - From candidate detail or send-links page
   - Assessment invitation sent (requires RESEND_API_KEY for email)

8. **Take Assessment** (2 min)
   - Open assessment link
   - Show AI-generated questions (requires OPENAI_API_KEY)
   - Answer questions, show timer, navigation, tab-switch detection
   - Submit and see score

9. **Reports & Analytics** (1 min)
   - Show dashboard charts and metrics

10. **Team & Settings** (30 sec)
    - Show role-based access, team management

---

## Quick Start

```bash
# Install dependencies
pnpm install

# Setup database
pnpm prisma:push
pnpm prisma:seed

# Start dev server
pnpm dev

# Open http://localhost:3000
# Login: admin@acmecorp.com / password123
```

### Environment Variables Required

| Variable | Required For | Fallback |
|----------|-------------|----------|
| `DATABASE_URL` | Everything | None (must set) |
| `NEXTAUTH_SECRET` | Auth | None (must set) |
| `OPENAI_API_KEY` | AI question generation | Assessment creation fails |
| `RESEND_API_KEY` | Email sending | Emails silently skip |
| `S3_ACCESS_KEY_ID` + `S3_BUCKET` | Cloud file storage | Falls back to local `public/uploads/` |
| `REDIS_URL` | Background queues | Queue calls gracefully degrade |

---

## Pre-Presentation Checklist

- [ ] Run `pnpm prisma:push && pnpm prisma:seed` to seed demo data
- [ ] Run `pnpm dev` and verify all pages load
- [ ] Test sign-in with `admin@acmecorp.com` / `password123`
- [ ] Test dark/light theme toggle
- [ ] Walk through the demo flow once
- [ ] Verify job creation → publish → copy link → apply flow works
- [ ] Check candidate detail page loads with real data
- [ ] Test assessment exam flow (needs `OPENAI_API_KEY`)

---

## Key Talking Points

1. **"This is a full-stack application with real backend"**
   - PostgreSQL database with 15+ models and Prisma ORM
   - All data is real — persisted, validated, and company-scoped
   - 30+ API endpoints with Zod validation and authentication

2. **"AI-powered assessment generation"**
   - OpenAI GPT-4 generates unique questions per candidate and role
   - Questions are never repeated — fresh per session
   - Configurable difficulty distribution and focus topics

3. **"Complete recruitment workflow"**
   - Recruiter creates job → publishes → shares link
   - Candidate applies with resume → enters pipeline
   - Recruiter sends AI assessment → candidate takes exam → auto-graded
   - Full activity logging and stage management

4. **"Production-ready architecture"**
   - Multi-tenant data isolation via `companyId`
   - Role-based access control (5 roles)
   - Background job processing with BullMQ
   - Graceful degradation (works without S3, Redis, or email service)

5. **"Modern UI/UX"**
   - Next.js 16 App Router, React 19
   - shadcn/ui components, Framer Motion animations
   - Dark/Light theme, responsive design

---

## Summary

| Aspect | Details |
|--------|---------|
| **Type** | Full-stack web application |
| **Data** | PostgreSQL via Prisma ORM |
| **Auth** | NextAuth with JWT sessions, bcrypt passwords |
| **AI** | OpenAI GPT-4 for question generation |
| **Backend** | Next.js API Routes, Zod validation |
| **Styling** | shadcn/ui + Tailwind CSS |
| **Animations** | Framer Motion |
| **Theme** | Dark/Light mode |
| **Responsive** | Desktop + tablet friendly |
