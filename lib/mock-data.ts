// Mock data for the Candidate Assessment Portal

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
  role: "admin" | "recruiter" | "interviewer"
}

export interface Job {
  id: string
  title: string
  department: string
  location: string
  status: "active" | "draft" | "closed"
  candidates: number
  createdAt: string
  description: string
  requirements: string[]
  skills: string[]
  experienceLevel: string
  salaryRange: string
}

export interface Candidate {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
  role: string
  jobId: string
  skillMatch: number
  assessmentScore?: number
  assessmentStatus: "pending" | "scheduled" | "completed" | "expired"
  stage: "applied" | "shortlisted" | "assessment" | "interview" | "offer" | "hired" | "rejected"
  location: string
  experience: string
  skills: string[]
  appliedAt: string
  updatedAt: string
  // AI-powered fields
  aiSummary?: string
  matchingSkills?: string[]
  missingSkills?: string[]
  resumeUrl?: string
  education?: string
  linkedIn?: string
}

export interface Assessment {
  id: string
  candidateId: string
  candidateName: string
  jobId: string
  jobTitle: string
  scheduledAt: string
  expiresAt: string
  status: "scheduled" | "in-progress" | "completed" | "expired"
  score?: number
  duration?: number
}

export interface Activity {
  id: string
  type: "candidate_applied" | "candidate_moved" | "assessment_completed" | "job_created" | "interview_scheduled"
  description: string
  timestamp: string
  candidateId?: string
  jobId?: string
}

export const currentUser: User = {
  id: "1",
  name: "Arjun Sharma",
  email: "arjun@company.com",
  role: "admin",
}

export const jobs: Job[] = [
  {
    id: "1",
    title: "Senior Frontend Engineer",
    department: "Engineering",
    location: "Remote",
    status: "active",
    candidates: 45,
    createdAt: "2024-01-15",
    description: "We are looking for a Senior Frontend Engineer to join our growing team.",
    requirements: ["5+ years of experience", "React/Next.js expertise", "TypeScript proficiency"],
    skills: ["React", "TypeScript", "Next.js", "TailwindCSS"],
    experienceLevel: "Senior",
    salaryRange: "₹25L - ₹40L",
  },
  {
    id: "2",
    title: "Product Designer",
    department: "Design",
    location: "Mumbai, Maharashtra",
    status: "active",
    candidates: 32,
    createdAt: "2024-01-20",
    description: "Join our design team to create beautiful user experiences.",
    requirements: ["3+ years of product design experience", "Figma expertise", "Design system experience"],
    skills: ["Figma", "UI/UX", "Prototyping", "Design Systems"],
    experienceLevel: "Mid-Senior",
    salaryRange: "₹18L - ₹28L",
  },
  {
    id: "3",
    title: "Backend Engineer",
    department: "Engineering",
    location: "Bangalore, Karnataka",
    status: "active",
    candidates: 28,
    createdAt: "2024-01-25",
    description: "Build scalable backend systems for our platform.",
    requirements: ["4+ years backend experience", "Node.js/Python", "Database design"],
    skills: ["Node.js", "Python", "PostgreSQL", "AWS"],
    experienceLevel: "Mid-Senior",
    salaryRange: "₹22L - ₹35L",
  },
  {
    id: "4",
    title: "Data Scientist",
    department: "Data",
    location: "Remote",
    status: "draft",
    candidates: 0,
    createdAt: "2024-02-01",
    description: "Lead data initiatives and build ML models.",
    requirements: ["MS/PhD in relevant field", "Python/R proficiency", "ML experience"],
    skills: ["Python", "Machine Learning", "SQL", "TensorFlow"],
    experienceLevel: "Senior",
    salaryRange: "₹30L - ₹50L",
  },
  {
    id: "5",
    title: "DevOps Engineer",
    department: "Engineering",
    location: "Remote",
    status: "closed",
    candidates: 18,
    createdAt: "2023-12-10",
    description: "Manage our cloud infrastructure and CI/CD pipelines.",
    requirements: ["5+ years DevOps experience", "Kubernetes expertise", "Terraform"],
    skills: ["Kubernetes", "Docker", "Terraform", "AWS"],
    experienceLevel: "Senior",
    salaryRange: "₹25L - ₹38L",
  },
]

