import React, { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { getFixedTaskAssignments } from '../services/api';
import { mockData } from '../services/api';
import type { FixedTaskAssignment } from '../types';

// Get the Monday of the current week
function getCurrentMonday(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  return monday.toISOString().split('T')[0];
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

function getDayLabel(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()] ?? '—';
}

const MockBanner: React.FC = () => (
  <div className="mock-banner">⚠️ Using demo data — API unavailable</div>
);

const statusBadge = (status: FixedTaskAssignment['status']) => {
  const map: Record<string, string> = {
    completed: 'badge--green',
    in_progress: 'badge--blue',
    pending: 'badge--yellow',
  };
  return map[status] || 'badge--blue';
};

const FixedTasks: React.FC = () => {
  const currentMonday = getCurrentMonday();
  const { data, usingMock } = useApi(
    () => getFixedTaskAssignments({ week_start: currentMonday }),
    mockData.fixedTaskAssignments,
    []
  );
  const [viewBy, setViewBy] = useState<'day' | 'member'>('day');

  const assignmentsByDay = (dayLabel: string) =>
    data.filter(a => getDayLabel(a.assigned_date) === dayLabel);

  return (
    <div className="page">
      {usingMock && <MockBanner />}

      <div className="page-header">
        <h2 className="page-title">Fixed Tasks</h2>
        <div className="btn-group">
          <button
            className={`btn ${viewBy === 'day' ? 'btn--primary' : 'btn--secondary'}`}
            onClick={() => setViewBy('day')}
          >
            By Day
          </button>
          <button
            className={`btn ${viewBy === 'member' ? 'btn--primary' : 'btn--secondary'}`}
            onClick={() => setViewBy('member')}
          >
            By Member
          </button>
        </div>
      </div>

      {viewBy === 'day' && (
        <>
          <div className="day-stats-row">
            {DAYS.map(day => {
              const dayAssignments = assignmentsByDay(day);
              const units = dayAssignments.reduce((s, a) => s + (a.fixedTask?.units ?? 0), 0);
              return (
                <div key={day} className="day-stat-card">
                  <div className="day-stat-label">{day}</div>
                  <div className="day-stat-value">{units}</div>
                  <div className="day-stat-sub">units · {dayAssignments.length} tasks</div>
                </div>
              );
            })}
          </div>

          <div className="week-grid">
            {DAYS.map(day => (
              <div key={day} className="week-column">
                <div className="week-column-header">{day}</div>
                {assignmentsByDay(day).length === 0 && (
                  <div className="week-empty">No fixed tasks</div>
                )}
                {assignmentsByDay(day).map(assignment => (
                  <div key={assignment.id} className="task-card">
                    <div className="task-card-title">{assignment.fixedTask?.name ?? '—'}</div>
                    <div className="task-card-meta">
                      <span className="badge badge--purple">
                        {assignment.fixedTask?.category?.name ?? '—'}
                      </span>
                    </div>
                    <div className="task-card-footer">
                      <span className="task-assignee">👤 {assignment.user?.name ?? '—'}</span>
                      <span className="task-units">{assignment.fixedTask?.units ?? 0}u</span>
                    </div>
                    <span className={`badge ${statusBadge(assignment.status)}`}>
                      {assignment.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </>
      )}

      {viewBy === 'member' && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Task Name</th>
                <th>Category</th>
                <th>Day</th>
                <th>Assignee</th>
                <th>Units</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {[...data]
                .sort((a, b) => (a.user?.name ?? '').localeCompare(b.user?.name ?? ''))
                .map(assignment => (
                  <tr key={assignment.id}>
                    <td><strong>{assignment.fixedTask?.name ?? '—'}</strong></td>
                    <td>{assignment.fixedTask?.category?.name ?? '—'}</td>
                    <td>{getDayLabel(assignment.assigned_date)}</td>
                    <td>{assignment.user?.name ?? '—'}</td>
                    <td>{assignment.fixedTask?.units ?? 0}</td>
                    <td>
                      <span className={`badge ${statusBadge(assignment.status)}`}>
                        {assignment.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default FixedTasks;
