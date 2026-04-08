import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/mock-db';
import { getUserFromRequest } from '@/lib/auth-utils';

export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Return stats based on role
    let stats;
    if (user.role === 'ADMIN') {
      // Admin sees all stats
      stats = db.getLeaveStats();
    } else if (user.role === 'MANAGER') {
      // Manager sees team stats
      stats = db.getLeaveStatsByTeam(user.id);
    } else {
      // Employee sees only their own stats
      stats = db.getLeaveStatsByUser(user.id);
    }
    
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Get leave stats error:', error);
    return NextResponse.json(
      { message: 'Server error' },
      { status: 500 }
    );
  }
}
