import axios from 'axios';
import type { TeamMember, Task, Office, DashboardStats, CapacityByOffice } from '../types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const api = axios.create({ baseURL: BASE_URL, timeout: 5000 });

export const getTeamMembers = (officeId?: string): Promise<TeamMember[]> => {
  const params = officeId ? { officeId } : {};
  return api.get('/team-members', { params }).then(r => r.data);
};

export const getTasks = (filters?: { type?: string; office?: string; status?: string; assignedTo?: string }): Promise<Task[]> => {
  return api.get('/tasks', { params: filters }).then(r => r.data);
};

export const getOffices = (): Promise<Office[]> => {
  return api.get('/offices').then(r => r.data);
};

export const getDashboardStats = (): Promise<DashboardStats> => {
  return api.get('/dashboard/stats').then(r => r.data);
};

export const createTask = (task: Partial<Task>): Promise<Task> => {
  return api.post('/tasks', task).then(r => r.data);
};

export const updateTask = (id: string, updates: Partial<Task>): Promise<Task> => {
  return api.patch(`/tasks/${id}`, updates).then(r => r.data);
};

export const autoRouteTask = (taskId: string): Promise<{ assignedTo: TeamMember }> => {
  return api.post(`/tasks/${taskId}/auto-route`).then(r => r.data);
};

export const getCapacityByOffice = (): Promise<CapacityByOffice[]> => {
  return api.get('/capacity/by-office').then(r => r.data);
};

// ── Mock Data ──────────────────────────────────────────────────────────────────

const dubaiMembers: TeamMember[] = [
  {
    id: 'dm1', name: 'Aisha Al-Farsi', office: 'dubai', role: 'Senior Editor',
    dailyCapacity: 16, usedUnits: 12,
    tasks: [
      { id: 't1', title: 'Podcast Clip – Ep.47', type: 'fixed', category: 'Podcast Clip', units: 4, assignedTo: 'dm1', status: 'completed', dueDate: '2025-01-20', office: 'dubai', dayOfWeek: 'Mon' },
      { id: 't2', title: 'Reel Edit – Product Launch', type: 'floating', category: 'Reel Edit (60s)', units: 3, assignedTo: 'dm1', status: 'in-progress', dueDate: '2025-01-21', office: 'dubai' },
      { id: 't3', title: 'Client Amendment – Adidas Rd.2', type: 'floating', category: 'Client Amendment', units: 1, assignedTo: 'dm1', status: 'pending', dueDate: '2025-01-22', office: 'dubai' },
    ],
  },
  {
    id: 'dm2', name: 'Omar Khalid', office: 'dubai', role: 'Video Editor',
    dailyCapacity: 16, usedUnits: 8,
    tasks: [
      { id: 't4', title: 'Live Show Edit – Friday', type: 'fixed', category: 'Live Show Edit', units: 6, assignedTo: 'dm2', status: 'in-progress', dueDate: '2025-01-24', office: 'dubai', dayOfWeek: 'Fri' },
      { id: 't5', title: 'Storyboard – Summer Campaign', type: 'floating', category: 'Storyboard Creation', units: 1, assignedTo: 'dm2', status: 'pending', dueDate: '2025-01-22', office: 'dubai' },
    ],
  },
  {
    id: 'dm3', name: 'Sara Mahmoud', office: 'dubai', role: 'Motion Designer',
    dailyCapacity: 14, usedUnits: 14,
    tasks: [
      { id: 't6', title: 'Takeover Coverage – Expo', type: 'floating', category: 'Takeover Coverage', units: 8, assignedTo: 'dm3', status: 'in-progress', dueDate: '2025-01-21', office: 'dubai' },
      { id: 't7', title: 'Podcast Clip – Ep.48', type: 'fixed', category: 'Podcast Clip', units: 4, assignedTo: 'dm3', status: 'pending', dueDate: '2025-01-22', office: 'dubai', dayOfWeek: 'Wed' },
    ],
  },
  {
    id: 'dm4', name: 'Khalid Hassan', office: 'dubai', role: 'Content Strategist',
    dailyCapacity: 12, usedUnits: 4,
    tasks: [
      { id: 't8', title: 'Recurring Social Post', type: 'fixed', category: 'Recurring Content', units: 2, assignedTo: 'dm4', status: 'completed', dueDate: '2025-01-20', office: 'dubai', dayOfWeek: 'Mon' },
      { id: 't9', title: 'Storyboard – Ramadan Series', type: 'floating', category: 'Storyboard Creation', units: 1, assignedTo: 'dm4', status: 'pending', dueDate: '2025-01-23', office: 'dubai' },
    ],
  },
];

