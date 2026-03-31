import React, { useState } from 'react';
import CapacityBar from '../components/CapacityBar';
import { useApi } from '../hooks/useApi';
import { getCapacityByOffice } from '../services/api';
import { mockData } from '../services/api';

const MockBanner: React.FC = () => (
  <div className="mock-banner">⚠️ Using demo data — API unavailable</div>
);

const TeamCapacity: React.FC = () => {
  const { data, loading, usingMock } = useApi(getCapacityByOffice, mockData.capacityByOffice);
  const [selectedOffice, setSelectedOffice] = useState<string>('all');

  const officeData = data ?? mockData.capacityByOffice;
  const filtered = selectedOffice === 'all'
    ? officeData
    : officeData.filter(o => o.office === selectedOffice);

  if (loading) return <div className="loading">Loading team capacity…</div>;

  return (
    <div className="page">
      {usingMock && <MockBanner />}

      <div className="page-header">
        <h2 className="page-title">Team Capacity</h2>
        <select
          className="select"
          value={selectedOffice}
          onChange={e => setSelectedOffice(e.target.value)}
        >
          <option value="all">All Offices</option>
          {officeData.map(o => (
            <option key={o.office} value={o.office}>{o.city}</option>
          ))}
        </select>
      </div>

      {filtered.map(office => (
        <div key={office.office} className="card mb-6">
          <div className="office-header">
            <div>
              <h3 className="card-title">{office.city} Office</h3>
              <p className="office-summary">
                {office.members.length} members · {office.usedCapacity}/{office.totalCapacity} units used
              </p>
            </div>
            <div className="office-stats">
              <span className="badge badge--blue">{office.totalCapacity - office.usedCapacity} units free</span>
            </div>
          </div>

          <div className="member-grid">
            {office.members.map(member => (
              <div key={member.id} className="member-card">
                <div className="member-card-header">
                  <div className="member-avatar">{member.name.charAt(0)}</div>
                  <div>
                    <div className="member-name">{member.name}</div>
                    <div className="member-role">{member.role}</div>
                  </div>
                </div>

                <CapacityBar used={member.usedUnits} total={member.dailyCapacity} />

                <div className="task-badges">
                  {member.tasks.map(task => (
                    <span
                      key={task.id}
                      className={`badge badge--${task.type === 'fixed' ? 'purple' : 'blue'}`}
                      title={`${task.units} units · ${task.status}`}
                    >
                      {task.title.length > 22 ? task.title.slice(0, 22) + '…' : task.title}
                    </span>
                  ))}
                  {member.tasks.length === 0 && (
                    <span className="badge badge--green">No tasks assigned</span>
                  )}
                </div>

                <button
                  className="btn btn--secondary btn--sm mt-3"
                  onClick={() => alert(`Auto-assign called for ${member.name} (demo mode)`)}
                >
                  + Auto-assign Task
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TeamCapacity;
