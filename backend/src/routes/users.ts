import { Router } from 'express';
import prisma from '../lib/prisma';
import bcrypt from 'bcryptjs';
import { verifySuperAdmin, verifyAuth } from '../middleware/auth';

const router = Router();

// GET all users
router.get('/', verifySuperAdmin, async (req: any, res: any) => {
  const { role, search } = req.query;
  const where: any = {};
  if (role && role !== 'ALL') {
    where.role = role;
  }
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }
try {
  const users = await prisma.user.findMany({
    where,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      avatarUrl: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(users);
} catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET single user
router.get('/:id', verifySuperAdmin, async (req: any, res: any) => {
  const { id } = req.params;
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST create new user
router.post('/', verifySuperAdmin, async (req: any, res: any) => {
  const { email, name, password, role } = req.body;
  if (!email || !name || !password || !role) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  if (!['SUPER_ADMIN', 'EDITOR'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role' });
  }
  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
const user = await prisma.user.create({
  data: { email, name, passwordHash, role },
  select: {
    id: true,
    email: true,
    name: true,
    role: true,
    avatarUrl: true,
    createdAt: true,
  },
});
    res.json(user);
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT update user
router.put('/:id', verifySuperAdmin, async (req: any, res: any) => {
  const { id } = req.params;
  const { name, email, role } = req.body;
  
  try {
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    if (email && email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({ where: { email } });
      if (emailExists) {
        return res.status(400).json({ error: 'Email already exists' });
      }
    }
    
    if (role && !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    
const updatedUser = await prisma.user.update({
  where: { id },
  data: {
    ...(name && { name }),
    ...(email && { email }),
    ...(role && { role }),
  },
  select: {
    id: true,
    email: true,
    name: true,
    role: true,
    avatarUrl: true,
    createdAt: true,
    updatedAt: true,
  },
});
    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT update own profile (for ProfilePage - allows password change)
router.put('/me/profile', verifyAuth, async (req: any, res: any) => {
  const { userId } = req.user;
  const { name, email, currentPassword, newPassword } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const data: any = {};
    if (name) data.name = name;
    if (email && email !== user.email) {
      const exists = await prisma.user.findUnique({ where: { email } });
      if (exists) return res.status(400).json({ error: 'Email already exists' });
      data.email = email;
    }
    if (newPassword) {
      if (!currentPassword) return res.status(400).json({ error: 'Current password is required' });
      const valid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!valid) return res.status(400).json({ error: 'Current password is incorrect' });
      data.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, email: true, name: true, role: true, avatarUrl: true },
    });
    res.json(updated);
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET user by ID
router.get('/:id', verifyAuth, async (req: any, res: any) => {
  const { id } = req.params;
  const { userId, role } = req.user;
  if (userId !== id && role !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, role: true, avatarUrl: true, createdAt: true, updatedAt: true },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE user
router.delete('/:id', verifySuperAdmin, async (req: any, res: any) => {
  const { id } = req.params;
  if (req.user.userId === id) {
    return res.status(400).json({ error: 'Cannot delete your own account' });
  }
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    await prisma.user.delete({ where: { id } });
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST reset password
router.post('/:id/reset-password', verifySuperAdmin, async (req: any, res: any) => {
  const { id } = req.params;
  const { newPassword, password } = req.body;
  const pass = newPassword || password;
  if (!pass) {
    return res.status(400).json({ error: 'New password is required' });
  }
  try {
    const passwordHash = await bcrypt.hash(pass, 10);
    await prisma.user.update({
      where: { id },
      data: { passwordHash },
    });
    res.json({ success: true });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH update user avatar
router.patch('/:id/avatar', verifyAuth, async (req: any, res: any) => {
  const { id } = req.params;
  const { avatarUrl } = req.body;
  const { userId, role } = req.user;

  if (userId !== id && role !== 'SUPER_ADMIN') {
    return res.status(403).json({ error: 'Forbidden: Can only update your own avatar' });
  }

  if (!avatarUrl) {
    return res.status(400).json({ error: 'avatarUrl is required' });
  }

  try {
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { avatarUrl },
      select: { id: true, email: true, name: true, role: true, avatarUrl: true },
    });
    res.json(updatedUser);
  } catch (error) {
    console.error('Error updating avatar:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
