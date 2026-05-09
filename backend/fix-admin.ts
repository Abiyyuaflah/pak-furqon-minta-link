import prisma from './src/lib/prisma';
import bcrypt from 'bcrypt';

async function main() {
  try {
    const hash = await bcrypt.hash('admin123', 10);
    console.log('Hash created');
    
    const user = await prisma.user.upsert({
      where: { email: 'admin@wdu.com' },
      update: { passwordHash: hash },
      create: { 
        email: 'admin@wdu.com', 
        passwordHash: hash, 
        name: 'Admin', 
        role: 'SUPER_ADMIN' 
      }
    });
    console.log('User ready:', user.email, '-', user.role);
  } catch (e) {
    console.error('Error:', e);
  } finally {
    await prisma.$disconnect();
  }
}
main();
