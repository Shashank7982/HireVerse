import { PrismaClient, CandidateStage } from '@prisma/client';

const prisma = new PrismaClient();

const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa', 'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley', 'Steven', 'Kimberly', 'Paul', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle', 'Kenneth', 'Dorothy', 'Kevin', 'Carol', 'Brian', 'Amanda', 'George', 'Melissa', 'Edward', 'Deborah', 'Ronald', 'Stephanie', 'Timothy', 'Rebecca', 'Jason', 'Sharon', 'Jeffrey', 'Laura', 'Ryan', 'Cynthia', 'Jacob', 'Kathleen', 'Gary', 'Amy', 'Nicholas', 'Shirley', 'Eric', 'Angela', 'Jonathan', 'Helen', 'Stephen', 'Anna', 'Larry', 'Brenda', 'Justin', 'Pamela', 'Scott', 'Nicole', 'Brandon', 'Emma', 'Benjamin', 'Samantha', 'Samuel', 'Katherine', 'Gregory', 'Christine', 'Frank', 'Debra', 'Alexander', 'Rachel', 'Raymond', 'Catherine', 'Patrick', 'Carolyn', 'Alexander', 'Janet', 'Jack', 'Ruth', 'Dennis', 'Maria', 'Jerry', 'Heather'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores', 'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts', 'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker', 'Cruz', 'Edwards', 'Collins', 'Reyes', 'Stewart', 'Morris', 'Morales', 'Murphy', 'Cook', 'Rogers', 'Gutierrez', 'Ortiz', 'Morgan', 'Cooper', 'Peterson', 'Bailey', 'Reed', 'Kelly', 'Howard', 'Ramos', 'Kim', 'Cox', 'Ward', 'Richardson', 'Watson', 'Brooks', 'Chavez', 'Wood', 'James', 'Bennett', 'Gray', 'Mendoza', 'Ruiz', 'Hughes', 'Price', 'Alvarez', 'Castillo', 'Sanders', 'Patel', 'Myers', 'Long', 'Ross', 'Foster', 'Jimenez'];
const universities = ['Stanford University', 'MIT', 'Harvard University', 'Caltech', 'University of Oxford', 'University of Cambridge', 'UC Berkeley', 'Imperial College London', 'ETH Zurich', 'UCL', 'University of Chicago', 'Princeton University', 'Cornell University', 'University of Toronto', 'NYU', 'University of Washington', 'Georgia Tech', 'University of Michigan', 'UCLA', 'Carnegie Mellon University'];
const skillsList = ['React', 'Node.js', 'Typescript', 'Python', 'Java', 'C++', 'AWS', 'Docker', 'Kubernetes', 'GraphQL', 'Next.js', 'PostgreSQL', 'MongoDB', 'Go', 'Rust', 'Ruby', 'HTML/CSS', 'Angular', 'Vue.js', 'Machine Learning'];

const randomItem = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomDate = (start: Date, end: Date) => new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));

