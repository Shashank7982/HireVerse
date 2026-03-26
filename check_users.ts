import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({ select: { email: true, companyId: true, name: true } });
  const companies = await prisma.company.findMany({ 
    include: { 
      jobs: { 
        select: { id: true, title: true, _count: { select: { candidates: true } } }
      } 
    } 
  });
  console.log('Users:');
  console.dir(users, { depth: null });
  console.log('Companies:');
  console.dir(companies, { depth: null });
}
main().finally(() => prisma.$disconnect());
