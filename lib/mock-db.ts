// In-memory mock database for demonstration purposes
// In production, replace with actual MySQL/PostgreSQL database

export type UserRole = 'ADMIN' | 'MANAGER' | 'EMPLOYEE';

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  manager_id: number | null;
  created_at: Date;
}

export interface Leave {
  id: number;
  user_id: number;
  type: 'ANNUAL' | 'SICK' | 'PERSONAL' | 'MATERNITY' | 'PATERNITY' | 'UNPAID';
  start_date: string;
  end_date: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approved_by: number | null;
  created_at: Date;
}

// Mock data with bcrypt hashed password for "password123"
const MOCK_PASSWORD_HASH = '$2a$10$rIC9JQR8mK3l.Z6x7jN5..QHD8zH3gN9D5UgQ8Qz7K5xC9vN3ZvKC';

class MockDatabase {
  private users: User[] = [
    {
      id: 1,
      name: 'Admin User',
      email: 'admin@example.com',
      password: MOCK_PASSWORD_HASH,
      role: 'ADMIN',
      manager_id: null,
      created_at: new Date('2024-01-01'),
    },
    {
      id: 2,
      name: 'Sarah Manager',
      email: 'sarah@example.com',
      password: MOCK_PASSWORD_HASH,
      role: 'MANAGER',
      manager_id: null,
      created_at: new Date('2024-01-10'),
    },
    {
      id: 3,
      name: 'Mike Manager',
      email: 'mike@example.com',
      password: MOCK_PASSWORD_HASH,
      role: 'MANAGER',
      manager_id: null,
      created_at: new Date('2024-01-12'),
    },
    {
      id: 4,
      name: 'John Employee',
      email: 'john@example.com',
      password: MOCK_PASSWORD_HASH,
      role: 'EMPLOYEE',
      manager_id: 2, // Reports to Sarah
      created_at: new Date('2024-01-15'),
    },
    {
      id: 5,
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: MOCK_PASSWORD_HASH,
      role: 'EMPLOYEE',
      manager_id: 2, // Reports to Sarah
      created_at: new Date('2024-02-01'),
    },
    {
      id: 6,
      name: 'Bob Wilson',
      email: 'bob@example.com',
      password: MOCK_PASSWORD_HASH,
      role: 'EMPLOYEE',
      manager_id: 3, // Reports to Mike
      created_at: new Date('2024-02-15'),
    },
  ];

  private leaves: Leave[] = [
    {
      id: 1,
      user_id: 4,
      type: 'ANNUAL',
      start_date: '2024-03-15',
      end_date: '2024-03-20',
      reason: 'Family vacation',
      status: 'APPROVED',
      approved_by: 2,
      created_at: new Date('2024-03-01'),
    },
    {
      id: 2,
      user_id: 4,
      type: 'SICK',
      start_date: '2024-04-05',
      end_date: '2024-04-06',
      reason: 'Flu symptoms',
      status: 'APPROVED',
      approved_by: 2,
      created_at: new Date('2024-04-04'),
    },
    {
      id: 3,
      user_id: 5,
      type: 'PERSONAL',
      start_date: '2024-04-10',
      end_date: '2024-04-12',
      reason: 'Personal matters',
      status: 'PENDING',
      approved_by: null,
      created_at: new Date('2024-04-08'),
    },
    {
      id: 4,
      user_id: 6,
      type: 'ANNUAL',
      start_date: '2024-04-20',
      end_date: '2024-04-25',
      reason: 'Travel plans',
      status: 'PENDING',
      approved_by: null,
      created_at: new Date('2024-04-15'),
    },
    {
      id: 5,
      user_id: 2,
      type: 'SICK',
      start_date: '2024-05-01',
      end_date: '2024-05-02',
      reason: 'Medical appointment',
      status: 'PENDING',
      approved_by: null,
      created_at: new Date('2024-04-28'),
    },
  ];

  private userIdCounter = 7;
  private leaveIdCounter = 6;

  // User methods
  findUserByEmail(email: string): User | undefined {
    return this.users.find((u) => u.email === email);
  }

  findUserById(id: number): User | undefined {
    return this.users.find((u) => u.id === id);
  }

  getAllUsers(): Omit<User, 'password'>[] {
    return this.users.map(({ password, ...user }) => user);
  }

  getUsersByRole(role: UserRole): Omit<User, 'password'>[] {
    return this.users
      .filter((u) => u.role === role)
      .map(({ password, ...user }) => user);
  }

  getTeamMembers(managerId: number): Omit<User, 'password'>[] {
    return this.users
      .filter((u) => u.manager_id === managerId)
      .map(({ password, ...user }) => user);
  }

  createUser(data: Omit<User, 'id' | 'created_at'>): User {
    const user: User = {
      ...data,
      id: this.userIdCounter++,
      created_at: new Date(),
    };
    this.users.push(user);
    return user;
  }

