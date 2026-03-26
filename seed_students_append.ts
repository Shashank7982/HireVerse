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
  console.log('🌱 Starting append-only fake students seed...');

  const job = await prisma.job.findFirst({
    orderBy: { createdAt: 'desc' },
    include: { company: true }
  });

  if (!job) {
    console.log('Error: No jobs available.');
    process.exit(1);
  }

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Generate 100 new candidates
  const candidatesData = [];
  const usedEmails = new Set();
  const sessionTokenBase = `fake_seed_${Date.now()}`;
  
  for (let i = 0; i < 100; i++) {
    const firstName = randomItem(firstNames);
    const lastName = randomItem(lastNames);
    const name = `${firstName} ${lastName}`;
    
    let email = `${sessionTokenBase}_${i}_${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`;
    while (usedEmails.has(email)) {
      email = `${sessionTokenBase}_${i}_${firstName.toLowerCase()}.${lastName.toLowerCase()}${randomInt(1, 999)}@example.com`;
    }
    usedEmails.add(email);

    const numSkills = randomInt(3, 6);
    const candidateSkills = [...skillsList].sort(() => 0.5 - Math.random()).slice(0, numSkills);
    
    let stage: CandidateStage;
    if (i < 25) stage = 'APPLIED';
    else if (i < 40) stage = 'SCREENING';
    else if (i < 55) stage = 'REJECTED';
    else if (i < 65) stage = 'SHORTLISTED';
    else if (i < 75) stage = 'ASSESSMENT_SENT';
    else if (i < 85) stage = 'ASSESSMENT_DONE';
    else if (i < 92) stage = 'INTERVIEW';
    else if (i < 97) stage = 'OFFER';
    else stage = 'HIRED';

    const appliedMaxDate = stage === 'APPLIED' ? now : new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
    const appliedAt = randomDate(thirtyDaysAgo, appliedMaxDate);
    const updatedAt = randomDate(appliedAt, now);

    candidatesData.push({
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

  console.log(`Inserting 100 new candidates into newest job: ${job.title}...`);
  await prisma.candidate.createMany({
    data: candidatesData,
    skipDuplicates: true
  });
  console.log('✅ Base candidates inserted.');

  // Find the exact ones we just inserted
  const newlyInserted = await prisma.candidate.findMany({
    where: { jobId: job.id, email: { startsWith: `${sessionTokenBase}_` } }
  });

  const eduData = newlyInserted.map(c => ({
    candidateId: c.id,
    institution: randomItem(universities),
    degree: randomItem(['B.S. Computer Science', 'M.S. Software Engineering', 'B.A. Information Systems']),
    startDate: new Date('2018-09-01'),
    endDate: new Date('2022-05-01'),
    gpa: +(Math.random() * (4.0 - 3.0) + 3.0).toFixed(2)
  }));
  
  const xpData = newlyInserted.map(c => ({
    candidateId: c.id,
    company: randomItem(['Google', 'Meta', 'Amazon', 'Netflix', 'Apple', 'Stripe', 'Startup Inc.', 'Tech Solutions']),
    title: randomItem(['Software Engineer Intern', 'Junior Developer', 'Full Stack Developer']),
    startDate: new Date('2022-06-01'),
    isCurrent: true
  }));

  console.log(`Inserting education and experiences...`);
  await prisma.education.createMany({ data: eduData, skipDuplicates: true });
  await prisma.workExperience.createMany({ data: xpData, skipDuplicates: true });

  console.log(`✅ Seeded ${newlyInserted.length} new candidates fully into job: ${job.title}!`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
