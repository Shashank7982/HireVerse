import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function check() {
  const candidates = await prisma.candidate.count();
  const jobs = await prisma.job.count();
  const cands = await prisma.candidate.findMany({
    take: 10,
    include: { job: true }
  });
  console.log('Candidates:', candidates);
  console.log('Jobs:', jobs);
  cands.forEach(c => {
    console.log(`- Dept: "${c.job.department}"`);
  });
}

check().finally(() => prisma.$disconnect());