const londonMembers: TeamMember[] = [
  {
    id: 'lm1', name: 'James Whitfield', office: 'london', role: 'Lead Editor',
    dailyCapacity: 16, usedUnits: 10,
    tasks: [
      { id: 't10', title: 'Podcast Clip – Marketing Mavericks', type: 'fixed', category: 'Podcast Clip', units: 4, assignedTo: 'lm1', status: 'completed', dueDate: '2025-01-20', office: 'london', dayOfWeek: 'Mon' },
      { id: 't11', title: 'Reel Edit – Nike Collab (Complex)', type: 'floating', category: 'Reel Edit (60s)', units: 4, assignedTo: 'lm1', status: 'in-progress', dueDate: '2025-01-22', office: 'london' },
    ],
  },
  {
    id: 'lm2', name: 'Priya Sharma', office: 'london', role: 'Video Editor',
    dailyCapacity: 16, usedUnits: 13,
    tasks: [
      { id: 't12', title: 'Live Show Edit – Wednesday', type: 'fixed', category: 'Live Show Edit', units: 6, assignedTo: 'lm2', status: 'in-progress', dueDate: '2025-01-22', office: 'london', dayOfWeek: 'Wed' },
      { id: 't13', title: 'Client Amendment – Burberry Rd.1', type: 'floating', category: 'Client Amendment', units: 1, assignedTo: 'lm2', status: 'pending', dueDate: '2025-01-21', office: 'london' },
      { id: 't14', title: 'Reel Edit – Fashion Week', type: 'floating', category: 'Reel Edit (60s)', units: 2, assignedTo: 'lm2', status: 'pending', dueDate: '2025-01-23', office: 'london' },
    ],
  },
  {
    id: 'lm3', name: 'Tom Clarke', office: 'london', role: 'Motion Designer',
    dailyCapacity: 14, usedUnits: 6,
    tasks: [
      { id: 't15', title: 'Storyboard – Q1 Brand Strategy', type: 'floating', category: 'Storyboard Creation', units: 1, assignedTo: 'lm3', status: 'completed', dueDate: '2025-01-20', office: 'london' },
      { id: 't16', title: 'Recurring Newsletter Graphic', type: 'fixed', category: 'Recurring Content', units: 2, assignedTo: 'lm3', status: 'completed', dueDate: '2025-01-20', office: 'london', dayOfWeek: 'Mon' },
    ],
  },
  {
    id: 'lm4', name: 'Elena Popescu', office: 'london', role: 'Content Producer',
    dailyCapacity: 12, usedUnits: 9,
    tasks: [
      { id: 't17', title: 'Takeover Coverage – Wimbledon', type: 'floating', category: 'Takeover Coverage', units: 8, assignedTo: 'lm4', status: 'in-progress', dueDate: '2025-01-24', office: 'london' },
    ],
  },
  {
    id: 'lm5', name: 'Ben Okafor', office: 'london', role: 'Junior Editor',
    dailyCapacity: 10, usedUnits: 3,
    tasks: [
      { id: 't18', title: 'Client Amendment – Tesco Rd.3', type: 'floating', category: 'Client Amendment', units: 1, assignedTo: 'lm5', status: 'pending', dueDate: '2025-01-22', office: 'london' },
    ],
  },
];

