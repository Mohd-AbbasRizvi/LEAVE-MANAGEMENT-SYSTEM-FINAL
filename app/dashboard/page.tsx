'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { leavesAPI, adminAPI, managerAPI } from '@/lib/api';
import { StatCard } from '@/components/dashboard/stat-card';
import { LeavesTable } from '@/components/dashboard/leaves-table';
import { StatCardSkeleton, TableSkeleton } from '@/components/dashboard/skeleton-loader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarDays, Users, Clock, CheckCircle, XCircle, FileText, UserCog, Briefcase } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface LeaveStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

interface UserStats {
  total: number;
  employees: number;
  managers: number;
  admins: number;
}

interface TeamStats {
  size: number;
}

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

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const isManager = user?.role === 'MANAGER';

  const [leaveStats, setLeaveStats] = useState<LeaveStats | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [teamStats, setTeamStats] = useState<TeamStats | null>(null);
  const [recentLeaves, setRecentLeaves] = useState<Leave[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      if (isAdmin) {
        // Admin: fetch all stats
        const [dashboardRes, leavesRes] = await Promise.all([
          adminAPI.getDashboard(),
          adminAPI.getAllLeaves(),
        ]);
        setLeaveStats(dashboardRes.data.leaves);
        setUserStats(dashboardRes.data.users);
        setRecentLeaves(leavesRes.data.slice(0, 5));
      } else if (isManager) {
        // Manager: fetch team stats and own leaves
        const [dashboardRes, teamLeavesRes, myLeavesRes] = await Promise.all([
          managerAPI.getDashboard(),
          managerAPI.getTeamLeaves(),
          leavesAPI.getMyLeaves(),
        ]);
        setLeaveStats(dashboardRes.data.leaves);
        setTeamStats({ size: dashboardRes.data.team.size });
        // Show team leaves for quick actions
        setRecentLeaves(teamLeavesRes.data.slice(0, 5));
      } else {
        // Employee: fetch own stats
        const [statsRes, leavesRes] = await Promise.all([
          leavesAPI.getStats(),
          leavesAPI.getMyLeaves(),
        ]);
        setLeaveStats(statsRes.data);
        setRecentLeaves(leavesRes.data.slice(0, 5));
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isAdmin, isManager]);

  const getDashboardTitle = () => {
    if (isAdmin) return 'Admin Dashboard';
    if (isManager) return 'Manager Dashboard';
    return 'My Dashboard';
  };

  const getDashboardDescription = () => {
    if (isAdmin) return 'Manage all users and leave requests';
    if (isManager) return 'Manage your team and their leave requests';
    return 'Track your leave requests';
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">{getDashboardTitle()}</h1>
          <p className="text-muted-foreground">{getDashboardDescription()}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
        <TableSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">{getDashboardTitle()}</h1>
          <p className="text-muted-foreground">{getDashboardDescription()}</p>
        </div>
        {!isAdmin && (
          <Link href="/dashboard/apply">
            <Button>
              <FileText className="mr-2 h-4 w-4" />
              Apply for Leave
            </Button>
          </Link>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title={isManager ? 'Team Leaves' : 'Total Leaves'}
          value={leaveStats?.total || 0}
          description={isAdmin ? 'All leave requests' : isManager ? 'From your team' : 'Your total requests'}
          icon={CalendarDays}
        />
        <StatCard
          title="Pending"
          value={leaveStats?.pending || 0}
          description="Awaiting approval"
          icon={Clock}
          iconClassName="bg-warning/10 text-warning"
        />
        <StatCard
          title="Approved"
          value={leaveStats?.approved || 0}
          description="Approved requests"
          icon={CheckCircle}
          iconClassName="bg-success/10 text-success"
        />
        <StatCard
          title="Rejected"
          value={leaveStats?.rejected || 0}
          description="Rejected requests"
          icon={XCircle}
          iconClassName="bg-destructive/10 text-destructive"
        />
      </div>

      {/* Admin-only user stats */}
      {isAdmin && userStats && (
        <div className="grid gap-4 md:grid-cols-4">
          <StatCard
            title="Total Users"
            value={userStats.total}
            description="All registered users"
            icon={Users}
          />
          <StatCard
            title="Admins"
            value={userStats.admins}
            description="System administrators"
            icon={UserCog}
            iconClassName="bg-red-500/10 text-red-500"
          />
          <StatCard
            title="Managers"
            value={userStats.managers}
            description="Team managers"
            icon={Briefcase}
            iconClassName="bg-blue-500/10 text-blue-500"
          />
          <StatCard
            title="Employees"
            value={userStats.employees}
            description="Regular employees"
            icon={Users}
            iconClassName="bg-green-500/10 text-green-500"
          />
        </div>
      )}

      {/* Manager-only team stats */}
      {isManager && teamStats && (
        <div className="grid gap-4 md:grid-cols-2">
          <StatCard
            title="Team Size"
            value={teamStats.size}
            description="Employees under your management"
            icon={Users}
            iconClassName="bg-blue-500/10 text-blue-500"
          />
          <Card className="flex items-center p-6">
            <div className="flex-1">
              <h3 className="text-sm font-medium text-muted-foreground">Quick Actions</h3>
              <div className="mt-2 flex gap-2">
                <Link href="/dashboard/team">
                  <Button variant="outline" size="sm">
                    View Team
                  </Button>
                </Link>
                <Link href="/dashboard/team-leaves">
                  <Button variant="outline" size="sm">
                    Manage Leaves
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Recent Leaves */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>
              {isAdmin ? 'Recent Leave Requests' : isManager ? 'Team Leave Requests' : 'My Recent Leaves'}
            </CardTitle>
            <CardDescription>
              {isAdmin
                ? 'Latest leave requests from all employees'
                : isManager
                ? 'Leave requests from your team members'
                : 'Your recent leave requests'}
            </CardDescription>
          </div>
          <Link href={isAdmin ? '/dashboard/all-leaves' : isManager ? '/dashboard/team-leaves' : '/dashboard/leaves'}>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <LeavesTable
            leaves={recentLeaves}
            isAdmin={isAdmin}
            isManager={isManager}
            onRefresh={fetchData}
          />
        </CardContent>
      </Card>
    </div>
  );
}
