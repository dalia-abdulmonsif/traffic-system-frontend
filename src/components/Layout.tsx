import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Dashboard', icon: '📊' },
  { path: '/capacity', label: 'Team Capacity', icon: '👥' },
  { path: '/fixed-tasks', label: 'Fixed Tasks', icon: '📌' },
  { path: '/floating-tasks', label: 'Floating Tasks', icon: '🔄' },
  { path: '/cross-city', label: 'Cross-City View', icon: '🌍' },
];

const Layout: React.FC = () => {
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="sidebar-logo-icon">🚦</span>
          <span className="sidebar-logo-text">Traffic<br /><strong>System</strong></span>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            >
              <span className="sidebar-link-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span className="sidebar-version">v1.0.0</span>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <h1 className="topbar-title">Traffic Management System</h1>
          <span className="topbar-date">{today}</span>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