  updateUser(id: number, data: Partial<Pick<User, 'role' | 'manager_id' | 'name'>>): User | null {
    const user = this.users.find((u) => u.id === id);
    if (!user) return null;
    
    if (data.role !== undefined) user.role = data.role;
    if (data.manager_id !== undefined) user.manager_id = data.manager_id;
    if (data.name !== undefined) user.name = data.name;
    
    return user;
  }

  deleteUser(id: number): boolean {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) return false;
    
    // Update users who had this user as manager
    this.users.forEach((u) => {
      if (u.manager_id === id) {
        u.manager_id = null;
      }
    });
    
    this.users.splice(index, 1);
    // Also delete user's leaves
    this.leaves = this.leaves.filter((l) => l.user_id !== id);
    return true;
  }

  getUserCount(): number {
    return this.users.length;
  }

  getUserStats(): { total: number; admins: number; managers: number; employees: number } {
    const total = this.users.length;
    const admins = this.users.filter((u) => u.role === 'ADMIN').length;
    const managers = this.users.filter((u) => u.role === 'MANAGER').length;
    const employees = this.users.filter((u) => u.role === 'EMPLOYEE').length;
    return { total, admins, managers, employees };
  }

  getManagers(): Omit<User, 'password'>[] {
    return this.users
      .filter((u) => u.role === 'MANAGER')
      .map(({ password, ...user }) => user);
  }

  // Leave methods
  getLeavesByUserId(userId: number): (Leave & { user_name?: string })[] {
    return this.leaves
      .filter((l) => l.user_id === userId)
      .map((leave) => {
        const user = this.findUserById(leave.user_id);
        return { ...leave, user_name: user?.name };
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  getLeavesByTeam(managerId: number): (Leave & { user_name?: string; user_email?: string })[] {
    const teamMemberIds = this.users
      .filter((u) => u.manager_id === managerId)
      .map((u) => u.id);
    
    return this.leaves
      .filter((l) => teamMemberIds.includes(l.user_id))
      .map((leave) => {
        const user = this.findUserById(leave.user_id);
        return { ...leave, user_name: user?.name, user_email: user?.email };
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  getAllLeaves(): (Leave & { user_name?: string; user_email?: string })[] {
    return this.leaves
      .map((leave) => {
        const user = this.findUserById(leave.user_id);
        return { ...leave, user_name: user?.name, user_email: user?.email };
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  getLeaveById(id: number): Leave | undefined {
    return this.leaves.find((l) => l.id === id);
  }

  createLeave(data: Omit<Leave, 'id' | 'created_at' | 'status' | 'approved_by'>): Leave {
    const leave: Leave = {
      ...data,
      id: this.leaveIdCounter++,
      status: 'PENDING',
      approved_by: null,
      created_at: new Date(),
    };
    this.leaves.push(leave);
    return leave;
  }

  updateLeaveStatus(id: number, status: Leave['status'], approvedBy?: number): Leave | null {
    const leave = this.leaves.find((l) => l.id === id);
    if (!leave) return null;
    leave.status = status;
    if (approvedBy) leave.approved_by = approvedBy;
    return leave;
  }

  deleteLeave(id: number): boolean {
    const index = this.leaves.findIndex((l) => l.id === id);
    if (index === -1) return false;
    this.leaves.splice(index, 1);
    return true;
  }

  getLeaveStats(): { pending: number; approved: number; rejected: number; total: number } {
    const pending = this.leaves.filter((l) => l.status === 'PENDING').length;
    const approved = this.leaves.filter((l) => l.status === 'APPROVED').length;
    const rejected = this.leaves.filter((l) => l.status === 'REJECTED').length;
    return { pending, approved, rejected, total: this.leaves.length };
  }

  getLeaveStatsByUser(userId: number): { pending: number; approved: number; rejected: number; total: number } {
    const userLeaves = this.leaves.filter((l) => l.user_id === userId);
    const pending = userLeaves.filter((l) => l.status === 'PENDING').length;
    const approved = userLeaves.filter((l) => l.status === 'APPROVED').length;
    const rejected = userLeaves.filter((l) => l.status === 'REJECTED').length;
    return { pending, approved, rejected, total: userLeaves.length };
  }

  getLeaveStatsByTeam(managerId: number): { pending: number; approved: number; rejected: number; total: number } {
    const teamMemberIds = this.users
      .filter((u) => u.manager_id === managerId)
      .map((u) => u.id);
    
    const teamLeaves = this.leaves.filter((l) => teamMemberIds.includes(l.user_id));
    const pending = teamLeaves.filter((l) => l.status === 'PENDING').length;
    const approved = teamLeaves.filter((l) => l.status === 'APPROVED').length;
    const rejected = teamLeaves.filter((l) => l.status === 'REJECTED').length;
    return { pending, approved, rejected, total: teamLeaves.length };
  }

  // Check if a user belongs to a manager's team
  isUserInTeam(userId: number, managerId: number): boolean {
    const user = this.findUserById(userId);
    return user?.manager_id === managerId;
  }
}

// Singleton instance
export const db = new MockDatabase();