async function main() {
  console.log('🌱 Starting fake students seed...');

  // Get the default job directly, or create one if none exists
  let job = await prisma.job.findFirst({
    where: { status: 'ACTIVE' },
    include: { company: true }
  });

  if (!job) {
    console.log('No active job found. Checking for any job...');
    job = await prisma.job.findFirst({ include: { company: true } });
    if (!job) {
       console.log('Error: No jobs available in the database. Run normal seed first.');
       process.exit(1);
    }
  }

  const stages: CandidateStage[] = [
    'APPLIED', 'SCREENING', 'SHORTLISTED', 'ASSESSMENT_SENT', 
    'ASSESSMENT_DONE', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'
  ];

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Generate 100 candidates
  const candidatesData = [];
  for (let i = 0; i < 100; i++) {
    const firstName = randomItem(firstNames);
    const lastName = randomItem(lastNames);
    const name = `${firstName} ${lastName}`;
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${randomInt(1, 999)}@example.com`;
    
    // Choose 3-6 random skills
    const numSkills = randomInt(3, 6);
    const candidateSkills = [...skillsList].sort(() => 0.5 - Math.random()).slice(0, numSkills);
    
    // Distribution favoring earlier stages over later stages
    const stageRng = Math.random();
    let stage: CandidateStage;
    if (stageRng < 0.25) stage = 'APPLIED';
    else if (stageRng < 0.40) stage = 'SCREENING';
    else if (stageRng < 0.55) stage = 'REJECTED';
    else if (stageRng < 0.65) stage = 'SHORTLISTED';
    else if (stageRng < 0.75) stage = 'ASSESSMENT_SENT';
    else if (stageRng < 0.85) stage = 'ASSESSMENT_DONE';
    else if (stageRng < 0.92) stage = 'INTERVIEW';
    else if (stageRng < 0.97) stage = 'OFFER';
    else stage = 'HIRED';

    // Applied date should be earlier for later stages
    const appliedMaxDate = stage === 'APPLIED' ? now : new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
    const appliedAt = randomDate(thirtyDaysAgo, appliedMaxDate);
    
    // Slightly newer updatedAt
    const updatedAt = randomDate(appliedAt, now);

    candidatesData.push({
      id: `fake-candidate-${Date.now()}-${i}`,
      name,
      email,
      phone: `+1 ${randomInt(200, 999)}-${randomInt(100, 999)}-${randomInt(1000, 9999)}`,
      linkedIn: `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}`,
      location: randomItem(['San Francisco, CA', 'New York, NY', 'Austin, TX', 'London, UK', 'Remote', 'Toronto, ON', 'Berlin, Germany', 'Sydney, Australia']),
      stage,
      jobId: job.id,
      skillMatch: randomInt(40, 98),
      matchingSkills: candidateSkills,
      missingSkills: ['Kubernetes', 'Rust'].filter(s => !candidateSkills.includes(s)),
      aiSummary: `${name} is a strong candidate with a solid background in ${candidateSkills[0]} and ${candidateSkills[1]}. They demonstrate good problem-solving abilities and clear communication.`,
      rating: stage === 'REJECTED' ? randomInt(1, 2) : randomInt(3, 5),
      source: randomItem(['LinkedIn', 'Company Career Page', 'Referral', 'Indeed', 'Wellfound']),
      appliedAt,
      createdAt: appliedAt,
      updatedAt
    });
  }

  // Clear existing candidates to ensure totally clean run, or just insert them. Let's not delete, just insert.
  console.log(`Inserting 100 fake students into the job: ${job.title}...`);
  
  let successCount = 0;
  for (const c of candidatesData) {
    try {
      // Upsert by email to avoid unique constraint if we run multiple times
      const candidate = await prisma.candidate.upsert({
        where: { email_jobId: { email: c.email, jobId: job.id } },
        update: c,
        create: c
      });
      
      // Add fake education
      await prisma.education.create({
        data: {
          candidateId: candidate.id,
          institution: randomItem(universities),
          degree: randomItem(['B.S. Computer Science', 'M.S. Software Engineering', 'B.A. Information Systems']),
          startDate: new Date('2018-09-01'),
          endDate: new Date('2022-05-01'),
          gpa: +(Math.random() * (4.0 - 3.0) + 3.0).toFixed(2)
        }
      });
      
      // Add fake work experience
      await prisma.workExperience.create({
        data: {
          candidateId: candidate.id,
          company: randomItem(['Google', 'Meta', 'Amazon', 'Netflix', 'Apple', 'Stripe', 'Startup Inc.', 'Tech Solutions']),
          title: randomItem(['Software Engineer Intern', 'Junior Developer', 'Full Stack Developer']),
          startDate: new Date('2022-06-01'),
          isCurrent: true
        }
      });
      
      successCount++;
    } catch (err: any) {
      console.log(`Warning: Failed to insert ${c.email}: ${err.message}`);
    }
  }

  console.log(`✅ Seeded ${successCount} candidates successfully!`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
