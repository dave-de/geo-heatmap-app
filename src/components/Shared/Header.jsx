import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSearch } from '../../context/SearchContext';
import { useAlerts } from '../../context/AlertContext';
import {
  AppBar, Toolbar, Typography, InputBase, IconButton, Box, Badge,
  Popover, List, ListItemButton, ListItemText, Chip, Divider, Button
} from '@mui/material';
import { Search, NotificationsNone, PersonOutlined, Menu, Close, CheckCircle, FiberManualRecord } from '@mui/icons-material';

const PAGE_TITLES = {
  '/overview': 'Overview',
  '/scraping': 'Scraping',
  '/hotzones': 'Hot Zones',
  '/heatmap': 'Heatmap',
  '/proxy-pool': 'Proxy Pool',
  '/worker-nodes': 'Worker Nodes',
  '/data-aggregation': 'Data Aggregation',
  '/infrastructure': 'Infrastructure',
  '/alerts': 'Alerts',
};

const SEVERITY_COLOR = { critical: '#ef4444', high: '#f59e0b', medium: '#3b82f6', low: '#10b981' };

export default function Header({ onToggleSidebar }) {
  const { user } = useAuth();
  const { searchQuery, setSearchQuery } = useSearch();
  const { alerts, activeCount, toggleAlert } = useAlerts();
  const location = useLocation();
  const navigate = useNavigate();
  const title = PAGE_TITLES[location.pathname] || 'Dashboard';
  const [notifAnchor, setNotifAnchor] = useState(null);

  const recentAlerts = alerts.filter(a => a.status === 'active').slice(0, 8);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid',
        borderColor: 'divider',
        color: 'text.primary',
        zIndex: 100,
        borderRadius: 0,
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', minHeight: '56px !important', px: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <IconButton
            size="small"
            onClick={onToggleSidebar}
            sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '8px', width: 36, height: 36 }}
          >
            <Menu sx={{ fontSize: 20, color: 'text.secondary' }} />
          </IconButton>
          <Typography variant="h6">{title}</Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1,
            bgcolor: '#f1f5f9', border: '1px solid', borderColor: 'divider',
            borderRadius: '8px', px: 1.5, py: 0.5,
          }}>
            <Search sx={{ fontSize: 18, color: 'text.secondary' }} />
            <InputBase
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{ fontSize: '0.82rem', width: 260 }}
            />
            {searchQuery && (
              <IconButton size="small" onClick={() => setSearchQuery('')} sx={{ p: 0.3 }}>
                <Close sx={{ fontSize: 18, color: 'text.secondary' }} />
              </IconButton>
            )}
          </Box>

          <IconButton
            size="small"
            onClick={(e) => setNotifAnchor(e.currentTarget)}
            sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '8px', width: 36, height: 36 }}
          >
            <Badge badgeContent={activeCount} color="error" max={99}
              sx={{ '& .MuiBadge-badge': { fontSize: '0.6rem', height: 16, minWidth: 16 } }}>
              <NotificationsNone sx={{ fontSize: 20, color: 'text.secondary' }} />
            </Badge>
          </IconButton>

          <Popover
            open={Boolean(notifAnchor)}
            anchorEl={notifAnchor}
            onClose={() => setNotifAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            PaperProps={{ sx: { borderRadius: '12px', width: 340, boxShadow: '0 20px 40px rgba(0,0,0,0.12)' } }}
          >
            <Box sx={{ height: 400, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ px: 2, py: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.85rem' }}>Notifications</Typography>
              <Chip label={`${activeCount} active`} size="small" color="error" variant="outlined" sx={{ height: 20, fontSize: '0.65rem' }} />
            </Box>
            <Divider />

            {recentAlerts.length > 0 ? (
              <List sx={{ py: 0, overflow: 'auto', flex: 1, '&::-webkit-scrollbar': { display: 'none' }, scrollbarWidth: 'none' }}>
                {recentAlerts.slice(0, 5).map((a) => (
                  <ListItemButton
                    key={a.id}
                    onClick={() => { toggleAlert(a.id); }}
                    sx={{ px: 2, py: 0.6, borderBottom: '1px solid', borderColor: 'divider', '&:last-child': { borderBottom: 'none' } }}
                  >
                    <FiberManualRecord sx={{ fontSize: 8, color: SEVERITY_COLOR[a.severity], mr: 1.5, flexShrink: 0 }} />
                    <ListItemText
                      primary={a.message}
                      secondary={`${a.severity} · ${a.timestamp}`}
                      primaryTypographyProps={{ fontSize: '0.75rem', fontWeight: 500, noWrap: true }}
                      secondaryTypographyProps={{ fontSize: '0.65rem' }}
                    />
                    <IconButton size="small" sx={{ ml: 1, flexShrink: 0 }}>
                      <CheckCircle sx={{ fontSize: 16, color: 'success.main' }} />
                    </IconButton>
                  </ListItemButton>
                ))}
              </List>
            ) : (
              <Box sx={{ py: 4, textAlign: 'center' }}>
                <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>No active alerts</Typography>
              </Box>
            )}

            <Divider />
            <Box sx={{ p: 0.8, textAlign: 'center', flexShrink: 0 }}>
              <Button size="small" onClick={() => { navigate('/alerts'); setNotifAnchor(null); }}
                sx={{ fontSize: '0.7rem', fontWeight: 600 }}>
                View All Alerts
              </Button>
            </Box>
            </Box>
          </Popover>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
            <Box sx={{
              width: 32, height: 32, borderRadius: '10px',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <PersonOutlined sx={{ fontSize: 18, color: 'white' }} />
            </Box>
            <Typography sx={{ fontSize: '0.85rem', fontWeight: 600 }}>
              {user?.name || 'User'}
            </Typography>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
