import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function fixCandidates() {
  const latestJob = await prisma.job.findFirst({
    orderBy: { createdAt: 'desc' }
  });

  if (!latestJob) {
    console.log("No jobs found!");
    return;
  }

  console.log(`Linking all candidates to the newest job: ${latestJob.title} (ID: ${latestJob.id}, Company: ${latestJob.companyId})`);

  const updated = await prisma.candidate.updateMany({
    data: { jobId: latestJob.id }
  });

  console.log(`Updated ${updated.count} candidates successfully!`);
}

fixCandidates().finally(() => prisma.$disconnect());
