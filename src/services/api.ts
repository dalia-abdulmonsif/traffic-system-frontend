import axios from 'axios';
import type {
  User, Office, TaskCategory, FixedTask, FixedTaskAssignment,
  FloatingTask, SystemCapacity, OfficeCapacity, CapacityMember, AuthResponse,
} from '../types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const api = axios.create({ baseURL: BASE_URL, timeout: 8000 });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = (email: string, password: string): Promise<AuthResponse> =>
  api.post('/auth/login', { email, password }).then(r => r.data);

export const logout = (): Promise<void> =>
  api.post('/auth/logout').then(() => undefined);

export const getMe = (): Promise<User> =>
  api.get('/auth/me').then(r => r.data);

export const getOffices = (): Promise<Office[]> =>
  api.get('/offices').then(r => r.data);

export const getUsers = (params?: { office_id?: number; role?: string }): Promise<User[]> =>
  api.get('/users', { params }).then(r => r.data);

export const getTaskCategories = (): Promise<TaskCategory[]> =>
  api.get('/task-categories').then(r => r.data);

export const getFixedTasks = (): Promise<FixedTask[]> =>
  api.get('/fixed-tasks').then(r => r.data);

export const getFixedTaskAssignments = (
  params?: { user_id?: number; date?: string; week_start?: string }
): Promise<FixedTaskAssignment[]> =>
  api.get('/fixed-task-assignments', { params }).then(r => r.data);

export const updateFixedTaskAssignment = (id: number, status: string): Promise<FixedTaskAssignment> =>
  api.patch(`/fixed-task-assignments/${id}`, { status }).then(r => r.data);

export const generateWeeklyAssignments = (
  officeId: number, weekStart: string
): Promise<{ assignments_created: number; assignments: FixedTaskAssignment[] }> =>
  api.post('/fixed-tasks/generate-weekly', { office_id: officeId, week_start: weekStart }).then(r => r.data);

export const getFloatingTasks = (
  params?: { office_id?: number; status?: string; assigned_to?: number; category_id?: number }
): Promise<FloatingTask[]> =>
  api.get('/floating-tasks', { params }).then(r => r.data);

export const createFloatingTask = (data: Partial<FloatingTask>): Promise<FloatingTask> =>
  api.post('/floating-tasks', data).then(r => r.data);

export const updateFloatingTask = (id: number, data: Partial<FloatingTask>): Promise<FloatingTask> =>
  api.put(`/floating-tasks/${id}`, data).then(r => r.data);

export const autoRouteFloatingTask = (
  id: number
): Promise<{ message: string; assigned_to: User; cross_office: boolean; task: FloatingTask }> =>
  api.post(`/floating-tasks/${id}/auto-route`).then(r => r.data);

export const getSystemCapacity = (date?: string): Promise<SystemCapacity> =>
  api.get('/capacity/system', { params: date ? { date } : {} }).then(r => r.data);

export const getOfficeCapacity = (officeId: number, date?: string): Promise<OfficeCapacity> =>
  api.get(`/capacity/offices/${officeId}`, { params: date ? { date } : {} }).then(r => r.data);

export const getUserCapacity = (userId: number, date?: string): Promise<CapacityMember> =>
  api.get(`/capacity/users/${userId}`, { params: date ? { date } : {} }).then(r => r.data);

// ── Mock Data ──────────────────────────────────────────────────────────────────

const TODAY = '2026-01-20';
const WEEK_START = '2026-01-20';

const mockOffices: Office[] = [
  { id: 1, name: 'Dubai Office', city: 'Dubai', timezone: 'Asia/Dubai', is_active: true },
  { id: 2, name: 'London Office', city: 'London', timezone: 'Europe/London', is_active: true },
  { id: 3, name: 'New York Office', city: 'New York', timezone: 'America/New_York', is_active: true },
];

const mockCategories: TaskCategory[] = [
  { id: 1, name: 'Podcast Clip Generation', units: 2, type: 'fixed', is_active: true },
  { id: 2, name: 'Live Show Edit', units: 3, type: 'fixed', is_active: true },
  { id: 3, name: 'Storyboard Creation', units: 1, type: 'floating', is_active: true },
  { id: 4, name: 'Client Amendment', units: 1, type: 'floating', is_active: true },
  { id: 5, name: 'Reel Edit 60s', units: 2, type: 'floating', is_active: true },
  { id: 6, name: 'Takeover Coverage', units: 8, type: 'floating', is_active: true },
  { id: 7, name: 'Reel Shooting', units: 3, type: 'floating', is_active: true },
];

