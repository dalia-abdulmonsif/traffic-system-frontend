import React from 'react';
import {
  RadialBarChart, RadialBar, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { useApi } from '../hooks/useApi';
import { getCapacityByOffice } from '../services/api';
import { mockData } from '../services/api';
import CapacityBar from '../components/CapacityBar';

const OFFICE_ICONS: Record<string, string> = {
  dubai: '🇦🇪',
  london: '🇬🇧',
  'new-york': '🇺🇸',
};

const MockBanner: React.FC = () => (
  <div className="mock-banner">⚠️ Using demo data — API unavailable</div>
);

const CrossCityView: React.FC = () => {
  const { data, loading, usingMock } = useApi(getCapacityByOffice, mockData.capacityByOffice);
  const offices = data ?? mockData.capacityByOffice;

  if (loading) return <div className="loading">Loading cross-city data…</div>;

  const allMembers = offices.flatMap(o => o.members.map(m => ({ ...m, cityName: o.city })));

  return (
    <div className="page">
      {usingMock && <MockBanner />}

      <h2 className="page-title">Cross-City View</h2>

      <div className="office-cards-grid">
        {offices.map(office => {
          const pct = office.totalCapacity > 0
            ? Math.round((office.usedCapacity / office.totalCapacity) * 100)
            : 0;
          const available = office.totalCapacity - office.usedCapacity;

          const radialData = [
            { name: 'Used', value: office.usedCapacity, fill: '#4f8ef7' },
            { name: 'Total', value: office.totalCapacity, fill: '#e5e7eb' },
          ];

          return (
            <div key={office.office} className="office-big-card">
              <div className="office-big-header">
                <span className="office-flag">{OFFICE_ICONS[office.office] ?? '🏢'}</span>
                <div>
                  <h3 className="office-big-title">{office.city}</h3>
                  <span className="badge badge--green">{office.members.length} members online</span>
                </div>
              </div>

              <div className="office-big-stats">
                <div className="stat-item">
                  <span className="stat-item-value">{office.totalCapacity}</span>
                  <span className="stat-item-label">Total Units</span>
                </div>
                <div className="stat-item">
                  <span className="stat-item-value" style={{ color: 'var(--accent)' }}>{office.usedCapacity}</span>
                  <span className="stat-item-label">Used Units</span>
                </div>
                <div className="stat-item">
                  <span className="stat-item-value" style={{ color: 'var(--success)' }}>{available}</span>
                  <span className="stat-item-label">Available</span>
                </div>
                <div className="stat-item">
                  <span className="stat-item-value">{pct}%</span>
                  <span className="stat-item-label">Utilisation</span>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={160}>
                <RadialBarChart
                  cx="50%" cy="80%"
                  innerRadius="60%" outerRadius="100%"
                  barSize={14}
                  data={radialData}
                  startAngle={180} endAngle={0}
                >
                  <RadialBar dataKey="value" />
                  <Tooltip />
                  <Legend />
                </RadialBarChart>
              </ResponsiveContainer>

              <div className="member-mini-list">
                {office.members.map(m => (
                  <div key={m.id} className="member-mini-row">
                    <span className="member-mini-name">{m.name}</span>
                    <div style={{ flex: 1, margin: '0 0.75rem' }}>
                      <CapacityBar used={m.usedUnits} total={m.dailyCapacity} showLabel={false} />
                    </div>
                    <span className="member-mini-units">{m.usedUnits}/{m.dailyCapacity}u</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="card mt-6">
        <h3 className="card-title">Cross-Office Assignment Suggestions</h3>
        <p className="text-muted mb-4">Offices with more than 4 free units that could absorb overflow tasks from other offices:</p>
        <div className="suggestion-grid">
          {offices.map(office => {
            const free = office.totalCapacity - office.usedCapacity;
            if (free < 4) return null;
            return (
              <div key={office.office} className="suggestion-card">
                <span className="office-flag">{OFFICE_ICONS[office.office] ?? '🏢'}</span>
                <div>
                  <strong>{office.city}</strong>
                  <div className="text-muted">{free} free units available</div>
                  <div>
                    {office.members
                      .filter(m => m.dailyCapacity - m.usedUnits >= 4)
                      .map(m => (
                        <span key={m.id} className="badge badge--blue mr-1 mt-1">
                          {m.name} ({m.dailyCapacity - m.usedUnits}u free)
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card mt-6">
        <h3 className="card-title">All Team Members</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>City</th>
              <th>Role</th>
              <th>Tasks</th>
              <th>Capacity</th>
              <th>Utilisation</th>
            </tr>
          </thead>
          <tbody>
            {allMembers.map(m => {
              const pct = Math.round((m.usedUnits / m.dailyCapacity) * 100);
              const color = pct > 80 ? 'var(--danger)' : pct > 50 ? 'var(--warning)' : 'var(--success)';
              return (
                <tr key={m.id}>
                  <td><strong>{m.name}</strong></td>
                  <td>{m.cityName}</td>
                  <td>{m.role}</td>
                  <td>{m.tasks.length}</td>
                  <td>
                    <CapacityBar used={m.usedUnits} total={m.dailyCapacity} showLabel={false} />
                  </td>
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

export default CrossCityView;
