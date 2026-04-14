import { useState } from 'react';
import {
  Paper, Box, Typography, Chip, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Button, Dialog,
  DialogTitle, DialogContent, DialogActions, TextField
} from '@mui/material';
import { CheckCircle, Cancel, Delete, Add, Close } from '@mui/icons-material';
import { useSearch } from '../context/SearchContext';
import { useToast } from '../context/ToastContext';
import { useProxy } from '../context/ProxyContext';
import { useAlerts } from '../context/AlertContext';
import { useAuth } from '../context/AuthContext';

const STATUS_MAP = { active: 'success', inactive: 'default', rotating: 'warning' };

export default function ProxyPool() {
  const { proxies, addProxy, deleteProxy, toggleProxy, activeCount, inactiveCount, rotatingCount } = useProxy();
  const { user, canEdit } = useAuth();
  const { showToast } = useToast();
  const { addAlert } = useAlerts();
  const { searchQuery } = useSearch();
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ ip: '', port: '', location: '' });
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const handleAdd = () => {
    if (!form.ip.trim() || !form.port) { showToast('IP and Port are required', 'error'); return; }
    addProxy({ ...form, port: Number(form.port), status: 'active', responseTime: '—', lastRotated: 'Just now', createdBy: user?.email });
    showToast(`Proxy ${form.ip} added successfully`);
    addAlert(`New proxy added: ${form.ip}:${form.port}`, { type: 'system', severity: 'low' });
    setAddOpen(false);
    setForm({ ip: '', port: '', location: '' });
  };

  const confirmDelete = (id) => {
    setDeleteId(id); setDeleteOpen(true);
  };

  const handleDelete = () => {
    const proxy = proxies.find(p => p.id === deleteId);
    deleteProxy(deleteId);
    showToast(`Proxy ${proxy.ip} deleted`);
    addAlert(`Proxy removed: ${proxy.ip}`, { type: 'system', severity: 'medium' });
    setDeleteOpen(false);
  };

  const handleToggle = (p) => {
    toggleProxy(p.id);
    showToast(`Proxy ${p.ip} ${p.status === 'active' ? 'deactivated' : 'activated'}`);
    addAlert(`Proxy ${p.status === 'active' ? 'deactivated' : 'activated'}: ${p.ip}`, { type: 'system', severity: p.status === 'active' ? 'high' : 'low' });
  };

  const q = searchQuery.toLowerCase();
  const filtered = q
    ? proxies.filter(p => p.ip.includes(q) || p.location.toLowerCase().includes(q) || p.status.includes(q))
    : proxies;

  return (
    <>
      <Paper variant="outlined">
        <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Proxy Pool Management</Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Chip label={`${activeCount} Active`} size="small" color="success" variant="outlined" />
            <Chip label={`${rotatingCount} Rotating`} size="small" color="warning" variant="outlined" />
            <Chip label={`${inactiveCount} Inactive`} size="small" variant="outlined" />
            <Button size="small" variant="contained" startIcon={<Add />} onClick={() => setAddOpen(true)} sx={{ fontSize: '0.75rem' }}>
              Add Proxy
            </Button>
          </Box>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>IP Address</TableCell>
                <TableCell>Port</TableCell>
                <TableCell>Location</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Response Time</TableCell>
                <TableCell>Last Rotated</TableCell>
                <TableCell sx={{ width: 100 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id} hover sx={{ '& td': { py: 1.5 } }}>
                  <TableCell sx={{ fontWeight: 600, fontFamily: 'monospace' }}>{p.ip}</TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{p.port}</TableCell>
                  <TableCell>{p.location}</TableCell>
                  <TableCell>
                    <Chip label={p.status} size="small" color={STATUS_MAP[p.status]} variant="outlined" />
                  </TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{p.responseTime}</TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{p.lastRotated}</TableCell>
                  <TableCell sx={{ width: 100 }}>
                    {canEdit(p.createdBy) && (
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton size="small" onClick={() => handleToggle(p)}
                          sx={{ color: p.status === 'active' ? 'error.main' : 'success.main' }}>
                          {p.status === 'active' ? <Cancel sx={{ fontSize: 18 }} /> : <CheckCircle sx={{ fontSize: 18 }} />}
                        </IconButton>
                        <IconButton size="small" onClick={() => confirmDelete(p.id)} sx={{ color: 'error.main' }}>
                          <Delete sx={{ fontSize: 18 }} />
                        </IconButton>
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={7} sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>No proxies found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Add Proxy Dialog */}
      <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700 }}>
          Add New Proxy
          <IconButton size="small" onClick={() => setAddOpen(false)}><Close sx={{ fontSize: 20 }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField label="IP Address" value={form.ip} onChange={(e) => setForm({ ...form, ip: e.target.value })} fullWidth required placeholder="192.168.1.100" />
            <TextField label="Port" type="number" value={form.port} onChange={(e) => setForm({ ...form, port: e.target.value })} sx={{ width: 150 }} required placeholder="8080" />
          </Box>
          <TextField label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="US - New York" />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setAddOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleAdd} variant="contained">Add Proxy</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Proxy</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this proxy?</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
