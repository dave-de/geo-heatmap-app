import { useState } from 'react';
import {
  Paper, Box, Typography, Chip, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, IconButton, MenuItem
} from '@mui/material';
import { Add, Edit, Delete, Close } from '@mui/icons-material';
import { useSearch } from '../context/SearchContext';
import { useToast } from '../context/ToastContext';
import { useHotZones } from '../context/HotZonesContext';
import { useAlerts } from '../context/AlertContext';
import { useAuth } from '../context/AuthContext';

const SEVERITY_MAP = { high: 'error', medium: 'warning', low: 'success' };
const EMPTY_FORM = { name: '', lat: '', lng: '', severity: 'medium', incidents: 0 };

export default function HotZones() {
  const { zones, addZone, updateZone, deleteZone } = useHotZones();
  const { addAlert } = useAlerts();
  const { user, canEdit } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const { showToast } = useToast();
  const { searchQuery } = useSearch();

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (zone) => {
    setEditingId(zone.id);
    setForm({ name: zone.name, lat: zone.lat, lng: zone.lng, severity: zone.severity, incidents: zone.incidents });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) {
      showToast('Zone name is required', 'error');
      return;
    }
    const data = { name: form.name, lat: Number(form.lat), lng: Number(form.lng), severity: form.severity, incidents: Number(form.incidents), createdBy: user?.email };
    if (editingId) {
      updateZone(editingId, data);
      showToast(`${form.name} updated successfully`);
      addAlert(`Hot zone updated: ${form.name}`, { type: 'incident', severity: 'low', zone: form.name });
    } else {
      addZone(data);
      showToast(`${form.name} added successfully`);
      const sev = form.severity === 'high' ? 'critical' : form.severity === 'medium' ? 'high' : 'medium';
      addAlert(`New hot zone detected: ${form.name}`, { type: 'incident', severity: sev, zone: form.name });
    }
    setDialogOpen(false);
  };

  const confirmDelete = (id) => {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  };

  const handleDelete = () => {
    const zone = zones.find(z => z.id === deleteId);
    deleteZone(deleteId);
    showToast(`${zone.name} deleted successfully`);
    addAlert(`Hot zone removed: ${zone.name}`, { type: 'incident', severity: 'medium', zone: zone.name });
    setDeleteDialogOpen(false);
  };

  const q = searchQuery.toLowerCase();
  const filtered = q ? zones.filter(z => z.name.toLowerCase().includes(q) || z.severity.includes(q)) : zones;

  return (
    <>
      <Paper variant="outlined">
        <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Detected Hot Zones</Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Chip label={`${filtered.length} Zones`} size="small" color="error" variant="outlined" />
            <Button size="small" variant="contained" startIcon={<Add />} onClick={openAdd} sx={{ fontSize: '0.75rem' }}>
              Add Zone
            </Button>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Zone Name</TableCell>
                <TableCell>Latitude</TableCell>
                <TableCell>Longitude</TableCell>
                <TableCell>Severity</TableCell>
                <TableCell>Incidents</TableCell>
                <TableCell sx={{ width: 120 }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((z) => (
                <TableRow key={z.id} hover sx={{ '& td': { py: 2 } }}>
                  <TableCell sx={{ fontWeight: 600 }}>{z.name}</TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{z.lat}</TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{z.lng}</TableCell>
                  <TableCell>
                    <Chip label={z.severity} size="small" color={SEVERITY_MAP[z.severity]} variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.85rem' }}>{z.incidents}</Typography>
                  </TableCell>
                  <TableCell sx={{ width: 120 }}>
                    {canEdit(z.createdBy) && (
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton size="small" onClick={() => openEdit(z)} sx={{ color: 'text.secondary' }}>
                          <Edit sx={{ fontSize: 20 }} />
                        </IconButton>
                        <IconButton size="small" onClick={() => confirmDelete(z.id)} sx={{ color: 'error.main' }}>
                          <Delete sx={{ fontSize: 20 }} />
                        </IconButton>
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>No zones found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700 }}>
          {editingId ? 'Edit Zone' : 'Add New Zone'}
          <IconButton size="small" onClick={() => setDialogOpen(false)}>
            <Close sx={{ fontSize: 20 }} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <TextField label="Zone Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField label="Latitude" type="number" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} fullWidth />
            <TextField label="Longitude" type="number" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} fullWidth />
          </Box>
          <TextField label="Severity" select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
            <MenuItem value="high">High</MenuItem>
            <MenuItem value="medium">Medium</MenuItem>
            <MenuItem value="low">Low</MenuItem>
          </TextField>
          <TextField label="Incidents" type="number" value={form.incidents} onChange={(e) => setForm({ ...form, incidents: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialogOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleSave} variant="contained">{editingId ? 'Update' : 'Add'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Zone</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this zone? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
