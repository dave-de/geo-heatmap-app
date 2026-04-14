import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const INITIAL_WORKERS = [
  { id: 1, name: 'Worker-01', status: 'running', cpu: 78, ram: 65, tasksCompleted: 1245, uptime: '14d 6h 32m', assignedSource: 'Waze Reports' },
  { id: 2, name: 'Worker-02', status: 'running', cpu: 62, ram: 54, tasksCompleted: 1180, uptime: '14d 6h 32m', assignedSource: 'Google Maps Alerts' },
  { id: 3, name: 'Worker-03', status: 'stopped', cpu: 0, ram: 12, tasksCompleted: 890, uptime: '0d 0h 0m', assignedSource: null },
  { id: 4, name: 'Worker-04', status: 'running', cpu: 91, ram: 82, tasksCompleted: 1520, uptime: '12d 18h 45m', assignedSource: 'Twitter/X Feed' },
  { id: 5, name: 'Worker-05', status: 'idle', cpu: 8, ram: 22, tasksCompleted: 670, uptime: '14d 6h 32m', assignedSource: null },
  { id: 6, name: 'Worker-06', status: 'running', cpu: 45, ram: 48, tasksCompleted: 1035, uptime: '10d 3h 12m', assignedSource: 'Weather API' },
  { id: 7, name: 'Worker-07', status: 'running', cpu: 55, ram: 61, tasksCompleted: 1102, uptime: '14d 6h 32m', assignedSource: 'Selenium Scraper' },
  { id: 8, name: 'Worker-08', status: 'idle', cpu: 5, ram: 18, tasksCompleted: 445, uptime: '7d 12h 8m', assignedSource: null },
];

const WorkerContext = createContext(null);

const WORKER_VERSION = 'v2';

export function WorkerProvider({ children }) {
  const [workers, setWorkers] = useState(() => {
    const version = localStorage.getItem('geo_workers_version');
    if (version !== WORKER_VERSION) {
      localStorage.removeItem('geo_workers');
      localStorage.setItem('geo_workers_version', WORKER_VERSION);
      return INITIAL_WORKERS;
    }
    const stored = localStorage.getItem('geo_workers');
    return stored ? JSON.parse(stored) : INITIAL_WORKERS;
  });

  useEffect(() => {
    localStorage.setItem('geo_workers', JSON.stringify(workers));
  }, [workers]);

  const addWorker = useCallback((worker) => {
    setWorkers(prev => [...prev, { ...worker, id: Date.now() }]);
  }, []);

  const deleteWorker = useCallback((id) => {
    setWorkers(prev => prev.filter(w => w.id !== id));
  }, []);

  const toggleWorker = useCallback((id) => {
    setWorkers(prev => prev.map(w => {
      if (w.id !== id) return w;
      const newStatus = (w.status === 'running' || w.status === 'idle') ? 'stopped' : w.assignedSource ? 'running' : 'idle';
      return {
        ...w,
        status: newStatus,
        cpu: newStatus === 'stopped' ? 0 : newStatus === 'running' ? Math.floor(Math.random() * 60) + 20 : Math.floor(Math.random() * 8) + 2,
        ram: newStatus === 'stopped' ? 12 : newStatus === 'running' ? Math.floor(Math.random() * 50) + 30 : Math.floor(Math.random() * 12) + 8,
        uptime: newStatus === 'stopped' ? '0d 0h 0m' : 'Just started',
      };
    }));
  }, []);

  // Scraping source add thay to idle worker ne assign kare
  const assignSource = useCallback((sourceName) => {
    setWorkers(prev => {
      const idleWorker = prev.find(w => (w.status === 'idle' || (w.status === 'running' && !w.assignedSource)));
      if (!idleWorker) return prev;
      return prev.map(w => w.id === idleWorker.id ? {
        ...w,
        status: 'running',
        assignedSource: sourceName,
        cpu: Math.floor(Math.random() * 50) + 30,
        ram: Math.floor(Math.random() * 40) + 30,
        uptime: 'Just assigned',
      } : w);
    });
  }, []);

  // Scraping source pause thay to worker idle kare
  const unassignSource = useCallback((sourceName) => {
    setWorkers(prev => prev.map(w => {
      if (w.assignedSource !== sourceName) return w;
      return { ...w, status: 'idle', assignedSource: null, cpu: Math.floor(Math.random() * 10) + 3, ram: Math.floor(Math.random() * 15) + 10 };
    }));
  }, []);

  // Scraping source resume thay to worker ne pachi assign kare
  const reassignSource = useCallback((sourceName) => {
    setWorkers(prev => {
      const idleWorker = prev.find(w => w.status === 'idle');
      if (!idleWorker) return prev;
      return prev.map(w => w.id === idleWorker.id ? {
        ...w,
        status: 'running',
        assignedSource: sourceName,
        cpu: Math.floor(Math.random() * 50) + 30,
        ram: Math.floor(Math.random() * 40) + 30,
        uptime: 'Just assigned',
      } : w);
    });
  }, []);

  // Scraping source delete thay to worker free kare
  const freeWorkerBySource = useCallback((sourceName) => {
    setWorkers(prev => prev.map(w => {
      if (w.assignedSource !== sourceName) return w;
      return { ...w, status: 'idle', assignedSource: null, cpu: Math.floor(Math.random() * 8) + 2, ram: Math.floor(Math.random() * 12) + 8 };
    }));
  }, []);

  const runningCount = workers.filter(w => w.status === 'running').length;
  const idleCount = workers.filter(w => w.status === 'idle').length;
  const stoppedCount = workers.filter(w => w.status === 'stopped').length;

  return (
    <WorkerContext.Provider value={{
      workers, addWorker, deleteWorker, toggleWorker,
      assignSource, unassignSource, reassignSource, freeWorkerBySource,
      runningCount, idleCount, stoppedCount,
    }}>
      {children}
    </WorkerContext.Provider>
  );
}

export const useWorkers = () => useContext(WorkerContext);
