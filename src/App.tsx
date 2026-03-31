import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import TeamCapacity from './pages/TeamCapacity';
import FixedTasks from './pages/FixedTasks';
import FloatingTasks from './pages/FloatingTasks';
import CrossCityView from './pages/CrossCityView';
import Login from './pages/Login';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

const AppRoutes: React.FC = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route
      path="/"
      element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }
    >
      <Route index element={<Dashboard />} />
      <Route path="capacity" element={<TeamCapacity />} />
      <Route path="fixed-tasks" element={<FixedTasks />} />
      <Route path="floating-tasks" element={<FloatingTasks />} />
      <Route path="cross-city" element={<CrossCityView />} />
    </Route>
  </Routes>
);

const App: React.FC = () => (
  <BrowserRouter>
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  </BrowserRouter>
);

export default App;
