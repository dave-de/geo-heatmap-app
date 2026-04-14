import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const INITIAL_JOBS = [
  { id: 'JOB-001', source: 'Waze Reports', records: 4520, duration: '2m 34s', status: 'completed', timestamp: '2026-04-14 09:15:00' },
  { id: 'JOB-002', source: 'Google Maps Alerts', records: 2890, duration: '1m 48s', status: 'completed', timestamp: '2026-04-14 09:12:00' },
  { id: 'JOB-003', source: 'Twitter/X Feed', records: 6340, duration: '—', status: 'processing', timestamp: '2026-04-14 09:18:00' },
  { id: 'JOB-004', source: 'Traffic API Feed', records: 1200, duration: '45s', status: 'completed', timestamp: '2026-04-14 09:05:00' },
  { id: 'JOB-005', source: 'Local News Scraper', records: 870, duration: '—', status: 'failed', timestamp: '2026-04-14 08:55:00' },
  { id: 'JOB-006', source: 'CCTV Analytics', records: 3280, duration: '3m 12s', status: 'completed', timestamp: '2026-04-14 08:48:00' },
  { id: 'JOB-007', source: 'Selenium Scraper', records: 5100, duration: '2m 56s', status: 'completed', timestamp: '2026-04-14 08:40:00' },
  { id: 'JOB-008', source: 'Police Reports API', records: 750, duration: '—', status: 'processing', timestamp: '2026-04-14 09:20:00' },
];

const now = () => new Date().toLocaleString('sv-SE').replace('T', ' ');

const JobContext = createContext(null);

export function JobProvider({ children }) {
  const [jobs, setJobs] = useState(() => {
    const stored = localStorage.getItem('geo_jobs');
    return stored ? JSON.parse(stored) : INITIAL_JOBS;
  });

  useEffect(() => {
    localStorage.setItem('geo_jobs', JSON.stringify(jobs));
  }, [jobs]);

  const addJob = useCallback((sourceName, records) => {
    const jobId = `JOB-${String(Date.now()).slice(-6)}`;
    const newJob = {
      id: jobId,
      source: sourceName,
      records: records || 0,
      duration: '—',
      status: 'processing',
      timestamp: now(),
    };
    setJobs(prev => [newJob, ...prev]);

    // Auto complete after 2-4 seconds
    setTimeout(() => {
      setJobs(prev => prev.map(j => j.id === jobId ? {
        ...j,
        status: 'completed',
        duration: `${Math.floor(Math.random() * 4) + 1}m ${Math.floor(Math.random() * 59)}s`,
      } : j));
    }, Math.floor(Math.random() * 2000) + 2000);

    return jobId;
  }, []);

  const retryJob = useCallback((id) => {
    setJobs(prev => prev.map(j => j.id === id ? { ...j, status: 'processing', duration: '—' } : j));
    setTimeout(() => {
      setJobs(prev => prev.map(j => j.id === id ? {
        ...j,
        status: 'completed',
        duration: `${Math.floor(Math.random() * 4) + 1}m ${Math.floor(Math.random() * 59)}s`,
      } : j));
    }, 2000);
  }, []);

  const deleteJob = useCallback((id) => {
    setJobs(prev => prev.filter(j => j.id !== id));
  }, []);

  const failJobBySource = useCallback((sourceName) => {
    setJobs(prev => prev.map(j => {
      if (j.source !== sourceName || j.status !== 'processing') return j;
      return { ...j, status: 'failed', duration: '—' };
    }));
  }, []);

  const completedCount = jobs.filter(j => j.status === 'completed').length;
  const processingCount = jobs.filter(j => j.status === 'processing').length;
  const failedCount = jobs.filter(j => j.status === 'failed').length;

  return (
    <JobContext.Provider value={{ jobs, addJob, retryJob, deleteJob, failJobBySource, completedCount, processingCount, failedCount }}>
      {children}
    </JobContext.Provider>
  );
}

export const useJobs = () => useContext(JobContext);
