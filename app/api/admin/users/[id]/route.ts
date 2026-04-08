import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/mock-db';
import { getUserFromRequest } from '@/lib/auth-utils';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromRequest(request);
  
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  
  if (user.role !== 'ADMIN') {
    return NextResponse.json({ message: 'Forbidden: Admin access required' }, { status: 403 });
  }

  const { id } = await params;
  const userId = parseInt(id);

  if (isNaN(userId)) {
    return NextResponse.json({ message: 'Invalid user ID' }, { status: 400 });
  }

  const targetUser = db.findUserById(userId);
  if (!targetUser) {
    return NextResponse.json({ message: 'User not found' }, { status: 404 });
  }

  try {
    const body = await request.json();
    const { role, manager_id, name } = body;

    // Validate role if provided
    if (role && !['ADMIN', 'MANAGER', 'EMPLOYEE'].includes(role)) {
      return NextResponse.json({ message: 'Invalid role' }, { status: 400 });
    }

    // Validate manager_id if provided
    if (manager_id !== undefined && manager_id !== null) {
      const manager = db.findUserById(manager_id);
      if (!manager || manager.role !== 'MANAGER') {
        return NextResponse.json({ message: 'Invalid manager' }, { status: 400 });
      }
    }

    // Cannot assign admin to a manager
    if (role === 'ADMIN' && manager_id) {
      return NextResponse.json({ message: 'Admins cannot have a manager' }, { status: 400 });
    }

    const updatedUser = db.updateUser(userId, {
      role: role || targetUser.role,
      manager_id: manager_id !== undefined ? manager_id : targetUser.manager_id,
      name: name || targetUser.name,
    });

    if (!updatedUser) {
      return NextResponse.json({ message: 'Failed to update user' }, { status: 500 });
    }

    const { password: _, ...userWithoutPassword } = updatedUser;
    return NextResponse.json(userWithoutPassword);
  } catch (error) {
    return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getUserFromRequest(request);
  
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  
  if (user.role !== 'ADMIN') {
    return NextResponse.json({ message: 'Forbidden: Admin access required' }, { status: 403 });
  }

  const { id } = await params;
  const userId = parseInt(id);

  if (isNaN(userId)) {
    return NextResponse.json({ message: 'Invalid user ID' }, { status: 400 });
  }

  // Cannot delete self
  if (userId === user.id) {
    return NextResponse.json({ message: 'Cannot delete yourself' }, { status: 400 });
  }

  const deleted = db.deleteUser(userId);
  if (!deleted) {
    return NextResponse.json({ message: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({ message: 'User deleted successfully' });
}
