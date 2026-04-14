import { useState } from 'react';
import {
  Paper, Box, Typography, Chip, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Grid, IconButton, Button,
  Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import { CloudDownload, CleaningServices, TrackChanges, Map, Delete, Refresh } from '@mui/icons-material';
import { useSearch } from '../context/SearchContext';
import { useToast } from '../context/ToastContext';
import { useAlerts } from '../context/AlertContext';
import { useHotZones } from '../context/HotZonesContext';
import { useJobs } from '../context/JobContext';

const STATUS_MAP = { completed: 'success', processing: 'warning', failed: 'error' };

export default function DataAggregation() {
  const { jobs, retryJob, deleteJob, completedCount, processingCount, failedCount } = useJobs();
  const { showToast } = useToast();
  const { addAlert } = useAlerts();
  const { zones } = useHotZones();
  const { searchQuery } = useSearch();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const sources = JSON.parse(localStorage.getItem('geo_sources') || '[]');
  const totalRecords = sources.reduce((sum, s) => sum + (s.records || 0), 0);
  const totalIncidents = zones.reduce((sum, z) => sum + z.incidents, 0);
  const cleanedRecords = jobs.filter(j => j.status === 'completed').reduce((sum, j) => sum + j.records, 0);

  const PIPELINE = [
    { icon: CloudDownload, title: 'Data Collection', value: totalRecords.toLocaleString(), subtitle: 'records collected', color: '#3b82f6', bg: '#dbeafe' },
    { icon: CleaningServices, title: 'Normalization', value: cleanedRecords.toLocaleString(), subtitle: 'cleaned & processed', color: '#10b981', bg: '#d1fae5' },
    { icon: TrackChanges, title: 'Frequency Detection', value: totalIncidents.toLocaleString(), subtitle: 'incidents found', color: '#f59e0b', bg: '#fef3c7' },
    { icon: Map, title: 'Hot Zone Mapping', value: String(zones.length), subtitle: 'zones identified', color: '#ef4444', bg: '#fee2e2' },
  ];

  const handleRetry = (id) => {
    const job = jobs.find(j => j.id === id);
    retryJob(id);
    showToast(`${job.id} retrying...`);
    addAlert(`Aggregation job retried: ${job.id} (${job.source})`, { type: 'warning', severity: 'low' });
  };

  const confirmDelete = (id) => { setDeleteId(id); setDeleteOpen(true); };

  const handleDelete = () => {
    const job = jobs.find(j => j.id === deleteId);
    deleteJob(deleteId);
    showToast(`${job.id} deleted`);
    addAlert(`Aggregation job removed: ${job.id}`, { type: 'warning', severity: 'medium' });
    setDeleteOpen(false);
  };

  const q = searchQuery.toLowerCase();
  const filteredJobs = q
    ? jobs.filter(j => j.id.toLowerCase().includes(q) || j.source.toLowerCase().includes(q) || j.status.includes(q))
    : jobs;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Grid container spacing={1.5}>
        {PIPELINE.map((stage, i) => (
          <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper variant="outlined" sx={{ p: 2, transition: 'all 0.25s', '&:hover': { boxShadow: '0 10px 15px -3px rgba(0,0,0,0.08)', transform: 'translateY(-2px)' } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.2 }}>
                <Box sx={{ width: 36, height: 36, borderRadius: '10px', bgcolor: stage.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <stage.icon sx={{ fontSize: 18, color: stage.color }} />
                </Box>
                <Typography sx={{ fontWeight: 600, fontSize: '0.85rem' }}>{stage.title}</Typography>
              </Box>
              <Typography sx={{ fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.3px', mb: 0.3 }}>{stage.value}</Typography>
              <Typography variant="subtitle2">{stage.subtitle}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Paper variant="outlined">
        <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Recent Processing Jobs</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Chip label={`${completedCount} Completed`} size="small" color="success" variant="outlined" />
            <Chip label={`${processingCount} Processing`} size="small" color="warning" variant="outlined" />
            <Chip label={`${failedCount} Failed`} size="small" color="error" variant="outlined" />
          </Box>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Job ID</TableCell>
                <TableCell>Source</TableCell>
                <TableCell>Records</TableCell>
                <TableCell>Duration</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Timestamp</TableCell>
                <TableCell sx={{ width: 100 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredJobs.map((j) => (
                <TableRow key={j.id} hover sx={{ '& td': { py: 1.5 } }}>
                  <TableCell sx={{ fontWeight: 600, fontFamily: 'monospace' }}>{j.id}</TableCell>
                  <TableCell>{j.source}</TableCell>
                  <TableCell>{j.records.toLocaleString()}</TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{j.duration}</TableCell>
                  <TableCell>
                    <Chip label={j.status} size="small" color={STATUS_MAP[j.status]} variant="outlined" />
                  </TableCell>
                  <TableCell sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>{j.timestamp}</TableCell>
                  <TableCell sx={{ width: 100 }}>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      {(j.status === 'failed' || j.status === 'processing') && (
                        <IconButton size="small" onClick={() => handleRetry(j.id)} sx={{ color: 'warning.main' }}>
                          <Refresh sx={{ fontSize: 18 }} />
                        </IconButton>
                      )}
                      <IconButton size="small" onClick={() => confirmDelete(j.id)} sx={{ color: 'error.main' }}>
                        <Delete sx={{ fontSize: 18 }} />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
              {filteredJobs.length === 0 && (
                <TableRow><TableCell colSpan={7} sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>No jobs found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Job</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this job?</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
