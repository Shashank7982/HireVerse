import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const companyId = 'cmn7neu8k0000idgbbc1cxdql';
  const cands = await prisma.candidate.findMany({
    where: { job: { companyId: companyId } },
    select: {
      createdAt: true,
      job: { select: { department: true } }
    }
  });
  console.log(`Candidates for HireVerse: ${cands.length}`);
  
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const candidatesOverTimeMap: Record<string, any> = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const monthLabel = monthNames[d.getMonth()];
    candidatesOverTimeMap[monthLabel] = { month: monthLabel };
  }

  for (const c of cands) {
    const monthLabel = monthNames[c.createdAt.getMonth()];
    if (!candidatesOverTimeMap[monthLabel]) continue;
    
    const rawDept = (c.job?.department || 'Other').trim();
    let dept = rawDept;
    if (/engineer|tech/i.test(rawDept)) dept = 'Engineering';
    else if (/design/i.test(rawDept)) dept = 'Design';
    else if (/data/i.test(rawDept)) dept = 'Data';
    
    candidatesOverTimeMap[monthLabel][dept] = (candidatesOverTimeMap[monthLabel][dept] || 0) + 1;
  }
  
  console.log('Final Array:');
  console.dir(Object.values(candidatesOverTimeMap), { depth: null });
}

main().finally(() => prisma.$disconnect());
