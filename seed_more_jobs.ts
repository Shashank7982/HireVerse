import { PrismaClient, CandidateStage } from '@prisma/client';

const prisma = new PrismaClient();

const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas'];

// 10 new job configurations
const newJobs = [
  { title: "Frontend Developer", department: "Engineering", skills: ["React", "TypeScript", "Tailwind CSS", "Next.js"], keywords: "'frontend', 'developer', 'react'" },
  { title: "Backend Engineer", department: "Engineering", skills: ["Node.js", "Express", "PostgreSQL", "Docker"], keywords: "'backend', 'node.js', 'sql'" },
  { title: "Product Manager", department: "Product", skills: ["Agile", "Jira", "Product Strategy", "User Stories"], keywords: "'product manager', 'agile'" },
  { title: "UX/UI Designer", department: "Design", skills: ["Figma", "Prototyping", "User Research", "Adobe XD"], keywords: "'ui', 'ux', 'designer', 'figma'" },
  { title: "Data Scientist", department: "Data", skills: ["Python", "TensorFlow", "SQL", "Pandas"], keywords: "'data scientist', 'machine learning'" },
  { title: "Marketing Specialist", department: "Marketing", skills: ["SEO", "Content Strategy", "Google Analytics", "Copywriting"], keywords: "'marketing', 'seo'" },
  { title: "DevOps Engineer", department: "Engineering", skills: ["AWS", "Kubernetes", "CI/CD", "Terraform"], keywords: "'devops', 'aws', 'kubernetes'" },
  { title: "Sales Representative", department: "Sales", skills: ["B2B Sales", "CRM", "Negotiation", "Cold Calling"], keywords: "'sales', 'b2b'" },
  { title: "HR Business Partner", department: "Human Resources", skills: ["Recruiting", "Employee Relations", "Onboarding", "Compliance"], keywords: "'hr', 'human resources'" },
  { title: "QA Automation Engineer", department: "Engineering", skills: ["Selenium", "Cypress", "Appium", "Test Planning"], keywords: "'qa', 'testing', 'automation'" }
];

const randomItem = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomDate = (start: Date, end: Date) => new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));

async function main() {
  console.log('🌱 Starting to seed 10 jobs and 100 students...');

  // 1. Get the target user's company info securely
  const latestJob = await prisma.job.findFirst({
    orderBy: { createdAt: 'desc' },
    include: { company: true, createdBy: true }
  });

  if (!latestJob) {
    console.log('Error: Could not find any existing jobs to use as a template for User/Company ID.');
    process.exit(1);
  }

  const companyId = latestJob.companyId;
  const createdById = latestJob.createdById;
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  const allStages: CandidateStage[] = ['APPLIED', 'SCREENING', 'SHORTLISTED', 'ASSESSMENT_SENT', 'ASSESSMENT_DONE', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'];

  let totalCandidatesCreated = 0;

  for (let jobData of newJobs) {
    console.log(`Creating job: ${jobData.title}...`);
    // Create Job
    const slugSuffix = Math.random().toString(36).substring(7);
    const slug = `${jobData.title.toLowerCase().replace(/ /g, '-')}-${slugSuffix}`;

    const createdJob = await prisma.job.create({
      data: {
        title: jobData.title,
        slug: slug,
        applicationCode: `app-${slugSuffix}`,
        description: `We are looking for an experienced ${jobData.title} to join our ${jobData.department} team. You will be responsible for key initiatives involving ${jobData.skills.slice(0, 2).join(' and ')}.`,
        requirements: [
          `3+ years of experience as a ${jobData.title}`,
          `Strong proficiency in ${jobData.skills[0]}`,
          `Experience with ${jobData.skills[1]}`,
          `Excellent communication skills and teamwork`
        ],
        responsibilities: [
          `Lead the development and execution of ${jobData.skills.slice(0, 2).join('/')} strategies`,
          `Collaborate with cross-functional teams to achieve company goals`,
          `Mentor junior team members and review work standard`,
          `Report directly to the Head of ${jobData.department}`
        ],
        skills: jobData.skills,
        department: jobData.department,
        location: randomItem(['San Francisco, CA', 'New York, NY', 'Remote', 'London, UK']),
        locationType: randomItem(['HYBRID', 'REMOTE', 'ONSITE']),
        employmentType: 'FULL_TIME',
        experienceLevel: randomItem(['MID', 'SENIOR']),
        salaryMin: randomInt(80000, 110000),
        salaryMax: randomInt(120000, 160000),
        status: 'ACTIVE',
        companyId: companyId,
        createdById: createdById,
        publishedAt: randomDate(thirtyDaysAgo, now),
        createdAt: randomDate(thirtyDaysAgo, now)
      }
    });

    console.log(`  Created Job ${createdJob.id}. Adding 10 candidates...`);
    const candidatesData = [];
    
    // Add 10 candidates
    for (let i = 0; i < 10; i++) {
        const firstName = randomItem(firstNames);
        const lastName = randomItem(lastNames);
        const name = `${firstName} ${lastName}`;
        const email = `job${createdJob.id.substring(createdJob.id.length - 4)}_${i}_${firstName.toLowerCase()}.${lastName.toLowerCase()}${randomInt(10, 99)}@example.com`;
        
        const candidateSkills = jobData.skills;
        const stage = randomItem(allStages);
        
        const appliedAt = randomDate(thirtyDaysAgo, now);

        candidatesData.push({
            name,
            email,
            phone: `+1 ${randomInt(200, 999)}-${randomInt(100, 999)}-${randomInt(1000, 9999)}`,
            linkedIn: `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}`,
            location: randomItem(['San Francisco, CA', 'New York, NY', 'Remote']),
            stage,
            jobId: createdJob.id,
            skillMatch: randomInt(60, 95),
            matchingSkills: candidateSkills.slice(0, 3),
            missingSkills: ['Miscellaneous Skill'],
            aiSummary: `${name} is a fine candidate for the ${createdJob.title} position, showing strong aptitude in ${candidateSkills[0]}.`,
            rating: randomInt(2, 5),
            source: randomItem(['LinkedIn', 'Company Career Page', 'Referral']),
            appliedAt,
            createdAt: appliedAt,
            updatedAt: randomDate(appliedAt, now)
        });
    }

    await prisma.candidate.createMany({
        data: candidatesData,
        skipDuplicates: true
    });
    
    // Also attach exactly 10 new random education/experience records for authenticity
    const newlyInserted = await prisma.candidate.findMany({
      where: { jobId: createdJob.id }
    });

    const eduData = newlyInserted.map(c => ({
      candidateId: c.id,
      institution: randomItem(['MIT', 'Stanford', 'Oxford', 'NYU', 'University of Tech']),
      degree: 'B.S.',
      startDate: new Date('2018-09-01'),
      endDate: new Date('2022-05-01'),
      gpa: +(Math.random() * (4.0 - 3.0) + 3.0).toFixed(2)
    }));
    
    const xpData = newlyInserted.map(c => ({
      candidateId: c.id,
      company: randomItem(['Google', 'Meta', 'Startup Inc.', 'Tech Solutions']),
      title: 'Professional',
      startDate: new Date('2022-06-01'),
      isCurrent: true
    }));

    await prisma.education.createMany({ data: eduData, skipDuplicates: true });
    await prisma.workExperience.createMany({ data: xpData, skipDuplicates: true });
    
    totalCandidatesCreated += newlyInserted.length;
  }

  console.log(`✅ Seeded 10 jobs and ${totalCandidatesCreated} candidates!`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
