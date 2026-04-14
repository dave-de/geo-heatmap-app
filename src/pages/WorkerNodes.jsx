import { useState } from 'react';
import {
  Paper, Box, Typography, Chip, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, LinearProgress, IconButton,
  Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField
} from '@mui/material';
import { CheckCircle, Cancel, Delete, Add, Close } from '@mui/icons-material';
import { useSearch } from '../context/SearchContext';
import { useToast } from '../context/ToastContext';
import { useAlerts } from '../context/AlertContext';
import { useWorkers } from '../context/WorkerContext';
import { useAuth } from '../context/AuthContext';

function getProgressColor(value) {
  if (value >= 80) return 'error';
  if (value >= 50) return 'warning';
  return 'success';
}

const STATUS_MAP = { running: 'success', idle: 'warning', stopped: 'error' };

export default function WorkerNodes() {
  const { workers, addWorker, deleteWorker, toggleWorker, runningCount, stoppedCount } = useWorkers();
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: '', cpu: 5, ram: 15, region: 'ap-south-1' });
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const { user, canEdit } = useAuth();
  const { showToast } = useToast();
  const { addAlert } = useAlerts();
  const { searchQuery } = useSearch();

  const handleToggle = (id) => {
    const worker = workers.find(w => w.id === id);
    const newStatus = (worker.status === 'running' || worker.status === 'idle') ? 'stopped' : 'running';
    toggleWorker(id);
    showToast(`${worker.name} ${newStatus === 'stopped' ? 'stopped' : 'started'} successfully`);
    addAlert(`${worker.name} ${newStatus === 'stopped' ? 'stopped — node unresponsive' : 'started successfully'}`, { type: 'system', severity: newStatus === 'stopped' ? 'critical' : 'low' });
  };

  const handleAdd = () => {
    if (!form.name.trim()) { showToast('Node name is required', 'error'); return; }
    addWorker({
      name: form.name, status: 'idle', createdBy: user?.email,
      cpu: Number(form.cpu), ram: Number(form.ram),
      tasksCompleted: 0, uptime: 'Just created',
      region: form.region, assignedSource: null,
    });
    showToast(`${form.name} added successfully`);
    addAlert(`New worker node added: ${form.name}`, { type: 'system', severity: 'low' });
    setAddOpen(false);
    setForm({ name: '', cpu: 5, ram: 15, region: 'ap-south-1' });
  };

  const confirmDelete = (id) => {
    setDeleteId(id); setDeleteOpen(true);
  };

  const handleDelete = () => {
    const worker = workers.find(w => w.id === deleteId);
    deleteWorker(deleteId);
    showToast(`${worker.name} deleted successfully`);
    addAlert(`Worker node removed: ${worker.name}`, { type: 'system', severity: 'high' });
    setDeleteOpen(false);
  };

  const q = searchQuery.toLowerCase();
  const filtered = q ? workers.filter(w => w.name.toLowerCase().includes(q) || w.status.includes(q) || (w.assignedSource || '').toLowerCase().includes(q)) : workers;

  return (
    <>
      <Paper variant="outlined">
        <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Scraping Server Cluster</Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Chip label={`${runningCount} Running`} size="small" color="success" variant="outlined" />
            <Chip label={`${stoppedCount} Stopped`} size="small" color="error" variant="outlined" />
            <Button size="small" variant="contained" startIcon={<Add />} onClick={() => setAddOpen(true)} sx={{ fontSize: '0.75rem' }}>
              Add Node
            </Button>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Node Name</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Assigned Source</TableCell>
                <TableCell sx={{ minWidth: 130 }}>CPU Usage</TableCell>
                <TableCell sx={{ minWidth: 130 }}>RAM Usage</TableCell>
                <TableCell>Tasks</TableCell>
                <TableCell>Uptime</TableCell>
                <TableCell sx={{ width: 100 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((w) => (
                <TableRow key={w.id} hover sx={{ '& td': { py: 1.5 } }}>
                  <TableCell sx={{ fontWeight: 600 }}>{w.name}</TableCell>
                  <TableCell>
                    <Chip label={w.status} size="small" color={STATUS_MAP[w.status]} variant="outlined" />
                  </TableCell>
                  <TableCell>
                    {w.assignedSource ? (
                      <Chip label={w.assignedSource} size="small" color="primary" variant="outlined" />
                    ) : (
                      <Typography sx={{ fontSize: '0.82rem', color: 'text.secondary' }}>—</Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LinearProgress variant="determinate" value={w.cpu} color={getProgressColor(w.cpu)} sx={{ flexGrow: 1, height: 6, borderRadius: 3 }} />
                      <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, minWidth: 32 }}>{w.cpu}%</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LinearProgress variant="determinate" value={w.ram} color={getProgressColor(w.ram)} sx={{ flexGrow: 1, height: 6, borderRadius: 3 }} />
                      <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, minWidth: 32 }}>{w.ram}%</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{w.tasksCompleted.toLocaleString()}</TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{w.uptime}</TableCell>
                  <TableCell sx={{ width: 100 }}>
                    {canEdit(w.createdBy) && (
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton size="small" onClick={() => handleToggle(w.id)}
                          sx={{ color: w.status === 'stopped' ? 'success.main' : 'error.main' }}>
                          {w.status === 'stopped' ? <CheckCircle sx={{ fontSize: 18 }} /> : <Cancel sx={{ fontSize: 18 }} />}
                        </IconButton>
                        <IconButton size="small" onClick={() => confirmDelete(w.id)} sx={{ color: 'error.main' }}>
                          <Delete sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={8} sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>No workers found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700 }}>
          Add New Worker Node
          <IconButton size="small" onClick={() => setAddOpen(false)}><Close sx={{ fontSize: 20 }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <TextField label="Node Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g. Worker-09" />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField label="Initial CPU (%)" type="number" value={form.cpu} onChange={(e) => setForm({ ...form, cpu: e.target.value })} fullWidth />
            <TextField label="Initial RAM (%)" type="number" value={form.ram} onChange={(e) => setForm({ ...form, ram: e.target.value })} fullWidth />
          </Box>
          <TextField label="Region" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} placeholder="ap-south-1" />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setAddOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleAdd} variant="contained">Add Node</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Worker Node</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this worker node?</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
