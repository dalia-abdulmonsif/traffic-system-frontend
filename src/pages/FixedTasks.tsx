import React, { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { getTasks } from '../services/api';
import { mockData } from '../services/api';
import type { Task } from '../types';

const DAYS: Array<Task['dayOfWeek']> = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

const MockBanner: React.FC = () => (
  <div className="mock-banner">⚠️ Using demo data — API unavailable</div>
);

const FixedTasks: React.FC = () => {
  const { data, loading, usingMock } = useApi(
    () => getTasks({ type: 'fixed' }),
    mockData.tasks.filter(t => t.type === 'fixed'),
    []
  );
  const [viewBy, setViewBy] = useState<'day' | 'member'>('day');

  const tasks = (data ?? mockData.tasks).filter(t => t.type === 'fixed');

  const tasksByDay = (day: Task['dayOfWeek']) =>
    tasks.filter(t => t.dayOfWeek === day);

  const memberNames: Record<string, string> = {};
  mockData.teamMembers.forEach(m => { memberNames[m.id] = m.name; });

  const statusBadge = (status: Task['status']) => {
    const map: Record<string, string> = {
      completed: 'badge--green',
      'in-progress': 'badge--blue',
      pending: 'badge--yellow',
      unassigned: 'badge--red',
    };
    return map[status] || 'badge--blue';
  };

  if (loading) return <div className="loading">Loading fixed tasks…</div>;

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
              const dayTasks = tasksByDay(day);
              const units = dayTasks.reduce((s, t) => s + t.units, 0);
              return (
                <div key={day} className="day-stat-card">
                  <div className="day-stat-label">{day}</div>
                  <div className="day-stat-value">{units}</div>
                  <div className="day-stat-sub">units · {dayTasks.length} tasks</div>
                </div>
              );
            })}
          </div>

          <div className="week-grid">
            {DAYS.map(day => (
              <div key={day} className="week-column">
                <div className="week-column-header">{day}</div>
                {tasksByDay(day).length === 0 && (
                  <div className="week-empty">No fixed tasks</div>
                )}
                {tasksByDay(day).map(task => (
                  <div key={task.id} className="task-card">
                    <div className="task-card-title">{task.title}</div>
                    <div className="task-card-meta">
                      <span className="badge badge--purple">{task.category}</span>
                    </div>
                    <div className="task-card-footer">
                      <span className="task-assignee">👤 {memberNames[task.assignedTo] ?? task.assignedTo}</span>
                      <span className="task-units">{task.units}u</span>
                    </div>
                    <span className={`badge ${statusBadge(task.status)}`}>{task.status}</span>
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
                <th>Title</th>
                <th>Category</th>
                <th>Day</th>
                <th>Assignee</th>
                <th>Office</th>
                <th>Units</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tasks
                .sort((a, b) => (a.assignedTo ?? '').localeCompare(b.assignedTo ?? ''))
                .map(task => (
                  <tr key={task.id}>
                    <td><strong>{task.title}</strong></td>
                    <td>{task.category}</td>
                    <td>{task.dayOfWeek ?? '—'}</td>
                    <td>{memberNames[task.assignedTo] ?? task.assignedTo}</td>
                    <td className="capitalize">{task.office.replace('-', ' ')}</td>
                    <td>{task.units}</td>
                    <td><span className={`badge ${statusBadge(task.status)}`}>{task.status}</span></td>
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
