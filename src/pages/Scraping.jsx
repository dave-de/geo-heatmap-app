import { useState, useEffect } from 'react';
import {
  Paper, Box, Typography, Chip, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, IconButton, Menu, MenuItem, ListItemIcon, ListItemText
} from '@mui/material';
import { CheckCircle, Cancel, Add, Edit, Delete, Close, VpnKey, MoreVert } from '@mui/icons-material';
import { useSearch } from '../context/SearchContext';
import { useToast } from '../context/ToastContext';
import { useAlerts } from '../context/AlertContext';
import { useAuth } from '../context/AuthContext';
import { useProxy } from '../context/ProxyContext';
import { useWorkers } from '../context/WorkerContext';
import { useJobs } from '../context/JobContext';

const INITIAL_SOURCES = [
  { id: 1, name: 'Waze Reports', status: 'active', lastSync: '2 min ago', records: 14520 },
  { id: 2, name: 'Google Maps Alerts', status: 'active', lastSync: '5 min ago', records: 8930 },
  { id: 3, name: 'Traffic API Feed', status: 'paused', lastSync: '1 hr ago', records: 3200 },
  { id: 4, name: 'Twitter/X Feed', status: 'active', lastSync: '1 min ago', records: 22340 },
  { id: 5, name: 'Local News Scraper', status: 'active', lastSync: '12 min ago', records: 5870 },
  { id: 6, name: 'Weather API', status: 'active', lastSync: '8 min ago', records: 9415 },
  { id: 7, name: 'Police Reports API', status: 'paused', lastSync: '3 hr ago', records: 1750 },
  { id: 8, name: 'CCTV Analytics', status: 'paused', lastSync: '45 min ago', records: 6280 },
  { id: 9, name: 'Selenium Scraper', status: 'active', lastSync: '3 min ago', records: 11200 },
  { id: 10, name: 'Playwright Scraper', status: 'active', lastSync: '6 min ago', records: 7650 },
];

const EMPTY_SOURCE = { name: '', status: 'active', lastSync: 'Just now', records: 0 };

const generateIP = () => `${Math.floor(Math.random()*223)+1}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*254)+1}`;
const randomPort = () => [8080, 3128, 8888, 9090, 4443][Math.floor(Math.random()*5)];

