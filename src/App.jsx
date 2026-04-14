import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SearchProvider } from './context/SearchContext';
import { ToastProvider } from './context/ToastContext';
import { HotZonesProvider } from './context/HotZonesContext';
import { ProxyProvider } from './context/ProxyContext';
import { AlertProvider } from './context/AlertContext';
import { WorkerProvider } from './context/WorkerContext';
import { JobProvider } from './context/JobContext';
import { Box } from '@mui/material';
import Sidebar, { DRAWER_WIDTH } from './components/Shared/Sidebar';
import Header from './components/Shared/Header';
import ProtectedRoute from './components/Shared/ProtectedRoute';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import Overview from './pages/Overview';
import Scraping from './pages/Scraping';
import HotZones from './pages/HotZones';
import Heatmap from './pages/Heatmap';
import ProxyPool from './pages/ProxyPool';
import WorkerNodes from './pages/WorkerNodes';
import DataAggregation from './pages/DataAggregation';
import Infrastructure from './pages/Infrastructure';
import Alerts from './pages/Alerts';

function AppRoutes() {
  const { user } = useAuth();
  const location = useLocation();
  const isAuthPage = ['/login', '/signup'].includes(location.pathname);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (isAuthPage) {
    return (
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/" /> : <Signup />} />
      </Routes>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar open={sidebarOpen} />
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <Box component="main" sx={{ flex: 1, p: 3 }}>
          <Routes>
            <Route path="/" element={user ? <Navigate to="/overview" /> : <Navigate to="/login" />} />
            <Route path="/overview" element={<ProtectedRoute><Overview /></ProtectedRoute>} />
            <Route path="/scraping" element={<ProtectedRoute><Scraping /></ProtectedRoute>} />
            <Route path="/hotzones" element={<ProtectedRoute><HotZones /></ProtectedRoute>} />
            <Route path="/heatmap" element={<ProtectedRoute><Heatmap /></ProtectedRoute>} />
            <Route path="/proxy-pool" element={<ProtectedRoute><ProxyPool /></ProtectedRoute>} />
            <Route path="/worker-nodes" element={<ProtectedRoute><WorkerNodes /></ProtectedRoute>} />
            <Route path="/data-aggregation" element={<ProtectedRoute><DataAggregation /></ProtectedRoute>} />
            <Route path="/infrastructure" element={<ProtectedRoute><Infrastructure /></ProtectedRoute>} />
            <Route path="/alerts" element={<ProtectedRoute><Alerts /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Box>
      </Box>
    </Box>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SearchProvider>
          <ToastProvider>
            <HotZonesProvider>
              <ProxyProvider>
                <AlertProvider>
                  <WorkerProvider>
                    <JobProvider>
                      <AppRoutes />
                    </JobProvider>
                  </WorkerProvider>
                </AlertProvider>
              </ProxyProvider>
            </HotZonesProvider>
          </ToastProvider>
        </SearchProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
