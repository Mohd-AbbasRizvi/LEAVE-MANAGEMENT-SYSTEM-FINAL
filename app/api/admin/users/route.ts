import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/mock-db';
import { getUserFromRequest, hashPassword } from '@/lib/auth-utils';

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  
  if (user.role !== 'ADMIN') {
    return NextResponse.json({ message: 'Forbidden: Admin access required' }, { status: 403 });
  }

  const users = db.getAllUsers();
  return NextResponse.json(users);
}

export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  
  if (user.role !== 'ADMIN') {
    return NextResponse.json({ message: 'Forbidden: Admin access required' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { name, email, password, role, manager_id } = body;

    if (!name || !email || !password || !role) {
      return NextResponse.json({ message: 'All fields are required' }, { status: 400 });
    }

    if (!['ADMIN', 'MANAGER', 'EMPLOYEE'].includes(role)) {
      return NextResponse.json({ message: 'Invalid role' }, { status: 400 });
    }

    const existingUser = db.findUserByEmail(email);
    if (existingUser) {
      return NextResponse.json({ message: 'Email already exists' }, { status: 400 });
    }

    // Validate manager_id if provided
    if (manager_id) {
      const manager = db.findUserById(manager_id);
      if (!manager || manager.role !== 'MANAGER') {
        return NextResponse.json({ message: 'Invalid manager' }, { status: 400 });
      }
    }

    const newUser = db.createUser({
      name,
      email,
      password: hashPassword(password),
      role,
      manager_id: role === 'EMPLOYEE' ? (manager_id || null) : null,
    });

    const { password: _, ...userWithoutPassword } = newUser;
    return NextResponse.json(userWithoutPassword, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
  }
}
