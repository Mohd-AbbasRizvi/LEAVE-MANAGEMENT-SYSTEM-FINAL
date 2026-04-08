import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/mock-db';
import { getUserFromRequest } from '@/lib/auth-utils';

// Update leave status (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (user.role !== 'ADMIN') {
      return NextResponse.json(
        { message: 'Admin access required' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const { status } = await request.json();

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return NextResponse.json(
        { message: 'Invalid status' },
        { status: 400 }
      );
    }

    const leave = db.updateLeaveStatus(parseInt(id), status);
    
    if (!leave) {
      return NextResponse.json(
        { message: 'Leave not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: `Leave ${status.toLowerCase()} successfully`,
      leave,
    });
  } catch (error) {
    console.error('Update leave error:', error);
    return NextResponse.json(
      { message: 'Server error' },
      { status: 500 }
    );
  }
}

// Cancel leave (user's own pending leaves only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getUserFromRequest(request);
    
    if (!user) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const leaveId = parseInt(id);
    const leave = db.getLeaveById(leaveId);
    
    if (!leave) {
      return NextResponse.json(
        { message: 'Leave not found' },
        { status: 404 }
      );
    }

    // Only allow canceling own pending leaves or admin can cancel any
    if (user.role !== 'ADMIN' && leave.user_id !== user.id) {
      return NextResponse.json(
        { message: 'Not authorized to cancel this leave' },
        { status: 403 }
      );
    }

    if (leave.status !== 'PENDING' && user.role !== 'ADMIN') {
      return NextResponse.json(
        { message: 'Can only cancel pending leaves' },
        { status: 400 }
      );
    }

    db.deleteLeave(leaveId);
    return NextResponse.json({ message: 'Leave cancelled successfully' });
  } catch (error) {
    console.error('Cancel leave error:', error);
    return NextResponse.json(
      { message: 'Server error' },
      { status: 500 }
    );
  }
}
