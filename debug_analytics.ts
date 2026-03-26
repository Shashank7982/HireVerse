import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function test() {
  const companyId = 'cmn7nimlo0006idgb'; // I'll search for this first
  
  const user = await prisma.user.findFirst({ include: { company: true } });
  if (!user) return console.log("No user");
  const cId = user.companyId;
  const rangeStart = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const candidatesData = await prisma.candidate.findMany({
    where: { job: { companyId: cId } },
    select: {
      createdAt: true,
      job: { select: { department: true } }
    }
  });

  console.log('Total candidates found for company:', candidatesData.length);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const candidatesOverTimeMap: Record<string, any> = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const monthLabel = monthNames[d.getMonth()];
    candidatesOverTimeMap[monthLabel] = { month: monthLabel };
  }

  for (const c of candidatesData) {
    const monthLabel = monthNames[c.createdAt.getMonth()];
    if (!candidatesOverTimeMap[monthLabel]) continue;
    
    const rawDept = (c.job?.department || 'Other').trim();
    let dept = rawDept;
    if (/engineer|tech/i.test(rawDept)) dept = 'Engineering';
    else if (/design/i.test(rawDept)) dept = 'Design';
    else if (/data/i.test(rawDept)) dept = 'Data';
    
    candidatesOverTimeMap[monthLabel][dept] = (candidatesOverTimeMap[monthLabel][dept] || 0) + 1;
  }

  console.log('Final Data Sample:');
  console.dir(Object.values(candidatesOverTimeMap), { depth: null });
}

test().finally(() => prisma.$disconnect());
