import { useState } from 'react';
import {
  Paper, Box, Typography, Chip, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Button, Dialog,
  DialogTitle, DialogContent, DialogActions, Checkbox
} from '@mui/material';
import { CheckCircle, Cancel, Delete, SelectAll, DeleteSweep } from '@mui/icons-material';
import { useSearch } from '../context/SearchContext';
import { useToast } from '../context/ToastContext';
import { useAlerts } from '../context/AlertContext';
import { useAuth } from '../context/AuthContext';

const SEVERITY_MAP = { critical: 'error', high: 'warning', medium: 'info', low: 'success' };
const TYPE_MAP = { incident: 'error', system: 'primary', warning: 'warning' };
const STATUS_MAP = { active: 'error', resolved: 'success' };

export default function Alerts() {
  const { alerts, toggleAlert, deleteAlert, deleteMultiple, activeCount, resolvedCount } = useAlerts();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const { searchQuery } = useSearch();
  const [selected, setSelected] = useState([]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const q = searchQuery.toLowerCase();
  const filtered = q
    ? alerts.filter(a => a.message.toLowerCase().includes(q) || a.type.includes(q) || a.severity.includes(q) || a.status.includes(q))
    : alerts;

  const allSelected = filtered.length > 0 && filtered.every(a => selected.includes(a.id));

  const toggleSelect = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelected([]);
    } else {
      setSelected(filtered.map(a => a.id));
    }
  };

  const handleToggle = (id) => {
    const alert = alerts.find(a => a.id === id);
    toggleAlert(id);
    showToast(`${alert.id} marked as ${alert.status === 'active' ? 'resolved' : 'active'}`);
  };

  const confirmDelete = (id) => {
    setDeleteId(id); setDeleteOpen(true);
  };

  const handleDelete = () => {
    const alert = alerts.find(a => a.id === deleteId);
    deleteAlert(deleteId);
    setSelected(prev => prev.filter(i => i !== deleteId));
    showToast(`${alert.id} deleted successfully`);
    setDeleteOpen(false);
  };

  const handleBulkDelete = () => {
    deleteMultiple(selected);
    showToast(`${selected.length} alerts deleted successfully`);
    setSelected([]);
    setBulkDeleteOpen(false);
  };

  return (
    <>
      <Paper variant="outlined">
        <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Alerts & Notifications</Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Chip label={`${activeCount} Active`} size="small" color="error" variant="outlined" />
            <Chip label={`${resolvedCount} Resolved`} size="small" color="success" variant="outlined" />
            {isAdmin && selected.length > 0 && (
              <Button size="small" variant="outlined" color="error" startIcon={<DeleteSweep />}
                onClick={() => setBulkDeleteOpen(true)} sx={{ fontSize: '0.75rem' }}>
                Delete ({selected.length})
              </Button>
            )}
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {isAdmin && (
                  <TableCell padding="checkbox">
                    <Checkbox
                      size="small"
                      checked={allSelected}
                      indeterminate={selected.length > 0 && !allSelected}
                      onChange={toggleSelectAll}
                    />
                  </TableCell>
                )}
                <TableCell>Alert ID</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Message</TableCell>
                <TableCell>Severity</TableCell>
                <TableCell>Zone</TableCell>
                <TableCell>Timestamp</TableCell>
                <TableCell>Status</TableCell>
                <TableCell sx={{ width: 100 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((a) => (
                <TableRow key={a.id} hover sx={{ '& td': { py: 1.5 }, bgcolor: selected.includes(a.id) ? 'action.selected' : 'transparent' }}>
                  {isAdmin && (
                    <TableCell padding="checkbox">
                      <Checkbox size="small" checked={selected.includes(a.id)} onChange={() => toggleSelect(a.id)} />
                    </TableCell>
                  )}
                  <TableCell sx={{ fontWeight: 600, fontFamily: 'monospace' }}>{a.id}</TableCell>
                  <TableCell>
                    <Chip label={a.type} size="small" color={TYPE_MAP[a.type]} variant="outlined" />
                  </TableCell>
                  <TableCell sx={{ maxWidth: 300 }}>{a.message}</TableCell>
                  <TableCell>
                    <Chip label={a.severity} size="small" color={SEVERITY_MAP[a.severity]} variant="outlined" />
                  </TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{a.zone}</TableCell>
                  <TableCell sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>{a.timestamp}</TableCell>
                  <TableCell>
                    <Chip label={a.status} size="small" color={STATUS_MAP[a.status]} variant="outlined" />
                  </TableCell>
                  <TableCell sx={{ width: 100 }}>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton size="small" onClick={() => handleToggle(a.id)}
                        sx={{ color: a.status === 'active' ? 'success.main' : 'error.main' }}>
                        {a.status === 'active' ? <CheckCircle sx={{ fontSize: 18 }} /> : <Cancel sx={{ fontSize: 18 }} />}
                      </IconButton>
                      {isAdmin && (
                        <IconButton size="small" onClick={() => confirmDelete(a.id)} sx={{ color: 'error.main' }}>
                          <Delete sx={{ fontSize: 18 }} />
                        </IconButton>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={9} sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>No alerts found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Alert</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this alert?</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={bulkDeleteOpen} onClose={() => setBulkDeleteOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete {selected.length} Alerts</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete {selected.length} selected alerts? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setBulkDeleteOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleBulkDelete} variant="contained" color="error">Delete All</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
