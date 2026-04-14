import { Grid, Paper, Box, Typography, Chip } from '@mui/material';
import { useSearch } from '../context/SearchContext';
import { useHotZones } from '../context/HotZonesContext';
import { useProxy } from '../context/ProxyContext';
import { useAlerts } from '../context/AlertContext';
import { useWorkers } from '../context/WorkerContext';
import {
  BarChart, CellTower, Whatshot, Dns, CheckCircle,
  Warning, Storage, NotificationsActive
} from '@mui/icons-material';

export default function Overview() {
  const { zones } = useHotZones();
  const { proxies, activeCount: proxyActive } = useProxy();
  const { activeCount: alertActive } = useAlerts();
  const { workers, runningCount: workersRunning } = useWorkers();
  const { searchQuery } = useSearch();

  const sources = JSON.parse(localStorage.getItem('geo_sources') || '[]');
  const sourcesActive = sources.filter(s => s.status === 'active').length;
  const totalRecords = sources.reduce((sum, s) => sum + (s.records || 0), 0);

  const STATS = [
    { icon: BarChart, label: 'Total Data Points', value: totalRecords.toLocaleString(), color: '#3b82f6', bg: '#dbeafe', trend: `${sources.length} sources` },
    { icon: CellTower, label: 'Active Proxies', value: `${proxyActive} / ${proxies.length}`, color: '#10b981', bg: '#d1fae5', trend: `${Math.round((proxyActive / proxies.length) * 100)}%` },
    { icon: Whatshot, label: 'Hot Zones', value: String(zones.length), color: '#ef4444', bg: '#fee2e2', trend: `${zones.filter(z => z.severity === 'high').length} high` },
    { icon: Dns, label: 'Worker Nodes', value: `${workersRunning} / ${workers.length}`, color: '#8b5cf6', bg: '#ede9fe', trend: `${workersRunning} running` },
    { icon: CheckCircle, label: 'System Uptime', value: '99.7%', color: '#059669', bg: '#d1fae5', trend: '30d' },
    { icon: Warning, label: 'Total Incidents', value: zones.reduce((sum, z) => sum + z.incidents, 0).toLocaleString(), color: '#ef4444', bg: '#fee2e2', trend: `${zones.length} zones` },
    { icon: Storage, label: 'Data Sources', value: String(sources.length), color: '#3b82f6', bg: '#dbeafe', trend: `${sourcesActive} active` },
    { icon: NotificationsActive, label: 'Active Alerts', value: String(alertActive), color: '#f59e0b', bg: '#fef3c7', trend: 'active' },
  ];

  const q = searchQuery.toLowerCase();
  const filtered = q ? STATS.filter(s => s.label.toLowerCase().includes(q) || s.value.toLowerCase().includes(q)) : STATS;

  return (
    <Grid container spacing={1.5}>
      {filtered.map((stat, i) => (
        <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard {...stat} />
        </Grid>
      ))}
    </Grid>
  );
}

function StatCard({ icon: Icon, label, value, color, bg, trend }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2, transition: 'all 0.25s',
        '&:hover': { boxShadow: '0 10px 15px -3px rgba(0,0,0,0.08)', transform: 'translateY(-2px)' },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.2 }}>
        <Box sx={{
          width: 36, height: 36, borderRadius: '10px', bgcolor: bg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon sx={{ fontSize: 18, color }} />
        </Box>
        <Chip label={trend} size="small" sx={{ bgcolor: bg, color, fontWeight: 600, fontSize: '0.72rem', height: 22 }} />
      </Box>
      <Typography sx={{ fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.3px', mb: 0.3 }}>
        {value}
      </Typography>
      <Typography variant="subtitle2">{label}</Typography>
    </Paper>
  );
}