export const candidates: Candidate[] = [
  {
    id: "1",
    name: "Priya Sharma",
    email: "priya.sharma@email.com",
    phone: "+91 98765 43210",
    role: "Senior Frontend Engineer",
    jobId: "1",
    skillMatch: 94,
    assessmentScore: 88,
    assessmentStatus: "completed",
    stage: "interview",
    location: "Bangalore, Karnataka",
    experience: "7 years",
    skills: ["React", "TypeScript", "Next.js", "GraphQL"],
    appliedAt: "2024-01-18",
    updatedAt: "2024-02-05",
    aiSummary: "Exceptional frontend engineer with 7 years of experience building scalable React applications. Strong expertise in TypeScript and modern frameworks. Led migration of legacy codebase to Next.js at previous company, resulting in 40% performance improvement. Excellent communication skills demonstrated in technical interviews. Highly recommended for senior role.",
    matchingSkills: ["React", "TypeScript", "Next.js"],
    missingSkills: ["TailwindCSS"],
    education: "B.Tech in Computer Science, IIT Delhi",
    linkedIn: "linkedin.com/in/priyasharma",
  },
  {
    id: "2",
    name: "Rahul Patel",
    email: "rahul.patel@email.com",
    phone: "+91 98765 12345",
    role: "Senior Frontend Engineer",
    jobId: "1",
    skillMatch: 87,
    assessmentScore: 92,
    assessmentStatus: "completed",
    stage: "offer",
    location: "Mumbai, Maharashtra",
    experience: "6 years",
    skills: ["React", "Vue", "TypeScript", "Node.js"],
    appliedAt: "2024-01-20",
    updatedAt: "2024-02-08",
    aiSummary: "Versatile full-stack developer with strong frontend focus. Scored exceptionally well on assessment (92%). Has experience with both React and Vue ecosystems. Previously worked at a Series B startup where he built the entire design system from scratch. Shows great problem-solving abilities and clean code practices.",
    matchingSkills: ["React", "TypeScript"],
    missingSkills: ["Next.js", "TailwindCSS"],
    education: "B.E. in Information Technology, Mumbai University",
    linkedIn: "linkedin.com/in/rahulpatel",
  },
  {
    id: "3",
    name: "Ananya Gupta",
    email: "ananya.gupta@email.com",
    phone: "+91 99887 65432",
    role: "Product Designer",
    jobId: "2",
    skillMatch: 91,
    assessmentStatus: "scheduled",
    stage: "assessment",
    location: "Delhi, NCR",
    experience: "5 years",
    skills: ["Figma", "UI/UX", "Prototyping", "User Research"],
    appliedAt: "2024-01-22",
    updatedAt: "2024-02-01",
    aiSummary: "Creative product designer with a strong portfolio showcasing B2B SaaS products. Expert in user research and has conducted 50+ user interviews. Her design case studies show excellent problem-framing skills. Experience with design systems at scale. Would bring fresh perspectives to the design team.",
    matchingSkills: ["Figma", "UI/UX", "Prototyping"],
    missingSkills: ["Design Systems"],
    education: "M.Des in Interaction Design, NID Ahmedabad",
    linkedIn: "linkedin.com/in/ananyagupta",
  },
  {
    id: "4",
    name: "Vikram Singh",
    email: "vikram.singh@email.com",
    phone: "+91 88776 54321",
    role: "Backend Engineer",
    jobId: "3",
    skillMatch: 82,
    assessmentStatus: "pending",
    stage: "shortlisted",
    location: "Hyderabad, Telangana",
    experience: "4 years",
    skills: ["Python", "Django", "PostgreSQL", "Redis"],
    appliedAt: "2024-01-28",
    updatedAt: "2024-01-30",
    aiSummary: "Solid backend engineer with expertise in Python ecosystem. Has built high-throughput APIs handling 10K+ requests/second. Good understanding of database optimization. Could benefit from more experience with cloud-native architectures. Recommended for assessment phase.",
    matchingSkills: ["Python", "PostgreSQL"],
    missingSkills: ["Node.js", "AWS"],
    education: "B.Tech in Computer Science, JNTU Hyderabad",
    linkedIn: "linkedin.com/in/vikramsingh",
  },
  {
    id: "5",
    name: "Kavita Reddy",
    email: "kavita.reddy@email.com",
    phone: "+91 77665 43210",
    role: "Senior Frontend Engineer",
    jobId: "1",
    skillMatch: 78,
    assessmentScore: 75,
    assessmentStatus: "completed",
    stage: "shortlisted",
    location: "Chennai, Tamil Nadu",
    experience: "5 years",
    skills: ["React", "JavaScript", "CSS", "HTML"],
    appliedAt: "2024-01-25",
    updatedAt: "2024-02-02",
    aiSummary: "Competent frontend developer with good fundamentals. Assessment score indicates room for growth in advanced concepts. Strong CSS skills evident from portfolio. Would benefit from TypeScript training. Consider for mid-level position or mentorship program.",
    matchingSkills: ["React"],
    missingSkills: ["TypeScript", "Next.js", "TailwindCSS"],
    education: "MCA, Anna University",
    linkedIn: "linkedin.com/in/kavitareddy",
  },
  {
    id: "6",
    name: "Amit Kumar",
    email: "amit.kumar@email.com",
    phone: "+91 99001 23456",
    role: "Product Designer",
    jobId: "2",
    skillMatch: 85,
    assessmentStatus: "pending",
    stage: "applied",
    location: "Pune, Maharashtra",
    experience: "4 years",
    skills: ["Sketch", "Figma", "Adobe XD", "Illustration"],
    appliedAt: "2024-02-01",
    updatedAt: "2024-02-01",
    aiSummary: "Versatile designer with illustration background that adds unique value. Portfolio shows strong visual design skills. Transitioning from agency to product work. May need time to adapt to product design thinking but has raw talent. Worth scheduling for assessment.",
    matchingSkills: ["Figma"],
    missingSkills: ["UI/UX", "Prototyping", "Design Systems"],
    education: "B.Des in Visual Communication, MIT Pune",
    linkedIn: "linkedin.com/in/amitkumar",
  },
  {
    id: "7",
    name: "Sneha Iyer",
    email: "sneha.iyer@email.com",
    phone: "+91 88990 12345",
    role: "Backend Engineer",
    jobId: "3",
    skillMatch: 89,
    assessmentScore: 85,
    assessmentStatus: "completed",
    stage: "interview",
    location: "Kolkata, West Bengal",
    experience: "6 years",
    skills: ["Node.js", "TypeScript", "MongoDB", "AWS"],
    appliedAt: "2024-01-26",
    updatedAt: "2024-02-06",
    aiSummary: "Strong backend engineer with excellent Node.js and AWS expertise. Previous experience at fintech company handling payment systems. Clean code advocate with good testing practices. Assessment performance was strong. Highly recommended for technical interview round.",
    matchingSkills: ["Node.js", "AWS"],
    missingSkills: ["Python", "PostgreSQL"],
    education: "B.Tech in Computer Science, Jadavpur University",
    linkedIn: "linkedin.com/in/snehaiyer",
  },
  {
    id: "8",
    name: "Rohan Mehta",
    email: "rohan.mehta@email.com",
    phone: "+91 77889 01234",
    role: "Senior Frontend Engineer",
    jobId: "1",
    skillMatch: 72,
    assessmentStatus: "expired",
    stage: "rejected",
    location: "Ahmedabad, Gujarat",
    experience: "3 years",
    skills: ["React", "JavaScript", "Redux"],
    appliedAt: "2024-01-16",
    updatedAt: "2024-01-28",
    aiSummary: "Junior-level experience for senior role requirements. Did not complete assessment within deadline. Skills limited to basic React without TypeScript. Not recommended for current position but may be suitable for junior frontend roles in future openings.",
    matchingSkills: ["React"],
    missingSkills: ["TypeScript", "Next.js", "TailwindCSS", "GraphQL"],
    education: "BCA, Gujarat University",
    linkedIn: "linkedin.com/in/rohanmehta",
  },
]

