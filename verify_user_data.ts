import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findFirst({
    where: { name: 'Naman Srivastava' }
  });
  if (!user) return console.log('User Naman not found');
  
  console.log('User Name:', user.name);
  console.log('User CompanyId:', user.companyId);
  
  const jobs = await prisma.job.findMany({
    where: { companyId: user.companyId },
    include: { _count: { select: { candidates: true } } }
  });
  
  console.log('Jobs for this company:', jobs.length);
  jobs.forEach(j => {
    console.log(`- Job: "${j.title}" (Dept: "${j.department}") -> Candidates: ${j._count.candidates}`);
  });
  
  const cands = await prisma.candidate.findMany({
    where: { job: { companyId: user.companyId } },
    take: 5,
    include: { job: true }
  });
  console.log('Sample candidate data for this company:');
  cands.forEach(c => {
    console.log(`- Candidate: ${c.email}, Job Dept: "${c.job.department}", CreatedAt: ${c.createdAt}`);
  });
}

main().finally(() => prisma.$disconnect());
