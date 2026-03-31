export interface Task {
  id: string;
  title: string;
  type: 'fixed' | 'floating';
  category: string;
  units: number;
  assignedTo: string; // memberId
  status: 'pending' | 'in-progress' | 'completed' | 'unassigned';
  dueDate: string;
  office: string;
  dayOfWeek?: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';
}

export interface TeamMember {
  id: string;
  name: string;
  office: string;
  role: string;
  dailyCapacity: number; // units (1 unit = 30 min)
  usedUnits: number;
  tasks: Task[];
}

export interface Office {
  id: string;
  name: string;
  city: string;
  members: TeamMember[];
}

export interface TaskCategory {
  name: string;
  units: number;
  description: string;
}

export interface OfficeStats {
  office: string;
  city: string;
  totalCapacity: number;
  usedCapacity: number;
  memberCount: number;
}

export interface DashboardStats {
  totalTasks: number;
  completedTasks: number;
  totalCapacity: number;
  usedCapacity: number;
  officeStats: OfficeStats[];
}

export interface CapacityByOffice {
  office: string;
  city: string;
  totalCapacity: number;
  usedCapacity: number;
  members: TeamMember[];
}
