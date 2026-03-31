import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area,
} from 'recharts';
import { useApi } from '../hooks/useApi';
import { getSystemCapacity, getFloatingTasks } from '../services/api';
import { mockData } from '../services/api';
import type { CapacityMember } from '../types';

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
  const { data: systemCapacity, loading: sl, usingMock: sm } = useApi(
    getSystemCapacity, mockData.systemCapacity
  );
  const { data: floatingTasks, loading: fl, usingMock: fm } = useApi(
    getFloatingTasks, mockData.floatingTasks
  );

  const usingMock = sm || fm;

  if (sl || fl) return <div className="loading">Loading dashboard…</div>;

  const officeBarData = systemCapacity.offices.map(o => ({
    name: o.city,
    Used: o.used_units,
    Available: o.available_units,
  }));

  const categoryCount: Record<string, number> = {};
  floatingTasks.forEach(t => {
    const name = t.category?.name ?? 'Unknown';
    categoryCount[name] = (categoryCount[name] || 0) + 1;
  });
  const pieData = Object.entries(categoryCount).map(([name, value]) => ({ name, value }));

  const allMembers: CapacityMember[] = systemCapacity.offices.flatMap(o => o.team_members);
  const top5 = [...allMembers].sort((a, b) => b.used_units - a.used_units).slice(0, 5);

  const totalTasks = floatingTasks.length;
  const completedTasks = floatingTasks.filter(t => t.status === 'completed').length;
  const capPct = systemCapacity.total_units > 0
    ? Math.round((systemCapacity.used_units / systemCapacity.total_units) * 100)
    : 0;

  return (
    <div className="page">
      {usingMock && <MockBanner />}

      <h2 className="page-title">Dashboard Overview</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div>
            <div className="stat-value">{totalTasks}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div>
            <div className="stat-value">{completedTasks}</div>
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
            <div className="stat-value">{systemCapacity.offices.length}</div>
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
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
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
              <th>Units Used</th>
              <th>Capacity</th>
              <th>Utilisation</th>
            </tr>
          </thead>
          <tbody>
            {top5.map(m => {
              const pct = Math.round(m.utilization_percent);
              const color = pct > 80 ? 'var(--danger)' : pct > 50 ? 'var(--warning)' : 'var(--success)';
              return (
                <tr key={m.user_id}>
                  <td><strong>{m.user_name}</strong></td>
                  <td>{m.office}</td>
                  <td>{m.used_units}</td>
                  <td>{m.total_units}</td>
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
