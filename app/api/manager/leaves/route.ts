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

  const leaves = db.getLeavesByTeam(user.id);
  return NextResponse.json(leaves);
}
