import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/mock-db';
import { getUserFromRequest } from '@/lib/auth-utils';

// Get user's own leaves
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const leaves = db.getLeavesByUserId(user.id);
    return NextResponse.json(leaves);
  } catch (error) {
    console.error('Get leaves error:', error);
    return NextResponse.json(
      { message: 'Server error' },
      { status: 500 }
    );
  }
}

// Apply for leave
export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { type, start_date, end_date, reason } = await request.json();

    if (!type || !start_date || !end_date || !reason) {
      return NextResponse.json(
        { message: 'All fields are required' },
        { status: 400 }
      );
    }

    const leave = db.createLeave({
      user_id: user.id,
      type,
      start_date,
      end_date,
      reason,
    });

    return NextResponse.json(
      { message: 'Leave application submitted successfully', leave },
      { status: 201 }
    );
  } catch (error) {
    console.error('Apply leave error:', error);
    return NextResponse.json(
      { message: 'Server error' },
      { status: 500 }
    );
  }
}
