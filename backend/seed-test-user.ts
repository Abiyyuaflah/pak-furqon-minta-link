import prisma from './src/lib/prisma';
import bcrypt from 'bcrypt';

async function main() {
  const passwordHash = await bcrypt.hash('admin123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'admin@wdu.com' },
    update: {},
    create: {
      email: 'admin@wdu.com',
      passwordHash,
      name: 'Admin User',
      role: 'SUPER_ADMIN',
    },
  });
  console.log('User created:', user);
  await prisma.$disconnect();
}

main();
