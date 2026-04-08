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
  
  if (user.role !== 'MANAGER') {
    return NextResponse.json({ message: 'Forbidden: Manager access required' }, { status: 403 });
  }

  const { id } = await params;
  const leaveId = parseInt(id);

  if (isNaN(leaveId)) {
    return NextResponse.json({ message: 'Invalid leave ID' }, { status: 400 });
  }

  const leave = db.getLeaveById(leaveId);
  if (!leave) {
    return NextResponse.json({ message: 'Leave not found' }, { status: 404 });
  }

  // Verify the leave belongs to a team member
  const leaveUser = db.findUserById(leave.user_id);
  if (!leaveUser || leaveUser.manager_id !== user.id) {
    return NextResponse.json({ message: 'Forbidden: Not your team member' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { status } = body;

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return NextResponse.json({ message: 'Invalid status' }, { status: 400 });
    }

    const updatedLeave = db.updateLeaveStatus(leaveId, status, user.id);
    return NextResponse.json(updatedLeave);
  } catch (error) {
    return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
  }
}
