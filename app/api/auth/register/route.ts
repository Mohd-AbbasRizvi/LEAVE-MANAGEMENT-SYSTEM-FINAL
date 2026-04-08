import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/mock-db';
import { createToken, hashPassword } from '@/lib/auth-utils';

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, role } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    const existingUser = db.findUserByEmail(email);
    
    if (existingUser) {
      return NextResponse.json(
        { message: 'User already exists' },
        { status: 400 }
      );
    }

    const hashedPassword = hashPassword(password);

    const user = db.createUser({
      name,
      email,
      password: hashedPassword,
      role: role || 'EMPLOYEE',
      manager_id: null,
    });

    const token = createToken(user.id);

    return NextResponse.json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        manager_id: user.manager_id,
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { message: 'Server error' },
      { status: 500 }
    );
  }
}
