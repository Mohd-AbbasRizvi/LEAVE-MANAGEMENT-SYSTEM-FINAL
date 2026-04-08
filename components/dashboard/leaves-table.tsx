'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { MoreHorizontal, Check, X, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { leavesAPI, adminAPI, managerAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import { useState } from 'react';

interface Leave {
  id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  created_at: string;
}

interface LeavesTableProps {
  leaves: Leave[];
  isAdmin?: boolean;
  isManager?: boolean;
  onRefresh: () => void;
}

const statusStyles = {
  PENDING: 'bg-warning/10 text-warning border-warning/20',
  APPROVED: 'bg-success/10 text-success border-success/20',
  REJECTED: 'bg-destructive/10 text-destructive border-destructive/20',
};

const leaveTypeStyles: Record<string, string> = {
  ANNUAL: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  SICK: 'bg-red-500/10 text-red-500 border-red-500/20',
  PERSONAL: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  MATERNITY: 'bg-pink-500/10 text-pink-500 border-pink-500/20',
  PATERNITY: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20',
  UNPAID: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
};

export function LeavesTable({ leaves, isAdmin = false, isManager = false, onRefresh }: LeavesTableProps) {
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const canApprove = isAdmin || isManager;
  const showEmployeeColumn = isAdmin || isManager;

  const handleStatusUpdate = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    setLoadingId(id);
    try {
      if (isAdmin) {
        await adminAPI.updateLeaveStatus(id, status);
      } else if (isManager) {
        await managerAPI.updateLeaveStatus(id, status);
      }
      toast.success(`Leave ${status.toLowerCase()}`);
      onRefresh();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to update leave status');
    } finally {
      setLoadingId(null);
    }
  };

  const handleCancel = async (id: number) => {
    setLoadingId(id);
    try {
      await leavesAPI.cancel(id);
      toast.success('Leave cancelled');
      onRefresh();
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to cancel leave');
    } finally {
      setLoadingId(null);
    }
  };

  if (leaves.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground">No leave requests found</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            {showEmployeeColumn && <TableHead>Employee</TableHead>}
            <TableHead>Type</TableHead>
            <TableHead>Start Date</TableHead>
            <TableHead>End Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Submitted</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leaves.map((leave) => (
            <TableRow key={leave.id}>
              {showEmployeeColumn && (
                <TableCell>
                  <div>
                    <p className="font-medium">{leave.user_name}</p>
                    <p className="text-xs text-muted-foreground">{leave.user_email}</p>
                  </div>
                </TableCell>
              )}
              <TableCell>
                <Badge
                  variant="outline"
                  className={cn('font-medium', leaveTypeStyles[leave.type] || 'bg-muted')}
                >
                  {leave.type}
                </Badge>
              </TableCell>
              <TableCell>{format(new Date(leave.start_date), 'MMM dd, yyyy')}</TableCell>
              <TableCell>{format(new Date(leave.end_date), 'MMM dd, yyyy')}</TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={cn('font-medium', statusStyles[leave.status])}
                >
                  {leave.status}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {format(new Date(leave.created_at), 'MMM dd, yyyy')}
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled={loadingId === leave.id}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Open menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {canApprove && leave.status === 'PENDING' && (
                      <>
                        <DropdownMenuItem
                          onClick={() => handleStatusUpdate(leave.id, 'APPROVED')}
                          className="text-success"
                        >
                          <Check className="mr-2 h-4 w-4" />
                          Approve
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleStatusUpdate(leave.id, 'REJECTED')}
                          className="text-destructive"
                        >
                          <X className="mr-2 h-4 w-4" />
                          Reject
                        </DropdownMenuItem>
                      </>
                    )}
                    {!canApprove && leave.status === 'PENDING' && (
                      <DropdownMenuItem
                        onClick={() => handleCancel(leave.id)}
                        className="text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Cancel
                      </DropdownMenuItem>
                    )}
                    {((canApprove && leave.status !== 'PENDING') || (!canApprove && leave.status !== 'PENDING')) && (
                      <DropdownMenuItem disabled>
                        No actions available
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
