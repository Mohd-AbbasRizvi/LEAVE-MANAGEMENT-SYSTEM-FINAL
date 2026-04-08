import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/mock-db';
import { getUserFromRequest } from '@/lib/auth-utils';

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  
  if (user.role !== 'MANAGER') {
    return NextResponse.json({ message: 'Forbidden: Manager access required' }, { status: 403 });
  }

  const team = db.getTeamMembers(user.id);
  const leaveStats = db.getLeaveStatsByTeam(user.id);

  return NextResponse.json({
    team: {
      size: team.length,
      members: team,
    },
    leaves: {
      total: leaveStats.total,
      pending: leaveStats.pending,
      approved: leaveStats.approved,
      rejected: leaveStats.rejected,
    },
  });
}
