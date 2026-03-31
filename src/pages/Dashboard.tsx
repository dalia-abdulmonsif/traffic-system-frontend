import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';
import { useApi } from '../hooks/useApi';
import { getDashboardStats, getCapacityByOffice } from '../services/api';
import { mockData } from '../services/api';
import type { TeamMember } from '../types';

const COLORS = ['#4f8ef7', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#ec4899'];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const dailyLoad = DAYS.map((day, i) => ({
  day,
  units: [14, 18, 22, 16, 10][i],
}));

const renderPieLabel = ({ name, percent }: { name?: string; percent?: number }) =>
  `${name ?? ''} ${((percent ?? 0) * 100).toFixed(0)}%`;

const MockBanner: React.FC = () => (
  <div className="mock-banner">
    ⚠️ Using demo data — API unavailable
  </div>
);

const Dashboard: React.FC = () => {
  const { data: stats, loading: sl, usingMock: sm } = useApi(
    getDashboardStats, mockData.dashboardStats
  );
  const { data: capacity, loading: cl, usingMock: cm } = useApi(
    getCapacityByOffice, mockData.capacityByOffice
  );

  const usingMock = sm || cm;

  if (sl || cl) return <div className="loading">Loading dashboard…</div>;

  const officeBarData = (capacity ?? mockData.capacityByOffice).map(o => ({
    city: o.city,
    Used: o.usedCapacity,
    Available: o.totalCapacity - o.usedCapacity,
  }));

  const allTasks = mockData.tasks;
  const categoryCount: Record<string, number> = {};
  allTasks.forEach(t => { categoryCount[t.category] = (categoryCount[t.category] || 0) + 1; });
  const pieData = Object.entries(categoryCount).map(([name, value]) => ({ name, value }));

  const allMembers: TeamMember[] = (capacity ?? mockData.capacityByOffice).flatMap(o => o.members);
  const top5 = [...allMembers].sort((a, b) => b.usedUnits - a.usedUnits).slice(0, 5);

  const s = stats ?? mockData.dashboardStats;
  const capPct = s.totalCapacity > 0 ? Math.round((s.usedCapacity / s.totalCapacity) * 100) : 0;

  return (
    <div className="page">
      {usingMock && <MockBanner />}

      <h2 className="page-title">Dashboard Overview</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div>
            <div className="stat-value">{s.totalTasks}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div>
            <div className="stat-value">{s.completedTasks}</div>
            <div className="stat-label">Completed Today</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚡</div>
          <div>
            <div className="stat-value">{capPct}%</div>
            <div className="stat-label">Capacity Used</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏢</div>
          <div>
            <div className="stat-value">{s.officeStats.length}</div>
            <div className="stat-label">Offices Online</div>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card chart-card">
          <h3 className="card-title">Capacity by Office</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={officeBarData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="city" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Used" fill="#4f8ef7" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Available" fill="#e5e7eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card chart-card">
          <h3 className="card-title">Task Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={renderPieLabel} labelLine={false}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card chart-card chart-card--wide">
          <h3 className="card-title">Daily Task Load (Units Assigned)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={dailyLoad} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="loadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f8ef7" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4f8ef7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area type="monotone" dataKey="units" stroke="#4f8ef7" strokeWidth={2} fill="url(#loadGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card mt-6">
        <h3 className="card-title">Top 5 Team Members by Units Assigned</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Office</th>
              <th>Role</th>
              <th>Units Used</th>
              <th>Capacity</th>
              <th>Utilisation</th>
            </tr>
          </thead>
          <tbody>
            {top5.map(m => {
              const pct = Math.round((m.usedUnits / m.dailyCapacity) * 100);
              const color = pct > 80 ? 'var(--danger)' : pct > 50 ? 'var(--warning)' : 'var(--success)';
              return (
                <tr key={m.id}>
                  <td><strong>{m.name}</strong></td>
                  <td className="capitalize">{m.office.replace('-', ' ')}</td>
                  <td>{m.role}</td>
                  <td>{m.usedUnits}</td>
                  <td>{m.dailyCapacity}</td>
                  <td><span style={{ color, fontWeight: 600 }}>{pct}%</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