const mockUsers: User[] = [
  // Dubai (office_id: 1)
  { id: 1, name: 'Aisha Al-Farsi', email: 'aisha@example.com', role: 'editor', office_id: 1, daily_capacity_units: 16, is_active: true, office: mockOffices[0] },
  { id: 2, name: 'Omar Khalid', email: 'omar@example.com', role: 'editor', office_id: 1, daily_capacity_units: 16, is_active: true, office: mockOffices[0] },
  { id: 3, name: 'Sara Mahmoud', email: 'sara@example.com', role: 'designer', office_id: 1, daily_capacity_units: 14, is_active: true, office: mockOffices[0] },
  { id: 4, name: 'Khalid Hassan', email: 'khalid@example.com', role: 'editor', office_id: 1, daily_capacity_units: 12, is_active: true, office: mockOffices[0] },
  // London (office_id: 2)
  { id: 5, name: 'James Whitfield', email: 'james@example.com', role: 'editor', office_id: 2, daily_capacity_units: 16, is_active: true, office: mockOffices[1] },
  { id: 6, name: 'Priya Sharma', email: 'priya@example.com', role: 'editor', office_id: 2, daily_capacity_units: 16, is_active: true, office: mockOffices[1] },
  { id: 7, name: 'Tom Clarke', email: 'tom@example.com', role: 'designer', office_id: 2, daily_capacity_units: 14, is_active: true, office: mockOffices[1] },
  { id: 8, name: 'Elena Popescu', email: 'elena@example.com', role: 'editor', office_id: 2, daily_capacity_units: 12, is_active: true, office: mockOffices[1] },
  { id: 9, name: 'Ben Okafor', email: 'ben@example.com', role: 'editor', office_id: 2, daily_capacity_units: 10, is_active: true, office: mockOffices[1] },
  // New York (office_id: 3)
  { id: 10, name: 'Marcus Thompson', email: 'marcus@example.com', role: 'manager', office_id: 3, daily_capacity_units: 16, is_active: true, office: mockOffices[2] },
  { id: 11, name: 'Jasmine Rivera', email: 'jasmine@example.com', role: 'editor', office_id: 3, daily_capacity_units: 16, is_active: true, office: mockOffices[2] },
  { id: 12, name: 'Derek Washington', email: 'derek@example.com', role: 'editor', office_id: 3, daily_capacity_units: 16, is_active: true, office: mockOffices[2] },
  { id: 13, name: 'Chloe Bennett', email: 'chloe@example.com', role: 'designer', office_id: 3, daily_capacity_units: 14, is_active: true, office: mockOffices[2] },
  { id: 14, name: 'Ryan Park', email: 'ryan@example.com', role: 'editor', office_id: 3, daily_capacity_units: 10, is_active: true, office: mockOffices[2] },
];

const mockFixedTasks: FixedTask[] = [
  { id: 1, name: 'Podcast Clip – Monday', task_category_id: 1, units: 2, description: 'Weekly podcast clip', is_active: true, category: mockCategories[0] },
  { id: 2, name: 'Live Show Edit – Friday', task_category_id: 2, units: 3, description: 'Weekly live show edit', is_active: true, category: mockCategories[1] },
  { id: 3, name: 'Podcast Clip – Wednesday', task_category_id: 1, units: 2, description: 'Mid-week podcast clip', is_active: true, category: mockCategories[0] },
];

const mockFixedTaskAssignments: FixedTaskAssignment[] = [
  { id: 1, fixed_task_id: 1, user_id: 1, assigned_date: WEEK_START, status: 'completed', fixedTask: mockFixedTasks[0], user: mockUsers[0] },
  { id: 2, fixed_task_id: 2, user_id: 2, assigned_date: '2026-01-24', status: 'pending', fixedTask: mockFixedTasks[1], user: mockUsers[1] },
  { id: 3, fixed_task_id: 3, user_id: 3, assigned_date: '2026-01-22', status: 'in_progress', fixedTask: mockFixedTasks[2], user: mockUsers[2] },
  { id: 4, fixed_task_id: 1, user_id: 5, assigned_date: WEEK_START, status: 'completed', fixedTask: mockFixedTasks[0], user: mockUsers[4] },
  { id: 5, fixed_task_id: 2, user_id: 6, assigned_date: '2026-01-22', status: 'in_progress', fixedTask: mockFixedTasks[1], user: mockUsers[5] },
  { id: 6, fixed_task_id: 1, user_id: 10, assigned_date: WEEK_START, status: 'completed', fixedTask: mockFixedTasks[0], user: mockUsers[9] },
  { id: 7, fixed_task_id: 2, user_id: 11, assigned_date: '2026-01-21', status: 'in_progress', fixedTask: mockFixedTasks[1], user: mockUsers[10] },
  { id: 8, fixed_task_id: 3, user_id: 12, assigned_date: '2026-01-22', status: 'pending', fixedTask: mockFixedTasks[2], user: mockUsers[11] },
];

