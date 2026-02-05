import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Layout from './components/Layout';
import AdminDashboard from './pages/AdminDashboard';
import LabStaffDashboard from './pages/LabStaffDashboard';
import ElectricityStaffDashboard from './pages/ElectricityStaffDashboard';
import WaterStaffDashboard from './pages/WaterStaffDashboard';

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function RoleRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const map = {
    'Admin': '/admin',
    'Lab Staff': '/lab',
    'Electricity Staff': '/electricity',
    'Water Staff': '/water'
  };
  return <Navigate to={map[user.role] || '/admin'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<RoleRedirect />} />
        <Route path="admin/*" element={<PrivateRoute roles={['Admin']}><AdminDashboard /></PrivateRoute>} />
        <Route path="lab" element={<PrivateRoute roles={['Lab Staff']}><LabStaffDashboard /></PrivateRoute>} />
        <Route path="electricity" element={<PrivateRoute roles={['Electricity Staff']}><ElectricityStaffDashboard /></PrivateRoute>} />
        <Route path="water" element={<PrivateRoute roles={['Water Staff']}><WaterStaffDashboard /></PrivateRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
