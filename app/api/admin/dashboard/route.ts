import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/mock-db';
import { getUserFromRequest } from '@/lib/auth-utils';

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  
  if (user.role !== 'ADMIN') {
    return NextResponse.json({ message: 'Forbidden: Admin access required' }, { status: 403 });
  }

  const userStats = db.getUserStats();
  const leaveStats = db.getLeaveStats();

  return NextResponse.json({
    users: {
      total: userStats.total,
      admins: userStats.admins,
      managers: userStats.managers,
      employees: userStats.employees,
    },
    leaves: {
      total: leaveStats.total,
      pending: leaveStats.pending,
      approved: leaveStats.approved,
      rejected: leaveStats.rejected,
    },
  });
}
