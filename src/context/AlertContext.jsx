import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const INITIAL_ALERTS = [
  { id: 'ALT-001', type: 'incident', message: 'High frequency incidents detected at SG Highway', severity: 'critical', zone: 'Ahmedabad SG Highway', timestamp: '2026-04-14 09:18:00', status: 'active' },
  { id: 'ALT-002', type: 'system', message: 'Proxy pool utilization above 90%', severity: 'high', zone: '—', timestamp: '2026-04-14 09:12:00', status: 'active' },
  { id: 'ALT-003', type: 'system', message: 'Worker Node-03 unresponsive', severity: 'critical', zone: '—', timestamp: '2026-04-14 09:05:00', status: 'active' },
  { id: 'ALT-004', type: 'incident', message: 'New hot zone emerging near Surat Ring Road', severity: 'high', zone: 'Surat Ring Road', timestamp: '2026-04-14 08:55:00', status: 'active' },
  { id: 'ALT-005', type: 'warning', message: 'Database storage reaching 80% capacity', severity: 'medium', zone: '—', timestamp: '2026-04-14 08:42:00', status: 'active' },
  { id: 'ALT-006', type: 'incident', message: 'Spike in incidents on Mumbai Western Express', severity: 'high', zone: 'Mumbai Western Express', timestamp: '2026-04-14 08:30:00', status: 'resolved' },
  { id: 'ALT-007', type: 'system', message: 'SSL certificate renewal reminder', severity: 'low', zone: '—', timestamp: '2026-04-14 08:15:00', status: 'resolved' },
  { id: 'ALT-008', type: 'warning', message: 'Scraping rate limit reached for Twitter/X API', severity: 'medium', zone: '—', timestamp: '2026-04-14 08:00:00', status: 'resolved' },
  { id: 'ALT-009', type: 'incident', message: 'Multiple collisions reported at Pune-Mumbai Expressway', severity: 'critical', zone: 'Pune-Mumbai Expressway', timestamp: '2026-04-14 07:45:00', status: 'active' },
  { id: 'ALT-010', type: 'system', message: 'Auto-scaling triggered: 2 new nodes added', severity: 'low', zone: '—', timestamp: '2026-04-14 07:30:00', status: 'resolved' },
  { id: 'ALT-011', type: 'warning', message: 'Data aggregation job JOB-005 failed', severity: 'medium', zone: '—', timestamp: '2026-04-14 07:15:00', status: 'resolved' },
  { id: 'ALT-012', type: 'incident', message: 'Unusual activity pattern detected at Morbi Bridge Road', severity: 'high', zone: 'Morbi Bridge Road', timestamp: '2026-04-14 07:00:00', status: 'active' },
];

const AlertContext = createContext(null);

const now = () => new Date().toLocaleString('sv-SE').replace('T', ' ');

export function AlertProvider({ children }) {
  const [alerts, setAlerts] = useState(() => {
    const stored = localStorage.getItem('geo_alerts');
    return stored ? JSON.parse(stored) : INITIAL_ALERTS;
  });

  useEffect(() => {
    localStorage.setItem('geo_alerts', JSON.stringify(alerts));
  }, [alerts]);

  const addAlert = useCallback((message, { type = 'system', severity = 'medium', zone = '—' } = {}) => {
    const newAlert = {
      id: `ALT-${String(Date.now()).slice(-6)}`,
      type,
      message,
      severity,
      zone,
      timestamp: now(),
      status: 'active',
    };
    setAlerts(prev => [newAlert, ...prev]);
  }, []);

  const toggleAlert = useCallback((id) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: a.status === 'active' ? 'resolved' : 'active' } : a));
  }, []);

  const deleteAlert = useCallback((id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  }, []);

  const deleteMultiple = useCallback((ids) => {
    setAlerts(prev => prev.filter(a => !ids.includes(a.id)));
  }, []);

  const activeCount = alerts.filter(a => a.status === 'active').length;
  const resolvedCount = alerts.filter(a => a.status === 'resolved').length;

  return (
    <AlertContext.Provider value={{ alerts, addAlert, toggleAlert, deleteAlert, deleteMultiple, activeCount, resolvedCount }}>
      {children}
    </AlertContext.Provider>
  );
}

export const useAlerts = () => useContext(AlertContext);