const nyMembers: TeamMember[] = [
  {
    id: 'nm1', name: 'Marcus Thompson', office: 'new-york', role: 'Creative Director',
    dailyCapacity: 16, usedUnits: 11,
    tasks: [
      { id: 't19', title: 'Podcast Clip – The Grind Ep.12', type: 'fixed', category: 'Podcast Clip', units: 4, assignedTo: 'nm1', status: 'completed', dueDate: '2025-01-20', office: 'new-york', dayOfWeek: 'Mon' },
      { id: 't20', title: 'Reel Edit – Jordan Brand', type: 'floating', category: 'Reel Edit (60s)', units: 3, assignedTo: 'nm1', status: 'in-progress', dueDate: '2025-01-21', office: 'new-york' },
    ],
  },
  {
    id: 'nm2', name: 'Jasmine Rivera', office: 'new-york', role: 'Senior Editor',
    dailyCapacity: 16, usedUnits: 14,
    tasks: [
      { id: 't21', title: 'Live Show Edit – Tuesday', type: 'fixed', category: 'Live Show Edit', units: 6, assignedTo: 'nm2', status: 'in-progress', dueDate: '2025-01-21', office: 'new-york', dayOfWeek: 'Tue' },
      { id: 't22', title: 'Takeover Coverage – Super Bowl Prep', type: 'floating', category: 'Takeover Coverage', units: 8, assignedTo: 'nm2', status: 'pending', dueDate: '2025-01-25', office: 'new-york' },
    ],
  },
  {
    id: 'nm3', name: 'Derek Washington', office: 'new-york', role: 'Video Editor',
    dailyCapacity: 16, usedUnits: 7,
    tasks: [
      { id: 't23', title: 'Storyboard – NY Fashion Week', type: 'floating', category: 'Storyboard Creation', units: 1, assignedTo: 'nm3', status: 'pending', dueDate: '2025-01-22', office: 'new-york' },
      { id: 't24', title: 'Podcast Clip – Ep.13', type: 'fixed', category: 'Podcast Clip', units: 4, assignedTo: 'nm3', status: 'pending', dueDate: '2025-01-22', office: 'new-york', dayOfWeek: 'Wed' },
    ],
  },
  {
    id: 'nm4', name: 'Chloe Bennett', office: 'new-york', role: 'Motion Designer',
    dailyCapacity: 14, usedUnits: 5,
    tasks: [
      { id: 't25', title: 'Recurring Social Pack', type: 'fixed', category: 'Recurring Content', units: 2, assignedTo: 'nm4', status: 'completed', dueDate: '2025-01-20', office: 'new-york', dayOfWeek: 'Mon' },
      { id: 't26', title: 'Client Amendment – Pepsi Rd.1', type: 'floating', category: 'Client Amendment', units: 1, assignedTo: 'nm4', status: 'pending', dueDate: '2025-01-23', office: 'new-york' },
    ],
  },
  {
    id: 'nm5', name: 'Ryan Park', office: 'new-york', role: 'Junior Editor',
    dailyCapacity: 10, usedUnits: 2,
    tasks: [
      { id: 't27', title: 'Reel Edit – Tech Startup', type: 'floating', category: 'Reel Edit (60s)', units: 2, assignedTo: 'nm5', status: 'pending', dueDate: '2025-01-24', office: 'new-york' },
    ],
  },
];

const allMembers = [...dubaiMembers, ...londonMembers, ...nyMembers];
const allTasks = allMembers.flatMap(m => m.tasks);

const officesMock: Office[] = [
  { id: 'dubai', name: 'Dubai Office', city: 'Dubai', members: dubaiMembers },
  { id: 'london', name: 'London Office', city: 'London', members: londonMembers },
  { id: 'new-york', name: 'New York Office', city: 'New York', members: nyMembers },
];

const totalCap = allMembers.reduce((s, m) => s + m.dailyCapacity, 0);
const usedCap = allMembers.reduce((s, m) => s + m.usedUnits, 0);

export const mockData = {
  teamMembers: allMembers,
  tasks: allTasks,
  offices: officesMock,
  dashboardStats: {
    totalTasks: allTasks.length,
    completedTasks: allTasks.filter(t => t.status === 'completed').length,
    totalCapacity: totalCap,
    usedCapacity: usedCap,
    officeStats: officesMock.map(o => ({
      office: o.id,
      city: o.city,
      totalCapacity: o.members.reduce((s, m) => s + m.dailyCapacity, 0),
      usedCapacity: o.members.reduce((s, m) => s + m.usedUnits, 0),
      memberCount: o.members.length,
    })),
  } as DashboardStats,
  capacityByOffice: officesMock.map(o => ({
    office: o.id,
    city: o.city,
    totalCapacity: o.members.reduce((s, m) => s + m.dailyCapacity, 0),
    usedCapacity: o.members.reduce((s, m) => s + m.usedUnits, 0),
    members: o.members,
  })) as CapacityByOffice[],
};