const mockFloatingTasks: FloatingTask[] = [
  { id: 1, title: 'Reel Edit – Product Launch', task_category_id: 5, office_id: 1, assigned_to: 1, original_editor_id: 1, description: 'Product launch reel', units: 2, complexity: 'medium', status: 'in_progress', cross_office: false, assigned_date: TODAY, due_date: '2026-01-21', category: mockCategories[4], office: mockOffices[0], assignedTo: mockUsers[0] },
  { id: 2, title: 'Client Amendment – Adidas Rd.2', task_category_id: 4, office_id: 1, assigned_to: 1, original_editor_id: 1, description: 'Adidas round 2 amendments', units: 1, complexity: 'low', status: 'pending', cross_office: false, assigned_date: null, due_date: '2026-01-22', category: mockCategories[3], office: mockOffices[0], assignedTo: mockUsers[0] },
  { id: 3, title: 'Storyboard – Summer Campaign', task_category_id: 3, office_id: 1, assigned_to: 2, original_editor_id: 2, description: 'Summer campaign storyboard', units: 1, complexity: 'low', status: 'pending', cross_office: false, assigned_date: null, due_date: '2026-01-22', category: mockCategories[2], office: mockOffices[0], assignedTo: mockUsers[1] },
  { id: 4, title: 'Takeover Coverage – Expo', task_category_id: 6, office_id: 1, assigned_to: 3, original_editor_id: 3, description: 'Expo takeover coverage', units: 8, complexity: 'high', status: 'in_progress', cross_office: false, assigned_date: TODAY, due_date: '2026-01-21', category: mockCategories[5], office: mockOffices[0], assignedTo: mockUsers[2] },
  { id: 5, title: 'Reel Edit – Nike Collab', task_category_id: 5, office_id: 2, assigned_to: 5, original_editor_id: 5, description: 'Nike collab reel edit', units: 2, complexity: 'high', status: 'in_progress', cross_office: false, assigned_date: TODAY, due_date: '2026-01-22', category: mockCategories[4], office: mockOffices[1], assignedTo: mockUsers[4] },
  { id: 6, title: 'Client Amendment – Burberry Rd.1', task_category_id: 4, office_id: 2, assigned_to: 6, original_editor_id: 6, description: 'Burberry round 1 amendments', units: 1, complexity: 'low', status: 'pending', cross_office: false, assigned_date: null, due_date: '2026-01-21', category: mockCategories[3], office: mockOffices[1], assignedTo: mockUsers[5] },
  { id: 7, title: 'Takeover Coverage – Wimbledon', task_category_id: 6, office_id: 2, assigned_to: 8, original_editor_id: 8, description: 'Wimbledon takeover', units: 8, complexity: 'high', status: 'in_progress', cross_office: false, assigned_date: TODAY, due_date: '2026-01-24', category: mockCategories[5], office: mockOffices[1], assignedTo: mockUsers[7] },
  { id: 8, title: 'Reel Edit – Jordan Brand', task_category_id: 5, office_id: 3, assigned_to: 10, original_editor_id: 10, description: 'Jordan brand reel', units: 2, complexity: 'medium', status: 'in_progress', cross_office: false, assigned_date: TODAY, due_date: '2026-01-21', category: mockCategories[4], office: mockOffices[2], assignedTo: mockUsers[9] },
  { id: 9, title: 'Takeover Coverage – Super Bowl Prep', task_category_id: 6, office_id: 3, assigned_to: 11, original_editor_id: 11, description: 'Super Bowl prep coverage', units: 8, complexity: 'high', status: 'pending', cross_office: false, assigned_date: null, due_date: '2026-01-25', category: mockCategories[5], office: mockOffices[2], assignedTo: mockUsers[10] },
  { id: 10, title: 'Storyboard – NY Fashion Week', task_category_id: 3, office_id: 3, assigned_to: null, original_editor_id: null, description: 'NY fashion week storyboard', units: 1, complexity: 'low', status: 'pending', cross_office: false, assigned_date: null, due_date: '2026-01-22', category: mockCategories[2], office: mockOffices[2], assignedTo: undefined },
  { id: 11, title: 'Reel Shooting – Brand Promo', task_category_id: 7, office_id: 1, assigned_to: 4, original_editor_id: 4, description: 'Brand promo reel shooting', units: 3, complexity: 'medium', status: 'assigned', cross_office: false, assigned_date: TODAY, due_date: '2026-01-23', category: mockCategories[6], office: mockOffices[0], assignedTo: mockUsers[3] },
  { id: 12, title: 'Reel Shooting – London Campaign', task_category_id: 7, office_id: 2, assigned_to: 7, original_editor_id: 7, description: 'London campaign reel shooting', units: 3, complexity: 'medium', status: 'completed', cross_office: false, assigned_date: '2026-01-19', due_date: '2026-01-20', category: mockCategories[6], office: mockOffices[1], assignedTo: mockUsers[6] },
];

