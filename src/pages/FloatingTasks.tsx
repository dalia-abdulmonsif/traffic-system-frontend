import React, { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { getTasks, createTask } from '../services/api';
import { mockData } from '../services/api';
import type { Task } from '../types';

const CATEGORIES: { name: string; units: number; description: string }[] = [
  { name: 'Storyboard Creation', units: 1, description: 'Visual storyboard for campaigns' },
  { name: 'Client Amendment', units: 1, description: 'Per round of client revisions' },
  { name: 'Reel Edit (60s)', units: 2, description: '2–4 units depending on complexity' },
  { name: 'Takeover Coverage', units: 8, description: 'Full social media takeover' },
];

const MockBanner: React.FC = () => (
  <div className="mock-banner">⚠️ Using demo data — API unavailable</div>
);

const FloatingTasks: React.FC = () => {
  const { data, loading, usingMock, refetch } = useApi(
    () => getTasks({ type: 'floating' }),
    mockData.tasks.filter(t => t.type === 'floating'),
    []
  );

  const [officeFilter, setOfficeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({ title: '', category: CATEGORIES[0].name, office: 'dubai' });

  const tasks = (data ?? mockData.tasks).filter(t => t.type === 'floating');

  const filtered = tasks.filter(t => {
    if (officeFilter !== 'all' && t.office !== officeFilter) return false;
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
    return true;
  });

  const memberNames: Record<string, string> = {};
  mockData.teamMembers.forEach(m => { memberNames[m.id] = m.name; });

  const handleCreate = async () => {
    const cat = CATEGORIES.find(c => c.name === form.category);
    try {
      await createTask({
        ...form,
        type: 'floating',
        units: cat?.units ?? 1,
        status: 'unassigned',
        dueDate: new Date().toISOString().split('T')[0],
      });
      refetch();
    } catch {
      alert('Demo mode: task creation simulated');
    }
    setShowModal(false);
    setForm({ title: '', category: CATEGORIES[0].name, office: 'dubai' });
  };

  const statusBadge = (status: Task['status']) => {
    const map: Record<string, string> = {
      completed: 'badge--green', 'in-progress': 'badge--blue',
      pending: 'badge--yellow', unassigned: 'badge--red',
    };
    return map[status] || 'badge--blue';
  };

  if (loading) return <div className="loading">Loading floating tasks…</div>;

  return (
    <div className="page">
      {usingMock && <MockBanner />}

      <div className="page-header">
        <h2 className="page-title">Floating Tasks</h2>
        <button className="btn btn--primary" onClick={() => setShowModal(true)}>+ Add Task</button>
      </div>

      <div className="filters-row">
        <select className="select" value={officeFilter} onChange={e => setOfficeFilter(e.target.value)}>
          <option value="all">All Offices</option>
          <option value="dubai">Dubai</option>
          <option value="london">London</option>
          <option value="new-york">New York</option>
        </select>
        <select className="select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="unassigned">Unassigned</option>
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select className="select" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
          <option value="all">All Categories</option>
          {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
        </select>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Units</th>
              <th>Assigned To</th>
              <th>Office</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>No tasks found</td></tr>
            )}
            {filtered.map(task => (
              <tr key={task.id}>
                <td><strong>{task.title}</strong></td>
                <td>{task.category}</td>
                <td><span className="badge badge--purple">{task.units}u</span></td>
                <td>{task.assignedTo ? (memberNames[task.assignedTo] ?? task.assignedTo) : <span className="text-muted">Unassigned</span>}</td>
                <td className="capitalize">{task.office.replace('-', ' ')}</td>
                <td><span className={`badge ${statusBadge(task.status)}`}>{task.status}</span></td>
                <td>{task.dueDate}</td>
                <td>
                  {(!task.assignedTo || task.status === 'unassigned') && (
                    <button
                      className="btn btn--secondary btn--sm"
                      onClick={() => alert(`Auto-route: ${task.title} (demo mode)`)}
                    >
                      Auto-Route
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card mt-6">
        <h3 className="card-title">Category Reference (Unit Values)</h3>
        <table className="table">
          <thead>
            <tr><th>Category</th><th>Units</th><th>Description</th></tr>
          </thead>
          <tbody>
            {CATEGORIES.map(c => (
              <tr key={c.name}>
                <td><strong>{c.name}</strong></td>
                <td><span className="badge badge--purple">{c.units}u</span></td>
                <td>{c.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-muted mt-2" style={{ fontSize: '0.8rem' }}>1 unit = 30 minutes of work</p>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Floating Task</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <label className="form-label">Title</label>
              <input
                className="input"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Task title"
              />
              <label className="form-label mt-3">Category</label>
              <select
                className="select"
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              >
                {CATEGORIES.map(c => (
                  <option key={c.name} value={c.name}>{c.name} ({c.units}u)</option>
                ))}
              </select>
              <label className="form-label mt-3">Office</label>
              <select
                className="select"
                value={form.office}
                onChange={e => setForm(f => ({ ...f, office: e.target.value }))}
              >
                <option value="dubai">Dubai</option>
                <option value="london">London</option>
                <option value="new-york">New York</option>
              </select>
              <div className="modal-info mt-3">
                <span>Units: </span>
                <strong>{CATEGORIES.find(c => c.name === form.category)?.units ?? 1}</strong>
                <span className="text-muted ml-2">({(CATEGORIES.find(c => c.name === form.category)?.units ?? 1) * 30} min)</span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn--secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn--primary" onClick={handleCreate} disabled={!form.title}>
                Create Task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FloatingTasks;
