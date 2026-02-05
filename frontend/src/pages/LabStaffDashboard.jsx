import { useState, useEffect } from 'react';
import api from '../api';
import styles from './StaffDashboard.module.css';

export default function LabStaffDashboard() {
  const [data, setData] = useState([]);
  const [violations, setViolations] = useState([]);
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), wasteType: 'Chemical', quantity: '', unit: 'kg', disposalMethod: '', notes: '' });
  const [editing, setEditing] = useState(null);
  const [correctVal, setCorrectVal] = useState('');

  useEffect(() => {
    api.get('/lab-waste').then(res => setData(res.data)).catch(() => {});
    api.get('/violations').then(res => setViolations(res.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const created = await api.post('/lab-waste', { ...form, quantity: parseFloat(form.quantity), date: new Date(form.date) });
      setData(prev => [created.data, ...prev]);
      setForm({ ...form, quantity: '', notes: '' });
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
      const res = await api.put(`/lab-waste/${editing._id}/correct`, { quantity: parseFloat(correctVal) });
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
      <h1>Lab Waste Data</h1>
      {openViolations.length > 0 && (
        <div className={styles.alertBox}>
          <strong>Alerts:</strong> You have {openViolations.length} violation(s). Please correct the data below.
          <ul>
            {openViolations.map(v => (
              <li key={v._id}>{v.message}</li>
            ))}
          </ul>
        </div>
      )}
      <form onSubmit={handleSubmit} className={styles.form}>
        <h3>Enter Lab Waste</h3>
        <div className={styles.row}>
          <label>Date <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required /></label>
          <label>Waste Type
            <select value={form.wasteType} onChange={e => setForm({ ...form, wasteType: e.target.value })}>
              <option value="Chemical">Chemical</option>
              <option value="Biological">Biological</option>
              <option value="Electronic">Electronic</option>
              <option value="General">General</option>
            </select>
          </label>
          <label>Quantity <input type="number" step="0.01" min="0" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} required /></label>
          <label>Unit
            <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
              <option value="kg">kg</option>
              <option value="liters">liters</option>
              <option value="units">units</option>
            </select>
          </label>
        </div>
        <div className={styles.row}>
          <label>Disposal Method <input type="text" value={form.disposalMethod} onChange={e => setForm({ ...form, disposalMethod: e.target.value })} placeholder="Optional" /></label>
          <label>Notes <input type="text" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Optional" /></label>
        </div>
        <button type="submit" className={styles.submit}>Submit</button>
      </form>
      <div className={styles.tableWrap}>
        <h3>Your Lab Waste Records</h3>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>Quantity</th>
              <th>Unit</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {data.map(d => (
              <tr key={d._id} className={d.status === 'Violation' ? styles.rowViolation : ''}>
                <td>{new Date(d.date).toLocaleDateString()}</td>
                <td>{d.wasteType}</td>
                <td>{d.quantity}</td>
                <td>{d.unit}</td>
                <td><span className={d.status === 'Violation' ? styles.badgeViolation : d.status === 'Compliant' ? styles.badgeCompliant : styles.badgePending}>{d.status}</span></td>
                <td>
                  {d.status === 'Violation' && (
                    editing?._id === d._id ? (
                      <span>
                        <input type="number" step="0.01" value={correctVal} onChange={e => setCorrectVal(e.target.value)} placeholder="Corrected qty" className={styles.inputSmall} />
                        <button onClick={handleCorrect} className={styles.btnSmall}>Save</button>
                        <button onClick={() => { setEditing(null); setCorrectVal(''); }}>Cancel</button>
                      </span>
                    ) : (
                      <button onClick={() => { setEditing(d); setCorrectVal(d.quantity); }} className={styles.btnCorrect}>Correct</button>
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