// Dubai team members for capacity
const dubaiMembers: CapacityMember[] = [
  { user_id: 1, user_name: 'Aisha Al-Farsi', office: 'Dubai Office', total_units: 16, used_units: 12, available_units: 4, utilization_percent: 75.0 },
  { user_id: 2, user_name: 'Omar Khalid', office: 'Dubai Office', total_units: 16, used_units: 8, available_units: 8, utilization_percent: 50.0 },
  { user_id: 3, user_name: 'Sara Mahmoud', office: 'Dubai Office', total_units: 14, used_units: 14, available_units: 0, utilization_percent: 100.0 },
  { user_id: 4, user_name: 'Khalid Hassan', office: 'Dubai Office', total_units: 12, used_units: 4, available_units: 8, utilization_percent: 33.3 },
];

const londonMembers: CapacityMember[] = [
  { user_id: 5, user_name: 'James Whitfield', office: 'London Office', total_units: 16, used_units: 10, available_units: 6, utilization_percent: 62.5 },
  { user_id: 6, user_name: 'Priya Sharma', office: 'London Office', total_units: 16, used_units: 13, available_units: 3, utilization_percent: 81.3 },
  { user_id: 7, user_name: 'Tom Clarke', office: 'London Office', total_units: 14, used_units: 6, available_units: 8, utilization_percent: 42.9 },
  { user_id: 8, user_name: 'Elena Popescu', office: 'London Office', total_units: 12, used_units: 9, available_units: 3, utilization_percent: 75.0 },
  { user_id: 9, user_name: 'Ben Okafor', office: 'London Office', total_units: 10, used_units: 3, available_units: 7, utilization_percent: 30.0 },
];

const nyMembers: CapacityMember[] = [
  { user_id: 10, user_name: 'Marcus Thompson', office: 'New York Office', total_units: 16, used_units: 11, available_units: 5, utilization_percent: 68.8 },
  { user_id: 11, user_name: 'Jasmine Rivera', office: 'New York Office', total_units: 16, used_units: 14, available_units: 2, utilization_percent: 87.5 },
  { user_id: 12, user_name: 'Derek Washington', office: 'New York Office', total_units: 16, used_units: 7, available_units: 9, utilization_percent: 43.8 },
  { user_id: 13, user_name: 'Chloe Bennett', office: 'New York Office', total_units: 14, used_units: 5, available_units: 9, utilization_percent: 35.7 },
  { user_id: 14, user_name: 'Ryan Park', office: 'New York Office', total_units: 10, used_units: 2, available_units: 8, utilization_percent: 20.0 },
];

const mockSystemCapacity: SystemCapacity = {
  date: TODAY,
  total_units: dubaiMembers.reduce((s, m) => s + m.total_units, 0) + londonMembers.reduce((s, m) => s + m.total_units, 0) + nyMembers.reduce((s, m) => s + m.total_units, 0),
  used_units: dubaiMembers.reduce((s, m) => s + m.used_units, 0) + londonMembers.reduce((s, m) => s + m.used_units, 0) + nyMembers.reduce((s, m) => s + m.used_units, 0),
  available_units: dubaiMembers.reduce((s, m) => s + m.available_units, 0) + londonMembers.reduce((s, m) => s + m.available_units, 0) + nyMembers.reduce((s, m) => s + m.available_units, 0),
  offices: [
    {
      office_id: 1, office_name: 'Dubai Office', city: 'Dubai', date: TODAY,
      total_units: dubaiMembers.reduce((s, m) => s + m.total_units, 0),
      used_units: dubaiMembers.reduce((s, m) => s + m.used_units, 0),
      available_units: dubaiMembers.reduce((s, m) => s + m.available_units, 0),
      team_members: dubaiMembers,
    },
    {
      office_id: 2, office_name: 'London Office', city: 'London', date: TODAY,
      total_units: londonMembers.reduce((s, m) => s + m.total_units, 0),
      used_units: londonMembers.reduce((s, m) => s + m.used_units, 0),
      available_units: londonMembers.reduce((s, m) => s + m.available_units, 0),
      team_members: londonMembers,
    },
    {
      office_id: 3, office_name: 'New York Office', city: 'New York', date: TODAY,
      total_units: nyMembers.reduce((s, m) => s + m.total_units, 0),
      used_units: nyMembers.reduce((s, m) => s + m.used_units, 0),
      available_units: nyMembers.reduce((s, m) => s + m.available_units, 0),
      team_members: nyMembers,
    },
  ],
};

export const mockData = {
  offices: mockOffices,
  users: mockUsers,
  taskCategories: mockCategories,
  fixedTasks: mockFixedTasks,
  fixedTaskAssignments: mockFixedTaskAssignments,
  floatingTasks: mockFloatingTasks,
  systemCapacity: mockSystemCapacity,
};
