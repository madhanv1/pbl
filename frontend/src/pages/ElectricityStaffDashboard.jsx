import { useState, useEffect } from 'react';
import api from '../api';
import styles from './StaffDashboard.module.css';

function getPeriodDates(periodType) {
  const now = new Date();
  if (periodType === 'monthly') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { start, end };
  }
  // bi-monthly: current 2 months
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { start, end };
}

export default function ElectricityStaffDashboard() {
  const [data, setData] = useState([]);
  const [violations, setViolations] = useState([]);
  const [periodType, setPeriodType] = useState('monthly');
  const [form, setForm] = useState({
    readingDate: new Date().toISOString().slice(0, 10),
    periodType: 'monthly',
    periodStart: '',
    periodEnd: '',
    unitsConsumed: '',
    meterReading: '',
    building: '',
    notes: ''
  });
  const [editing, setEditing] = useState(null);
  const [correctVal, setCorrectVal] = useState('');

  useEffect(() => {
    const { start, end } = getPeriodDates(periodType);
    setForm(f => ({ ...f, periodType, periodStart: start.toISOString().slice(0, 10), periodEnd: end.toISOString().slice(0, 10) }));
  }, [periodType]);

  useEffect(() => {
    api.get('/electricity').then(res => setData(res.data)).catch(() => {});
    api.get('/violations').then(res => setViolations(res.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, unitsConsumed: parseFloat(form.unitsConsumed), readingDate: new Date(form.readingDate), periodStart: new Date(form.periodStart), periodEnd: new Date(form.periodEnd) };
      const created = await api.post('/electricity', payload);
      setData(prev => [created.data, ...prev]);
      setForm(f => ({ ...f, unitsConsumed: '', notes: '' }));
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
      const res = await api.put(`/electricity/${editing._id}/correct`, { unitsConsumed: parseFloat(correctVal) });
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
      <h1>Electricity Readings</h1>
      {openViolations.length > 0 && (
        <div className={styles.alertBox}>
          <strong>Alerts:</strong> You have {openViolations.length} violation(s). Please correct the data below.
        </div>
      )}
      <form onSubmit={handleSubmit} className={styles.form}>
        <h3>Enter Electricity Reading</h3>
        <div className={styles.row}>
          <label>Reading Date <input type="date" value={form.readingDate} onChange={e => setForm({ ...form, readingDate: e.target.value })} required /></label>
          <label>Period Type
            <select value={form.periodType} onChange={e => setPeriodType(e.target.value)}>
              <option value="monthly">Monthly</option>
              <option value="bi-monthly">Bi-monthly</option>
            </select>
          </label>
          <label>Period Start <input type="date" value={form.periodStart} onChange={e => setForm({ ...form, periodStart: e.target.value })} required /></label>
          <label>Period End <input type="date" value={form.periodEnd} onChange={e => setForm({ ...form, periodEnd: e.target.value })} required /></label>
        </div>
        <div className={styles.row}>
          <label>Units Consumed (kWh) <input type="number" step="0.01" min="0" value={form.unitsConsumed} onChange={e => setForm({ ...form, unitsConsumed: e.target.value })} required /></label>
          <label>Meter Reading <input type="number" step="0.01" min="0" value={form.meterReading} onChange={e => setForm({ ...form, meterReading: e.target.value })} placeholder="Optional" /></label>
          <label>Building <input type="text" value={form.building} onChange={e => setForm({ ...form, building: e.target.value })} placeholder="Optional" /></label>
        </div>
        <div className={styles.row}>
          <label>Notes <input type="text" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Optional" /></label>
        </div>
        <button type="submit" className={styles.submit}>Submit</button>
      </form>
      <div className={styles.tableWrap}>
        <h3>Your Electricity Records</h3>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Period</th>
              <th>Units (kWh)</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map(d => (
              <tr key={d._id} className={d.status === 'Violation' ? styles.rowViolation : ''}>
                <td>{new Date(d.periodStart).toLocaleDateString()} – {new Date(d.periodEnd).toLocaleDateString()}</td>
                <td>{d.unitsConsumed}</td>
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
                      <button onClick={() => { setEditing(d); setCorrectVal(d.unitsConsumed); }} className={styles.btnCorrect}>Correct</button>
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
