import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/mock-db';
import { getUserFromRequest } from '@/lib/auth-utils';

export async function PUT(request: NextRequest) {
  const user = getUserFromRequest(request);
  
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  
  if (user.role !== 'ADMIN') {
    return NextResponse.json({ message: 'Forbidden: Admin access required' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { userId, managerId } = body;

    if (!userId) {
      return NextResponse.json({ message: 'User ID is required' }, { status: 400 });
    }

    const targetUser = db.findUserById(userId);
    if (!targetUser) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    // Cannot assign admin to a manager
    if (targetUser.role === 'ADMIN') {
      return NextResponse.json({ message: 'Cannot assign a manager to an admin' }, { status: 400 });
    }

    // Validate manager if provided
    if (managerId !== null && managerId !== undefined) {
      const manager = db.findUserById(managerId);
      if (!manager || manager.role !== 'MANAGER') {
        return NextResponse.json({ message: 'Invalid manager' }, { status: 400 });
      }
    }

    const updatedUser = db.updateUser(userId, { manager_id: managerId || null });
    if (!updatedUser) {
      return NextResponse.json({ message: 'Failed to update user' }, { status: 500 });
    }

    const { password: _, ...userWithoutPassword } = updatedUser;
    return NextResponse.json(userWithoutPassword);
  } catch (error) {
    return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
  }
}
