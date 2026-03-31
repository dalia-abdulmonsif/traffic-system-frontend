import React, { useState } from 'react';
import CapacityBar from '../components/CapacityBar';
import { useApi } from '../hooks/useApi';
import { getSystemCapacity } from '../services/api';
import { mockData } from '../services/api';

const MockBanner: React.FC = () => (
  <div className="mock-banner">⚠️ Using demo data — API unavailable</div>
);

const TeamCapacity: React.FC = () => {
  const { data: systemCapacity, usingMock } = useApi(getSystemCapacity, mockData.systemCapacity);
  const [selectedCity, setSelectedCity] = useState<string>('all');

  const filtered = selectedCity === 'all'
    ? systemCapacity.offices
    : systemCapacity.offices.filter(o => o.city === selectedCity);

  return (
    <div className="page">
      {usingMock && <MockBanner />}

      <div className="page-header">
        <h2 className="page-title">Team Capacity</h2>
        <select
          className="select"
          value={selectedCity}
          onChange={e => setSelectedCity(e.target.value)}
        >
          <option value="all">All Offices</option>
          {systemCapacity.offices.map(o => (
            <option key={o.office_id} value={o.city}>{o.city}</option>
          ))}
        </select>
      </div>

      {filtered.map(office => (
        <div key={office.office_id} className="card mb-6">
          <div className="office-header">
            <div>
              <h3 className="card-title">{office.city} Office</h3>
              <p className="office-summary">
                {office.team_members.length} members · {office.used_units}/{office.total_units} units used
              </p>
            </div>
            <div className="office-stats">
              <span className="badge badge--blue">{office.available_units} units free</span>
            </div>
          </div>

          <div className="member-grid">
            {office.team_members.map(member => (
              <div key={member.user_id} className="member-card">
                <div className="member-card-header">
                  <div className="member-avatar">{member.user_name.charAt(0)}</div>
                  <div>
                    <div className="member-name">{member.user_name}</div>
                    <div className="member-role">{member.office}</div>
                  </div>
                </div>

                <CapacityBar used={member.used_units} total={member.total_units} />

                <button
                  className="btn btn--secondary btn--sm mt-3"
                  onClick={() => alert(`Auto-assign: select a pending task to route to ${member.user_name}`)}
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
