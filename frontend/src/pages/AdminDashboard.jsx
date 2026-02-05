import { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import api from '../api';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import styles from './AdminDashboard.module.css';

const CHART_COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
  const location = useLocation();
  const subPath = location.pathname.replace('/admin', '') || '/';

  return (
    <div className={styles.admin}>
      <nav className={styles.tabs}>
        <NavLink to="/admin" end className={({ isActive }) => isActive ? styles.tabActive : ''}>Overview</NavLink>
        <NavLink to="/admin/users" className={({ isActive }) => isActive ? styles.tabActive : ''}>Users</NavLink>
        <NavLink to="/admin/rules" className={({ isActive }) => isActive ? styles.tabActive : ''}>Rules</NavLink>
        <NavLink to="/admin/violations" className={({ isActive }) => isActive ? styles.tabActive : ''}>Violations</NavLink>
        <NavLink to="/admin/data" className={({ isActive }) => isActive ? styles.tabActive : ''}>All Data</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/users" element={<UsersTab />} />
        <Route path="/rules" element={<RulesTab />} />
        <Route path="/violations" element={<ViolationsTab />} />
        <Route path="/data" element={<AllDataTab />} />
      </Routes>
    </div>
  );
}

function Overview() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    api.get('/dashboard/admin/stats').then(res => setStats(res.data)).catch(() => setStats({}));
  }, []);

  if (!stats) return <div className={styles.loading}>Loading...</div>;

  const labData = (stats.labByMonth || []).map(d => ({ name: d._id, value: d.total }));
  const elecData = (stats.elecByMonth || []).map(d => ({ name: d._id, value: d.total }));
  const waterData = (stats.waterByMonth || []).map(d => ({ name: d._id, value: d.total }));

  return (
    <div className={styles.overview}>
      <h1>Admin Dashboard</h1>
      <div className={styles.stats}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Open Violations</span>
          <span className={styles.statValue}>{stats.violationsOpen ?? 0}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Violations This Month</span>
          <span className={styles.statValue}>{stats.violationsTotal ?? 0}</span>
        </div>
      </div>
      <div className={styles.charts}>
        <div className={styles.chartCard}>
          <h3>Lab Waste (kg) by Month</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={labData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3a4f" />
              <XAxis dataKey="name" stroke="#8b9bb4" fontSize={12} />
              <YAxis stroke="#8b9bb4" fontSize={12} />
              <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid #2d3a4f' }} />
              <Bar dataKey="value" fill="#22c55e" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className={styles.chartCard}>
          <h3>Electricity (kWh) by Month</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={elecData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3a4f" />
              <XAxis dataKey="name" stroke="#8b9bb4" fontSize={12} />
              <YAxis stroke="#8b9bb4" fontSize={12} />
              <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid #2d3a4f' }} />
              <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className={styles.chartCard}>
          <h3>Water (liters) by Month</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={waterData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3a4f" />
              <XAxis dataKey="name" stroke="#8b9bb4" fontSize={12} />
              <YAxis stroke="#8b9bb4" fontSize={12} />
              <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid #2d3a4f' }} />
              <Bar dataKey="value" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function UsersTab() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Lab Staff', department: '' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api.get('/users').then(res => setUsers(res.data)).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users', form);
      api.get('/users').then(res => setUsers(res.data));
      setForm({ name: '', email: '', password: '', role: 'Lab Staff', department: '' });
      setShowForm(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className={styles.section}>
      <h1>Manage Users</h1>
      <p className={styles.hint}>Only users you create here can log in. External emails are denied.</p>
      <button onClick={() => setShowForm(!showForm)} className={styles.btn}>Add User</button>
      {showForm && (
        <form onSubmit={handleCreate} className={styles.form}>
          <input placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
          <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          <input type="password" placeholder="Password (min 6)" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
          <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
            <option value="Admin">Admin</option>
            <option value="Lab Staff">Lab Staff</option>
            <option value="Electricity Staff">Electricity Staff</option>
            <option value="Water Staff">Water Staff</option>
          </select>
          <input placeholder="Department" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} required />
          <button type="submit">Create</button>
        </form>
      )}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Department</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.department}</td>
                <td><button onClick={() => handleDelete(u._id)} className={styles.btnDanger}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RulesTab() {
  const [rules, setRules] = useState([]);
  const [form, setForm] = useState({ name: '', category: 'lab_waste', periodType: 'daily', threshold: '', unit: 'kg', description: '' });

  useEffect(() => {
    api.get('/rules').then(res => setRules(res.data)).catch(() => {});
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/rules', { ...form, threshold: parseFloat(form.threshold) });
      api.get('/rules').then(res => setRules(res.data));
      setForm({ name: '', category: 'lab_waste', periodType: 'daily', threshold: '', unit: 'kg', description: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed');
    }
  };

  const toggleActive = async (r) => {
    try {
      await api.put(`/rules/${r._id}`, { isActive: !r.isActive });
      api.get('/rules').then(res => setRules(res.data));
    } catch (err) {
      alert('Failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this rule?')) return;
    try {
      await api.delete(`/rules/${id}`);
      setRules(prev => prev.filter(r => r._id !== id));
    } catch (err) {
      alert('Failed');
    }
  };

  return (
    <div className={styles.section}>
      <h1>Environmental Rules</h1>
      <form onSubmit={handleCreate} className={styles.form}>
        <input placeholder="Rule name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
          <option value="lab_waste">Lab Waste</option>
          <option value="electricity">Electricity</option>
          <option value="water">Water</option>
          <option value="combined">Combined</option>
        </select>
        <select value={form.periodType} onChange={e => setForm({ ...form, periodType: e.target.value })}>
          <option value="daily">Daily</option>
          <option value="monthly">Monthly</option>
          <option value="bi-monthly">Bi-monthly</option>
          <option value="billing-cycle">Billing cycle</option>
        </select>
        <input type="number" step="0.01" placeholder="Threshold" value={form.threshold} onChange={e => setForm({ ...form, threshold: e.target.value })} required />
        <input placeholder="Unit (kg, kWh, liters)" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} required />
        <input placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        <button type="submit">Add Rule</button>
      </form>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Period</th>
              <th>Threshold</th>
              <th>Unit</th>
              <th>Active</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rules.map(r => (
              <tr key={r._id}>
                <td>{r.name}</td>
                <td>{r.category}</td>
                <td>{r.periodType}</td>
                <td>{r.threshold}</td>
                <td>{r.unit}</td>
                <td><button onClick={() => toggleActive(r)} className={r.isActive ? styles.badgeActive : styles.badgeInactive}>{r.isActive ? 'Yes' : 'No'}</button></td>
                <td><button onClick={() => handleDelete(r._id)} className={styles.btnDanger}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ViolationsTab() {
  const [violations, setViolations] = useState([]);

  useEffect(() => {
    api.get('/violations').then(res => setViolations(res.data)).catch(() => {});
  }, []);

  const acknowledge = async (id) => {
    try {
      await api.put(`/violations/${id}/acknowledge`);
      setViolations(prev => prev.map(v => v._id === id ? { ...v, status: 'Acknowledged' } : v));
    } catch (err) {
      alert('Failed');
    }
  };

  const statusColor = (s) => ({ Open: 'var(--accent-red)', Acknowledged: 'var(--accent-amber)', Corrected: 'var(--accent-blue)', Compliant: 'var(--accent-green)' }[s] || 'gray');

  return (
    <div className={styles.section}>
      <h1>Violations</h1>
      <p className={styles.hint}>Contact the concerned staff to correct data. After correction, status updates to Compliant.</p>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Rule</th>
              <th>Staff</th>
              <th>Department</th>
              <th>Threshold</th>
              <th>Actual</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {violations.map(v => (
              <tr key={v._id}>
                <td>{new Date(v.createdAt).toLocaleDateString()}</td>
                <td>{v.ruleName}</td>
                <td>{v.staffName} ({v.staffEmail})</td>
                <td>{v.department}</td>
                <td>{v.thresholdValue} {v.unit}</td>
                <td>{v.actualValue} {v.unit}</td>
                <td><span style={{ color: statusColor(v.status) }}>{v.status}</span></td>
                <td>{v.status === 'Open' && <button onClick={() => acknowledge(v._id)} className={styles.btn}>Acknowledge</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AllDataTab() {
  const [tab, setTab] = useState('lab');
  const [lab, setLab] = useState([]);
  const [elec, setElec] = useState([]);
  const [water, setWater] = useState([]);

  useEffect(() => {
    api.get('/lab-waste').then(res => setLab(res.data)).catch(() => {});
    api.get('/electricity').then(res => setElec(res.data)).catch(() => {});
    api.get('/water').then(res => setWater(res.data)).catch(() => {});
  }, []);

  const statusBadge = (s) => <span className={s === 'Violation' ? styles.badgeViolation : s === 'Compliant' ? styles.badgeCompliant : styles.badgePending}>{s}</span>;

  return (
    <div className={styles.section}>
      <h1>All Staff Data</h1>
      <p className={styles.hint}>Staff name, email, role, department, and date for each entry.</p>
      <div className={styles.dataTabs}>
        <button className={tab === 'lab' ? styles.tabActive : ''} onClick={() => setTab('lab')}>Lab Waste</button>
        <button className={tab === 'elec' ? styles.tabActive : ''} onClick={() => setTab('elec')}>Electricity</button>
        <button className={tab === 'water' ? styles.tabActive : ''} onClick={() => setTab('water')}>Water</button>
      </div>
      {tab === 'lab' && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Staff</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Waste Type</th>
                <th>Quantity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {lab.map(l => (
                <tr key={l._id}>
                  <td>{new Date(l.date).toLocaleDateString()}</td>
                  <td>{l.staffName}</td>
                  <td>{l.staffEmail}</td>
                  <td>{l.role}</td>
                  <td>{l.department}</td>
                  <td>{l.wasteType}</td>
                  <td>{l.quantity} {l.unit}</td>
                  <td>{statusBadge(l.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === 'elec' && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Period</th>
                <th>Staff</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Units (kWh)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {elec.map(e => (
                <tr key={e._id}>
                  <td>{new Date(e.periodStart).toLocaleDateString()} - {new Date(e.periodEnd).toLocaleDateString()}</td>
                  <td>{e.staffName}</td>
                  <td>{e.staffEmail}</td>
                  <td>{e.role}</td>
                  <td>{e.department}</td>
                  <td>{e.unitsConsumed}</td>
                  <td>{statusBadge(e.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === 'water' && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Staff</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Usage (L)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {water.map(w => (
                <tr key={w._id}>
                  <td>{new Date(w.date).toLocaleDateString()}</td>
                  <td>{w.staffName}</td>
                  <td>{w.staffEmail}</td>
                  <td>{w.role}</td>
                  <td>{w.department}</td>
                  <td>{w.usageLiters}</td>
                  <td>{statusBadge(w.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
