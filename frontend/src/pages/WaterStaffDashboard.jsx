import { useState, useEffect } from 'react';
import api from '../api';
import styles from './StaffDashboard.module.css';

export default function WaterStaffDashboard() {
  const [data, setData] = useState([]);
  const [violations, setViolations] = useState([]);
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), usageLiters: '', source: 'Municipal', building: '', notes: '' });
  const [editing, setEditing] = useState(null);
  const [correctVal, setCorrectVal] = useState('');

  useEffect(() => {
    api.get('/water').then(res => setData(res.data)).catch(() => {});
    api.get('/violations').then(res => setViolations(res.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const created = await api.post('/water', { ...form, usageLiters: parseFloat(form.usageLiters), date: new Date(form.date) });
      setData(prev => [created.data, ...prev]);
      setForm({ ...form, usageLiters: '', notes: '' });
      if (created.data.status === 'Violation') {
        api.get('/violations').then(res => setViolations(res.data));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed');
    }
  };

  const handleCorrect = async () => {
    if (!editing || !correctVal) return;
    try {
      const res = await api.put(`/water/${editing._id}/correct`, { usageLiters: parseFloat(correctVal) });
      setData(prev => prev.map(d => d._id === editing._id ? { ...d, ...res.data, status: res.data.validationResult?.status || d.status } : d));
      setEditing(null);
      setCorrectVal('');
      api.get('/violations').then(r => setViolations(r.data));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed');
    }
  };

  const openViolations = violations.filter(v => v.status === 'Open' || v.status === 'Acknowledged');

  return (
    <div className={styles.wrap}>
      <h1>Water Usage Data</h1>
      {openViolations.length > 0 && (
        <div className={styles.alertBox}>
          <strong>Alerts:</strong> You have {openViolations.length} violation(s). Please correct the data below.
        </div>
      )}
      <form onSubmit={handleSubmit} className={styles.form}>
        <h3>Enter Water Usage</h3>
        <div className={styles.row}>
          <label>Date <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required /></label>
          <label>Usage (liters) <input type="number" step="0.01" min="0" value={form.usageLiters} onChange={e => setForm({ ...form, usageLiters: e.target.value })} required /></label>
          <label>Source
            <select value={form.source} onChange={e => setForm({ ...form, source: e.target.value })}>
              <option value="Municipal">Municipal</option>
              <option value="Groundwater">Groundwater</option>
              <option value="Recycled">Recycled</option>
              <option value="Other">Other</option>
            </select>
          </label>
          <label>Building <input type="text" value={form.building} onChange={e => setForm({ ...form, building: e.target.value })} placeholder="Optional" /></label>
        </div>
        <div className={styles.row}>
          <label>Notes <input type="text" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Optional" /></label>
        </div>
        <button type="submit" className={styles.submit}>Submit</button>
      </form>
      <div className={styles.tableWrap}>
        <h3>Your Water Records</h3>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Usage (L)</th>
              <th>Source</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map(d => (
              <tr key={d._id} className={d.status === 'Violation' ? styles.rowViolation : ''}>
                <td>{new Date(d.date).toLocaleDateString()}</td>
                <td>{d.usageLiters}</td>
                <td>{d.source}</td>
                <td><span className={d.status === 'Violation' ? styles.badgeViolation : d.status === 'Compliant' ? styles.badgeCompliant : styles.badgePending}>{d.status}</span></td>
                <td>
                  {d.status === 'Violation' && (
                    editing?._id === d._id ? (
                      <span>
                        <input type="number" step="0.01" value={correctVal} onChange={e => setCorrectVal(e.target.value)} className={styles.inputSmall} />
                        <button onClick={handleCorrect} className={styles.btnSmall}>Save</button>
                        <button onClick={() => { setEditing(null); setCorrectVal(''); }}>Cancel</button>
                      </span>
                    ) : (
                      <button onClick={() => { setEditing(d); setCorrectVal(d.usageLiters); }} className={styles.btnCorrect}>Correct</button>
                    )
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
