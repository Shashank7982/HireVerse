import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({ 
    include: { company: true }
  });
  users.forEach(u => {
    console.log(`User: ${u.name} (${u.email}) -> Company: ${u.company?.name || 'none'} (${u.companyId})`);
  });
}
main().finally(() => prisma.$disconnect());