export const assessments: Assessment[] = [
  {
    id: "1",
    candidateId: "1",
    candidateName: "Priya Sharma",
    jobId: "1",
    jobTitle: "Senior Frontend Engineer",
    scheduledAt: "2024-02-01T10:00:00",
    expiresAt: "2024-02-01T12:00:00",
    status: "completed",
    score: 88,
    duration: 95,
  },
  {
    id: "2",
    candidateId: "2",
    candidateName: "Rahul Patel",
    jobId: "1",
    jobTitle: "Senior Frontend Engineer",
    scheduledAt: "2024-02-03T14:00:00",
    expiresAt: "2024-02-03T16:00:00",
    status: "completed",
    score: 92,
    duration: 88,
  },
  {
    id: "3",
    candidateId: "3",
    candidateName: "Ananya Gupta",
    jobId: "2",
    jobTitle: "Product Designer",
    scheduledAt: "2024-02-10T09:00:00",
    expiresAt: "2024-02-10T11:00:00",
    status: "scheduled",
  },
  {
    id: "4",
    candidateId: "5",
    candidateName: "Kavita Reddy",
    jobId: "1",
    jobTitle: "Senior Frontend Engineer",
    scheduledAt: "2024-01-30T11:00:00",
    expiresAt: "2024-01-30T13:00:00",
    status: "completed",
    score: 75,
    duration: 110,
  },
  {
    id: "5",
    candidateId: "7",
    candidateName: "Sneha Iyer",
    jobId: "3",
    jobTitle: "Backend Engineer",
    scheduledAt: "2024-02-05T15:00:00",
    expiresAt: "2024-02-05T17:00:00",
    status: "completed",
    score: 85,
    duration: 92,
  },
]

