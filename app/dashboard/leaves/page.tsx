'use client';

import { useEffect, useState } from 'react';
import { leavesAPI } from '@/lib/api';
import { LeavesTable } from '@/components/dashboard/leaves-table';
import { TableSkeleton } from '@/components/dashboard/skeleton-loader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Link from 'next/link';
import { FileText, Filter } from 'lucide-react';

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

export default function MyLeavesPage() {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [filteredLeaves, setFilteredLeaves] = useState<Leave[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const fetchLeaves = async () => {
    try {
      const response = await leavesAPI.getMyLeaves();
      setLeaves(response.data);
      setFilteredLeaves(response.data);
    } catch (error) {
      console.error('Error fetching leaves:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  useEffect(() => {
    let filtered = [...leaves];

    if (statusFilter !== 'all') {
      filtered = filtered.filter((leave) => leave.status === statusFilter);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter((leave) => leave.type === typeFilter);
    }

    setFilteredLeaves(filtered);
  }, [statusFilter, typeFilter, leaves]);

  const leaveTypes = [...new Set(leaves.map((leave) => leave.type))];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">My Leaves</h1>
            <p className="text-muted-foreground">View and manage your leave requests</p>
          </div>
        </div>
        <TableSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Leaves</h1>
          <p className="text-muted-foreground">View and manage your leave requests</p>
        </div>
        <Link href="/dashboard/apply">
          <Button>
            <FileText className="mr-2 h-4 w-4" />
            Apply for Leave
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Leave History</CardTitle>
              <CardDescription>
                {filteredLeaves.length} leave request{filteredLeaves.length !== 1 ? 's' : ''} found
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {leaveTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <LeavesTable leaves={filteredLeaves} isAdmin={false} onRefresh={fetchLeaves} />
        </CardContent>
      </Card>
    </div>
  );
}
