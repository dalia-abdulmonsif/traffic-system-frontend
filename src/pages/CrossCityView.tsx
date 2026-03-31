import React from 'react';
import {
  RadialBarChart, RadialBar, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { useApi } from '../hooks/useApi';
import { getSystemCapacity } from '../services/api';
import { mockData } from '../services/api';
import CapacityBar from '../components/CapacityBar';
import type { CapacityMember } from '../types';

const OFFICE_ICONS: Record<string, string> = {
  'Dubai': '🇦🇪',
  'London': '🇬🇧',
  'New York': '🇺🇸',
};

const MockBanner: React.FC = () => (
  <div className="mock-banner">⚠️ Using demo data — API unavailable</div>
);

const CrossCityView: React.FC = () => {
  const { data: systemCapacity, usingMock } = useApi(getSystemCapacity, mockData.systemCapacity);
  const offices = systemCapacity.offices;

  const allMembers: (CapacityMember & { cityName: string })[] =
    offices.flatMap(o => o.team_members.map(m => ({ ...m, cityName: o.city })));

  return (
    <div className="page">
      {usingMock && <MockBanner />}

      <h2 className="page-title">Cross-City View</h2>

      <div className="office-cards-grid">
        {offices.map(office => {
          const pct = office.total_units > 0
            ? Math.round((office.used_units / office.total_units) * 100)
            : 0;

          const radialData = [
            { name: 'Used', value: office.used_units, fill: '#4f8ef7' },
            { name: 'Total', value: office.total_units, fill: '#e5e7eb' },
          ];

          return (
            <div key={office.office_id} className="office-big-card">
              <div className="office-big-header">
                <span className="office-flag">{OFFICE_ICONS[office.city] ?? '🏢'}</span>
                <div>
                  <h3 className="office-big-title">{office.city}</h3>
                  <span className="badge badge--green">{office.team_members.length} members online</span>
                </div>
              </div>

              <div className="office-big-stats">
                <div className="stat-item">
                  <span className="stat-item-value">{office.total_units}</span>
                  <span className="stat-item-label">Total Units</span>
                </div>
                <div className="stat-item">
                  <span className="stat-item-value" style={{ color: 'var(--accent)' }}>{office.used_units}</span>
                  <span className="stat-item-label">Used Units</span>
                </div>
                <div className="stat-item">
                  <span className="stat-item-value" style={{ color: 'var(--success)' }}>{office.available_units}</span>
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
                {office.team_members.map(m => (
                  <div key={m.user_id} className="member-mini-row">
                    <span className="member-mini-name">{m.user_name}</span>
                    <div style={{ flex: 1, margin: '0 0.75rem' }}>
                      <CapacityBar used={m.used_units} total={m.total_units} showLabel={false} />
                    </div>
                    <span className="member-mini-units">{m.used_units}/{m.total_units}u</span>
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
            if (office.available_units <= 4) return null;
            return (
              <div key={office.office_id} className="suggestion-card">
                <span className="office-flag">{OFFICE_ICONS[office.city] ?? '🏢'}</span>
                <div>
                  <strong>{office.city}</strong>
                  <div className="text-muted">{office.available_units} free units available</div>
                  <div>
                    {office.team_members
                      .filter(m => m.available_units >= 2)
                      .map(m => (
                        <span key={m.user_id} className="badge badge--blue mr-1 mt-1">
                          {m.user_name} ({m.available_units}u free)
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
              <th>Units Used</th>
              <th>Capacity</th>
              <th>Utilisation</th>
            </tr>
          </thead>
          <tbody>
            {allMembers.map(m => {
              const pct = Math.round(m.utilization_percent);
              const color = pct > 80 ? 'var(--danger)' : pct > 50 ? 'var(--warning)' : 'var(--success)';
              return (
                <tr key={m.user_id}>
                  <td><strong>{m.user_name}</strong></td>
                  <td>{m.cityName}</td>
                  <td>{m.used_units}</td>
                  <td>
                    <CapacityBar used={m.used_units} total={m.total_units} showLabel={false} />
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
