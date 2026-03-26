import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const jobs = await prisma.job.findMany();
  console.log(`Found ${jobs.length} jobs.`);
  
  const count = await prisma.candidate.count();
  console.log(`Found ${count} candidates in total.`);
  
  const companyCounts = await prisma.company.findMany({
    include: {
      jobs: {
        include: { _count: { select: { candidates: true } } }
      }
    }
  });

  console.dir(companyCounts, { depth: null });
}

main().finally(() => prisma.$disconnect());
