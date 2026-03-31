export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'editor' | 'designer';
  office_id: number;
  daily_capacity_units: number;
  is_active: boolean;
  office?: Office;
}

export interface Office {
  id: number;
  name: string;
  city: string;
  timezone: string;
  is_active: boolean;
}

export interface TaskCategory {
  id: number;
  name: string;
  units: number;
  type: 'fixed' | 'floating';
  is_active: boolean;
}

export interface FixedTask {
  id: number;
  name: string;
  task_category_id: number;
  units: number;
  description: string;
  is_active: boolean;
  category?: TaskCategory;
}

export interface FixedTaskAssignment {
  id: number;
  fixed_task_id: number;
  user_id: number;
  assigned_date: string;
  status: 'pending' | 'in_progress' | 'completed';
  fixedTask?: FixedTask & { category?: TaskCategory };
  user?: User;
}

export interface FloatingTask {
  id: number;
  title: string;
  task_category_id: number;
  office_id: number;
  assigned_to: number | null;
  original_editor_id: number | null;
  description: string;
  units: number;
  complexity: 'low' | 'medium' | 'high';
  status: 'pending' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  cross_office: boolean;
  assigned_date: string | null;
  due_date: string | null;
  category?: TaskCategory;
  office?: Office;
  assignedTo?: User;
  originalEditor?: User;
}

export interface CapacityMember {
  user_id: number;
  user_name: string;
  office: string;
  total_units: number;
  used_units: number;
  available_units: number;
  utilization_percent: number;
}

export interface OfficeCapacity {
  office_id: number;
  office_name: string;
  city: string;
  date: string;
  total_units: number;
  used_units: number;
  available_units: number;
  team_members: CapacityMember[];
}

export interface SystemCapacity {
  date: string;
  total_units: number;
  used_units: number;
  available_units: number;
  offices: OfficeCapacity[];
}

export interface AuthResponse {
  user: User;
  token: string;
}
