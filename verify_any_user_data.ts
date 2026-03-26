import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findFirst();
  if (!user) return console.log('No user');
  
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
}

main().finally(() => prisma.$disconnect());
