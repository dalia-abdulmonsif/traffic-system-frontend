import React, { useState } from 'react';
import { useApi } from '../hooks/useApi';
import { getFloatingTasks, createFloatingTask, autoRouteFloatingTask, getTaskCategories } from '../services/api';
import { mockData } from '../services/api';
import type { FloatingTask, TaskCategory } from '../types';

const MockBanner: React.FC = () => (
  <div className="mock-banner">⚠️ Using demo data — API unavailable</div>
);

const statusBadge = (status: FloatingTask['status']) => {
  const map: Record<string, string> = {
    completed: 'badge--green',
    in_progress: 'badge--blue',
    assigned: 'badge--blue',
    pending: 'badge--yellow',
    cancelled: 'badge--red',
  };
  return map[status] || 'badge--blue';
};

const FloatingTasks: React.FC = () => {
  const { data, usingMock, refetch } = useApi(getFloatingTasks, mockData.floatingTasks);
  const { data: categories } = useApi(getTaskCategories, mockData.taskCategories);

  const [officeFilter, setOfficeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    title: '',
    task_category_id: 0,
    office_id: 1,
    units: 1,
  });

  const filtered = data.filter(t => {
    if (officeFilter !== 'all' && String(t.office_id) !== officeFilter) return false;
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && String(t.task_category_id) !== categoryFilter) return false;
    return true;
  });

  const handleCreate = async () => {
    const cat = categories.find((c: TaskCategory) => c.id === form.task_category_id);
    try {
      await createFloatingTask({
        ...form,
        units: cat?.units ?? form.units,
        status: 'pending',
        complexity: 'medium',
      });
      refetch();
    } catch {
      alert('Demo mode: task creation simulated');
    }
    setShowModal(false);
    setForm({ title: '', task_category_id: categories[0]?.id ?? 0, office_id: 1, units: 1 });
  };

  const handleAutoRoute = async (task: FloatingTask) => {
    try {
      const res = await autoRouteFloatingTask(task.id);
      alert(`Task routed to ${res.assigned_to.name}${res.cross_office ? ' (cross-office)' : ''}`);
      refetch();
    } catch {
      alert(`Demo mode: auto-route for "${task.title}" simulated`);
    }
  };

  const floatingCategories = categories.filter((c: TaskCategory) => c.type === 'floating');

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
          <option value="1">Dubai</option>
          <option value="2">London</option>
          <option value="3">New York</option>
        </select>
        <select className="select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="assigned">Assigned</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select className="select" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
          <option value="all">All Categories</option>
          {floatingCategories.map((c: TaskCategory) => (
            <option key={c.id} value={String(c.id)}>{c.name}</option>
          ))}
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
                <td>{task.category?.name ?? '—'}</td>
                <td><span className="badge badge--purple">{task.units}u</span></td>
                <td>{task.assignedTo?.name ?? <span className="text-muted">Unassigned</span>}</td>
                <td>{task.office?.name ?? '—'}</td>
                <td><span className={`badge ${statusBadge(task.status)}`}>{task.status.replace('_', ' ')}</span></td>
                <td>{task.due_date ?? '—'}</td>
                <td>
                  {(task.status === 'pending' || task.assigned_to === null) && (
                    <button
                      className="btn btn--secondary btn--sm"
                      onClick={() => handleAutoRoute(task)}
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
            <tr><th>Category</th><th>Type</th><th>Units</th></tr>
          </thead>
          <tbody>
            {categories.map((c: TaskCategory) => (
              <tr key={c.id}>
                <td><strong>{c.name}</strong></td>
                <td><span className={`badge ${c.type === 'fixed' ? 'badge--purple' : 'badge--blue'}`}>{c.type}</span></td>
                <td><span className="badge badge--purple">{c.units}u</span></td>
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
                value={form.task_category_id}
                onChange={e => {
                  const id = Number(e.target.value);
                  const cat = categories.find((c: TaskCategory) => c.id === id);
                  setForm(f => ({ ...f, task_category_id: id, units: cat?.units ?? 1 }));
                }}
              >
                {floatingCategories.map((c: TaskCategory) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.units}u)</option>
                ))}
              </select>
              <label className="form-label mt-3">Office</label>
              <select
                className="select"
                value={form.office_id}
                onChange={e => setForm(f => ({ ...f, office_id: Number(e.target.value) }))}
              >
                <option value={1}>Dubai</option>
                <option value={2}>London</option>
                <option value={3}>New York</option>
              </select>
              <div className="modal-info mt-3">
                <span>Units: </span>
                <strong>{form.units}</strong>
                <span className="text-muted ml-2">({form.units * 30} min)</span>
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
