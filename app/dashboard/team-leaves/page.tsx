'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { managerAPI } from '@/lib/api';
import { LeavesTable } from '@/components/dashboard/leaves-table';
import { TableSkeleton } from '@/components/dashboard/skeleton-loader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, ClipboardList } from 'lucide-react';
import { useRouter } from 'next/navigation';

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

export default function TeamLeavesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [filteredLeaves, setFilteredLeaves] = useState<Leave[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    if (user?.role !== 'MANAGER') {
      router.push('/dashboard');
      return;
    }
    fetchLeaves();
  }, [user, router]);

  useEffect(() => {
    filterLeaves();
  }, [leaves, searchTerm, statusFilter]);

  const fetchLeaves = async () => {
    try {
      const response = await managerAPI.getTeamLeaves();
      setLeaves(response.data);
    } catch (error) {
      console.error('Error fetching team leaves:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterLeaves = () => {
    let filtered = [...leaves];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (leave) =>
          leave.user_name.toLowerCase().includes(term) ||
          leave.user_email.toLowerCase().includes(term) ||
          leave.type.toLowerCase().includes(term)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((leave) => leave.status === statusFilter);
    }

    setFilteredLeaves(filtered);
  };

  if (user?.role !== 'MANAGER') {
    return null;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Team Leave Requests</h1>
        <p className="text-muted-foreground">
          Review and manage leave requests from your team members
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" />
              <div>
                <CardTitle>Leave Requests</CardTitle>
                <CardDescription>
                  {filteredLeaves.length} of {leaves.length} requests
                </CardDescription>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by name or type..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-full sm:w-64"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <TableSkeleton />
          ) : (
            <LeavesTable
              leaves={filteredLeaves}
              isManager={true}
              onRefresh={fetchLeaves}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