export const activities: Activity[] = [
  {
    id: "1",
    type: "candidate_moved",
    description: "Rahul Patel moved to Offer stage",
    timestamp: "2024-02-08T14:30:00",
    candidateId: "2",
    jobId: "1",
  },
  {
    id: "2",
    type: "assessment_completed",
    description: "Sneha Iyer completed assessment with 85% score",
    timestamp: "2024-02-06T17:15:00",
    candidateId: "7",
    jobId: "3",
  },
  {
    id: "3",
    type: "interview_scheduled",
    description: "Interview scheduled with Priya Sharma",
    timestamp: "2024-02-05T10:00:00",
    candidateId: "1",
    jobId: "1",
  },
  {
    id: "4",
    type: "candidate_applied",
    description: "Amit Kumar applied for Product Designer",
    timestamp: "2024-02-01T09:45:00",
    candidateId: "6",
    jobId: "2",
  },
  {
    id: "5",
    type: "job_created",
    description: "New job posted: Data Scientist",
    timestamp: "2024-02-01T08:00:00",
    jobId: "4",
  },
  {
    id: "6",
    type: "candidate_moved",
    description: "Ananya Gupta moved to Assessment stage",
    timestamp: "2024-01-30T11:20:00",
    candidateId: "3",
    jobId: "2",
  },
]

export const departments = ["Engineering", "Design", "Data", "Marketing", "Sales", "HR"]

export const kpiData = {
  activeJobs: 4,
  activeJobsTrend: 12,
  newCandidates: 23,
  newCandidatesTrend: 8,
  assessmentsScheduled: 5,
  assessmentsTrend: -3,
  offersExtended: 2,
  offersTrend: 50,
}

export const pipelineData = [
  { stage: "Applied", count: 45, fill: "var(--chart-1)" },
  { stage: "Shortlisted", count: 28, fill: "var(--chart-2)" },
  { stage: "Assessment", count: 18, fill: "var(--chart-3)" },
  { stage: "Interview", count: 12, fill: "var(--chart-4)" },
  { stage: "Offer", count: 4, fill: "var(--chart-5)" },
  { stage: "Hired", count: 2, fill: "var(--chart-1)" },
]

export const candidatesOverTime = [
  { month: "Sep", Engineering: 12, Design: 8, Data: 4 },
  { month: "Oct", Engineering: 18, Design: 12, Data: 6 },
  { month: "Nov", Engineering: 24, Design: 15, Data: 9 },
  { month: "Dec", Engineering: 20, Design: 18, Data: 12 },
  { month: "Jan", Engineering: 32, Design: 22, Data: 15 },
  { month: "Feb", Engineering: 45, Design: 28, Data: 18 },
]
