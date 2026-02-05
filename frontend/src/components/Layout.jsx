import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import api from '../api';
import styles from './Layout.module.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState(0);

  useEffect(() => {
    api.get('/dashboard/alerts').then(res => setAlerts(res.data.count)).catch(() => {});
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = {
    'Admin': [
      { to: '/admin', label: 'Dashboard' },
      { to: '/admin/users', label: 'Users' },
      { to: '/admin/rules', label: 'Rules' },
      { to: '/admin/violations', label: 'Violations' },
      { to: '/admin/data', label: 'All Data' }
    ],
    'Lab Staff': [{ to: '/lab', label: 'Lab Waste' }],
    'Electricity Staff': [{ to: '/electricity', label: 'Electricity' }],
    'Water Staff': [{ to: '/water', label: 'Water' }]
  };

  const items = navItems[user?.role] || [];

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.logo}>Environmental Compliance</div>
        <nav className={styles.nav}>
          {items.map(({ to, label }) => (
            <NavLink key={to} to={to} className={({ isActive }) => isActive ? styles.active : ''}>
              {label}
            </NavLink>
          ))}
          {alerts > 0 && (
            <span className={styles.alertBadge}>{alerts} alert{alerts > 1 ? 's' : ''}</span>
          )}
        </nav>
        <div className={styles.user}>
          <span>{user?.name} ({user?.role})</span>
          <button onClick={handleLogout} className={styles.logoutBtn}>Logout</button>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
