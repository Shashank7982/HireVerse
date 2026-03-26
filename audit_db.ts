import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, companyId: true } });
  const companies = await prisma.company.findMany({ include: { _count: { select: { jobs: true } } } });
  const candidates = await prisma.candidate.groupBy({
    by: ['jobId'],
    _count: true
  });
  
  console.log('--- USERS ---');
  console.dir(users, { depth: null });
  console.log('--- COMPANIES ---');
  console.dir(companies, { depth: null });
  console.log('--- CANDIDATE COUNTS BY JOB ---');
  console.dir(candidates, { depth: null });
  
  const jobs = await prisma.job.findMany({ select: { id: true, title: true, companyId: true, department: true } });
  console.log('--- JOBS ---');
  console.dir(jobs, { depth: null });
}

main().finally(() => prisma.$disconnect());
