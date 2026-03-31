import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import TeamCapacity from './pages/TeamCapacity';
import FixedTasks from './pages/FixedTasks';
import FloatingTasks from './pages/FloatingTasks';
import CrossCityView from './pages/CrossCityView';

const App: React.FC = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="capacity" element={<TeamCapacity />} />
        <Route path="fixed-tasks" element={<FixedTasks />} />
        <Route path="floating-tasks" element={<FloatingTasks />} />
        <Route path="cross-city" element={<CrossCityView />} />
      </Route>
    </Routes>
  </BrowserRouter>
);

export default App;
