import { useState, useEffect } from 'react';
import {
  Grid, Paper, Box, Typography, Chip, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, LinearProgress, IconButton
} from '@mui/material';
import {
  Balance, Cloud, AutoMode, VerifiedUser,
  CheckCircle, Cancel, Error as ErrorIcon, Warning, Delete
} from '@mui/icons-material';
import { useSearch } from '../context/SearchContext';
import { useToast } from '../context/ToastContext';
import { useAlerts } from '../context/AlertContext';
import { useProxy } from '../context/ProxyContext';
import { useHotZones } from '../context/HotZonesContext';
import { useWorkers } from '../context/WorkerContext';
import { useJobs } from '../context/JobContext';

const cpuColor = (v) => v > 70 ? 'error' : v > 40 ? 'warning' : 'success';

export default function Infrastructure() {
  const { showToast } = useToast();
  const { addAlert } = useAlerts();
  const { proxies, activeCount: proxyActive } = useProxy();
  const { zones } = useHotZones();
  const { workers, runningCount: workersRunning } = useWorkers();
  const { jobs, completedCount: jobsCompleted, processingCount: jobsProcessing, failedCount: jobsFailed } = useJobs();
  const { searchQuery } = useSearch();

  const sources = JSON.parse(localStorage.getItem('geo_sources') || '[]');
  const activeSources = sources.filter(s => s.status === 'active').length;
  const totalRecords = sources.reduce((sum, s) => sum + (s.records || 0), 0);

  // Dynamic services calculated from real data
  const buildServices = () => [
    {
      id: 1, name: 'API Gateway', status: 'running',
      cpu: Math.min(95, Math.floor(activeSources * 4 + zones.length * 2 + 10)),
      ram: Math.min(90, Math.floor(totalRecords / 2000 + 20)),
      uptime: '99.98%', region: 'ap-south-1',
      detail: `${activeSources + zones.length} active endpoints`,
    },
    {
      id: 2, name: 'Load Balancer', status: proxyActive > 0 ? 'running' : 'idle',
      cpu: Math.min(90, Math.floor(proxyActive * 3 + 5)),
      ram: Math.min(85, Math.floor(proxies.length * 2 + 10)),
      uptime: '99.99%', region: 'ap-south-1',
      detail: `${proxyActive} proxies routed`,
    },
    {
      id: 3, name: 'Scraping Cluster', status: activeSources > 0 ? 'running' : 'idle',
      cpu: Math.min(95, Math.floor(activeSources * 8 + 10)),
      ram: Math.min(90, Math.floor(activeSources * 6 + 15)),
      uptime: '99.7%', region: 'ap-south-1',
      detail: `${activeSources} sources active`,
    },
    {
      id: 4, name: 'Data Aggregator', status: jobsProcessing > 0 ? 'running' : 'idle',
      cpu: Math.min(90, Math.floor(jobsProcessing * 20 + jobsCompleted * 2 + 5)),
      ram: Math.min(85, Math.floor(jobs.length * 3 + 20)),
      uptime: '99.95%', region: 'ap-south-1',
      detail: `${jobsProcessing} jobs processing`,
    },
    {
      id: 5, name: 'MongoDB Primary', status: 'running',
      cpu: Math.min(85, Math.floor(zones.length * 3 + totalRecords / 5000 + 15)),
      ram: Math.min(90, Math.floor(zones.length * 4 + sources.length * 3 + 30)),
      uptime: '99.99%', region: 'ap-south-1',
      detail: `${zones.length} zones, ${sources.length} sources stored`,
    },
    {
      id: 6, name: 'MongoDB Replica', status: 'running',
      cpu: Math.min(80, Math.floor(zones.length * 2 + 10)),
      ram: Math.min(85, Math.floor(zones.length * 3 + sources.length * 2 + 25)),
      uptime: '99.99%', region: 'ap-south-2',
      detail: 'Synced with primary',
    },
    {
      id: 7, name: 'Redis Cache', status: 'running',
      cpu: Math.min(70, Math.floor(activeSources * 2 + 8)),
      ram: Math.min(75, Math.floor(totalRecords / 3000 + 20)),
      uptime: '99.98%', region: 'ap-south-1',
      detail: `${totalRecords.toLocaleString()} cached records`,
    },
    {
      id: 8, name: 'CDN Edge', status: 'running',
      cpu: 8, ram: 18,
      uptime: '100%', region: 'Global',
      detail: '12 edge locations',
    },
    {
      id: 9, name: 'SSL Terminator', status: 'running',
      cpu: 5, ram: 12,
      uptime: '100%', region: 'ap-south-1',
      detail: '245 days until renewal',
    },
    {
      id: 10, name: 'Firewall (WAF)', status: 'running',
      cpu: Math.min(70, Math.floor(proxyActive * 2 + activeSources * 3 + 10)),
      ram: Math.min(65, Math.floor(proxies.length * 2 + 15)),
      uptime: '99.99%', region: 'ap-south-1',
      detail: `${Math.floor(proxyActive * 15 + activeSources * 50)} requests filtered`,
    },
    {
      id: 11, name: 'Backup Service', status: jobsFailed > 0 ? 'running' : 'idle',
      cpu: jobsFailed > 0 ? 35 : 2,
      ram: jobsFailed > 0 ? 28 : 8,
      uptime: '99.9%', region: 'ap-south-2',
      detail: jobsFailed > 0 ? `Backing up ${jobsFailed} failed jobs` : 'Last: 2 hrs ago',
    },
    {
      id: 12, name: 'Grafana Monitor', status: 'running',
      cpu: Math.min(60, Math.floor(workers.length * 2 + sources.length + 5)),
      ram: Math.min(70, Math.floor(workers.length * 3 + zones.length * 2 + 15)),
      uptime: '99.95%', region: 'ap-south-1',
      detail: `Monitoring ${workers.length} workers, ${sources.length} sources`,
    },
  ];

  const services = buildServices();
  const runningServices = services.filter(s => s.status === 'running').length;

  const SUMMARY = [
    { icon: Balance, label: 'Load Balancer', value: services[1].status === 'running' ? 'Active' : 'Idle', color: '#10b981', bg: '#d1fae5', trend: `${runningServices}/${services.length} services` },
    { icon: Cloud, label: 'Cloud Region', value: 'ap-south-1', color: '#3b82f6', bg: '#dbeafe', trend: `${zones.length} zones tracked` },
    { icon: AutoMode, label: 'Auto Scaling', value: `${workersRunning} Nodes`, color: '#8b5cf6', bg: '#ede9fe', trend: `${workers.length} total` },
    { icon: VerifiedUser, label: 'Proxy Pool', value: `${proxyActive}/${proxies.length}`, color: '#059669', bg: '#d1fae5', trend: `${Math.round((proxyActive / (proxies.length || 1)) * 100)}% active` },
  ];

  const q = searchQuery.toLowerCase();
  const filtered = q
    ? services.filter(s => s.name.toLowerCase().includes(q) || s.status.includes(q) || s.region.toLowerCase().includes(q))
    : services;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Grid container spacing={1.5}>
        {SUMMARY.map((card, i) => (
          <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper variant="outlined" sx={{ p: 2, transition: 'all 0.25s', '&:hover': { boxShadow: '0 10px 15px -3px rgba(0,0,0,0.08)', transform: 'translateY(-2px)' } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.2 }}>
                <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <card.icon sx={{ fontSize: 18, color: card.color }} />
                </Box>
                <Chip label={card.trend} size="small" sx={{ bgcolor: card.bg, color: card.color, fontWeight: 600, fontSize: '0.72rem', height: 22 }} />
              </Box>
              <Typography sx={{ fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.3px', mb: 0.3 }}>{card.value}</Typography>
              <Typography variant="subtitle2">{card.label}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Paper variant="outlined">
        <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Services & Resources</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip label={`${runningServices} Running`} size="small" color="success" variant="outlined" />
            <Chip label={`${services.filter(s => s.status === 'idle').length} Idle`} size="small" color="warning" variant="outlined" />
          </Box>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Service</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Health</TableCell>
                <TableCell sx={{ minWidth: 120 }}>CPU</TableCell>
                <TableCell sx={{ minWidth: 120 }}>RAM</TableCell>
                <TableCell>Details</TableCell>
                <TableCell>Region</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((s) => {
                const health = s.cpu > 70 ? 'warning' : 'healthy';
                return (
                  <TableRow key={s.id} hover sx={{ '& td': { py: 1.5 } }}>
                    <TableCell sx={{ fontWeight: 600 }}>{s.name}</TableCell>
                    <TableCell>
                      <Chip label={s.status} size="small" color={s.status === 'running' ? 'success' : 'warning'} variant="outlined" />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {health === 'healthy' ? <CheckCircle sx={{ fontSize: 16, color: '#10b981' }} /> : <Warning sx={{ fontSize: 16, color: '#f59e0b' }} />}
                        <Typography sx={{ fontSize: '0.82rem', textTransform: 'capitalize' }}>{health}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LinearProgress variant="determinate" value={s.cpu} color={cpuColor(s.cpu)} sx={{ height: 6, borderRadius: 3, flex: 1 }} />
                        <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, minWidth: 32 }}>{s.cpu}%</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LinearProgress variant="determinate" value={s.ram} color={cpuColor(s.ram)} sx={{ height: 6, borderRadius: 3, flex: 1 }} />
                        <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, minWidth: 32 }}>{s.ram}%</Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontSize: '0.82rem' }}>{s.detail}</TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{s.region}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