export default function Scraping() {
  const [sources, setSources] = useState(() => {
    const stored = localStorage.getItem('geo_sources');
    return stored ? JSON.parse(stored) : INITIAL_SOURCES;
  });

  useEffect(() => {
    localStorage.setItem('geo_sources', JSON.stringify(sources));
  }, [sources]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SOURCE);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [menuSource, setMenuSource] = useState(null);
  const { user, canEdit } = useAuth();
  const { showToast } = useToast();
  const { addAlert } = useAlerts();
  const { addProxy, deleteProxyBySource, toggleProxyBySource } = useProxy();
  const { assignSource, unassignSource, reassignSource, freeWorkerBySource } = useWorkers();
  const { addJob, failJobBySource } = useJobs();
  const { searchQuery } = useSearch();

  const toggleSource = (id) => {
    const source = sources.find(s => s.id === id);
    const newStatus = source.status === 'active' ? 'paused' : 'active';
    setSources(prev => prev.map(s => s.id === id ? { ...s, status: newStatus } : s));
    showToast(`${source.name} ${newStatus === 'active' ? 'resumed' : 'paused'} successfully`);
    addAlert(`Scraping ${newStatus === 'active' ? 'resumed' : 'paused'}: ${source.name}`, { type: 'system', severity: newStatus === 'paused' ? 'high' : 'low' });
    toggleProxyBySource(source.name, newStatus === 'active' ? 'active' : 'inactive');
    if (newStatus === 'paused') {
      unassignSource(source.name);
      failJobBySource(source.name);
    } else {
      reassignSource(source.name);
      addJob(source.name, source.records);
    }
  };

  const openAdd = () => { setEditingId(null); setForm(EMPTY_SOURCE); setDialogOpen(true); };

  const openEdit = (source) => {
    setEditingId(source.id);
    setForm({ name: source.name, status: source.status, lastSync: source.lastSync, records: source.records });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) { showToast('Source name is required', 'error'); return; }
    if (editingId) {
      setSources(prev => prev.map(s => s.id === editingId ? { ...s, ...form, records: Number(form.records) } : s));
      showToast(`${form.name} updated successfully`);
      addAlert(`Scraping source updated: ${form.name}`, { type: 'system', severity: 'low' });
    } else {
      const newId = Date.now();
      setSources(prev => [...prev, { ...form, id: newId, records: Number(form.records), createdBy: user?.email }]);
      showToast(`${form.name} added successfully`);
      addAlert(`New scraping source added: ${form.name}`, { type: 'system', severity: 'low' });
      assignSource(form.name);
      addJob(form.name, Number(form.records));
      // Auto create proxy for this source
      const ip = generateIP();
      addProxy({
        ip,
        port: randomPort(),
        location: `Auto - ${form.name}`,
        status: 'active',
        responseTime: `${Math.floor(Math.random()*200)+50}ms`,
        lastRotated: 'Just now',
        sourceId: newId,
        sourceName: form.name,
      });
      addAlert(`Auto proxy assigned: ${ip} for ${form.name}`, { type: 'system', severity: 'low' });
    }
    setDialogOpen(false);
  };

  const confirmDelete = (id) => { setDeleteId(id); setDeleteDialogOpen(true); };

  const handleDelete = () => {
    const source = sources.find(s => s.id === deleteId);
    setSources(prev => prev.filter(s => s.id !== deleteId));
    showToast(`${source.name} deleted successfully`);
    addAlert(`Scraping source removed: ${source.name}`, { type: 'system', severity: 'medium' });
    deleteProxyBySource(source.name);
    freeWorkerBySource(source.name);
    setDeleteDialogOpen(false);
  };

  const q = searchQuery.toLowerCase();
  const filtered = q ? sources.filter(s => s.name.toLowerCase().includes(q) || s.status.includes(q)) : sources;
  const activeCount = filtered.filter(s => s.status === 'active').length;

  return (
    <>
      <Paper variant="outlined">
        <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Data Sources & Scraping Status</Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Chip label={`${activeCount} Active`} size="small" color="success" variant="outlined" />
            <Button size="small" variant="contained" startIcon={<Add />} onClick={openAdd} sx={{ fontSize: '0.75rem' }}>
              Add Source
            </Button>
          </Box>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Source</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Last Sync</TableCell>
                <TableCell>Records</TableCell>
                <TableCell sx={{ width: 50 }}></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id} hover sx={{ '& td': { py: 2 } }}>
                  <TableCell sx={{ fontWeight: 600 }}>{s.name}</TableCell>
                  <TableCell><Chip label={s.status} size="small" color={s.status === 'active' ? 'success' : 'default'} variant="outlined" /></TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>{s.lastSync}</TableCell>
                  <TableCell>{s.records.toLocaleString()}</TableCell>
                  <TableCell sx={{ width: 50 }}>
                    {canEdit(s.createdBy) && (
                      <IconButton size="small" onClick={(e) => { setMenuAnchor(e.currentTarget); setMenuSource(s); }}>
                        <MoreVert sx={{ fontSize: 20 }} />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={5} sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>No sources found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Actions Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        PaperProps={{ sx: { borderRadius: '10px', minWidth: 180, boxShadow: '0 10px 25px rgba(0,0,0,0.1)' } }}
      >
        <MenuItem onClick={() => { toggleSource(menuSource.id); setMenuAnchor(null); }}>
          <ListItemIcon>
            {menuSource?.status === 'active' ? <Cancel sx={{ fontSize: 18, color: 'error.main' }} /> : <CheckCircle sx={{ fontSize: 18, color: 'success.main' }} />}
          </ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: '0.85rem' }}>
            {menuSource?.status === 'active' ? 'Pause' : 'Resume'}
          </ListItemText>
        </MenuItem>
        <MenuItem onClick={() => {
          const ip = generateIP();
          addProxy({ ip, port: randomPort(), location: `Auto - ${menuSource.name}`, status: 'active', responseTime: `${Math.floor(Math.random()*200)+50}ms`, lastRotated: 'Just now', sourceName: menuSource.name });
          showToast(`Proxy assigned to ${menuSource.name}`);
          addAlert(`Proxy assigned: ${ip} for ${menuSource.name}`, { type: 'system', severity: 'low' });
          setMenuAnchor(null);
        }}>
          <ListItemIcon><VpnKey sx={{ fontSize: 18, color: 'primary.main' }} /></ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: '0.85rem' }}>Assign Proxy</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { openEdit(menuSource); setMenuAnchor(null); }}>
          <ListItemIcon><Edit sx={{ fontSize: 18 }} /></ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: '0.85rem' }}>Edit</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { confirmDelete(menuSource.id); setMenuAnchor(null); }}>
          <ListItemIcon><Delete sx={{ fontSize: 18, color: 'error.main' }} /></ListItemIcon>
          <ListItemText primaryTypographyProps={{ fontSize: '0.85rem', color: 'error.main' }}>Delete</ListItemText>
        </MenuItem>
      </Menu>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700 }}>
          {editingId ? 'Edit Source' : 'Add New Source'}
          <IconButton size="small" onClick={() => setDialogOpen(false)}><Close sx={{ fontSize: 20 }} /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <TextField label="Source Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <TextField label="Records" type="number" value={form.records} onChange={(e) => setForm({ ...form, records: e.target.value })} />
          <TextField label="Last Sync" value={form.lastSync} onChange={(e) => setForm({ ...form, lastSync: e.target.value })} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialogOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleSave} variant="contained">{editingId ? 'Update' : 'Add'}</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Source</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this source? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
