import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Typography, Divider, Button, Chip, Tooltip
} from '@mui/material';
import {
  PinDrop as MapPin, Logout as LogOut, BarChart as BarChart3,
  Storage as DatabaseIcon, Whatshot as Flame, Wifi, VpnKey,
  Dns, Transform, CloudQueue, NotificationsActive, AccountTree
} from '@mui/icons-material';

const DRAWER_WIDTH = 260;
const DRAWER_COLLAPSED = 72;

const NAV_GROUPS = [
  {
    label: 'Dashboard',
    items: [
      { path: '/overview', label: 'Overview', icon: BarChart3 },
    ],
  },
  {
    label: 'Data',
    items: [
      { path: '/scraping', label: 'Scraping', icon: DatabaseIcon },
      { path: '/hotzones', label: 'Hot Zones', icon: Flame },
      { path: '/heatmap', label: 'Heatmap', icon: Wifi },
    ],
  },
  {
    label: 'Infrastructure',
    items: [
      { path: '/proxy-pool', label: 'Proxy Pool', icon: VpnKey },
      { path: '/worker-nodes', label: 'Worker Nodes', icon: Dns },
      { path: '/data-aggregation', label: 'Aggregation', icon: Transform },
      { path: '/infrastructure', label: 'Infrastructure', icon: CloudQueue },
    ],
  },
  {
    label: 'Monitoring',
    items: [
      { path: '/alerts', label: 'Alerts', icon: NotificationsActive },
    ],
  },
];

export default function Sidebar({ open = true }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const width = open ? DRAWER_WIDTH : DRAWER_COLLAPSED;

  const handleLogout = () => {
    showToast('Logged out successfully', 'info');
    logout();
    navigate('/login');
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width,
        flexShrink: 0,
        transition: 'width 0.3s ease',
        '& .MuiDrawer-paper': {
          width,
          boxSizing: 'border-box',
          border: 'none',
          borderRight: '1px solid',
          borderColor: 'divider',
          bgcolor: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(20px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          borderRadius: 0,
          overflow: 'hidden',
          transition: 'width 0.3s ease',
        },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        <Box
          component={Link}
          to="/"
          sx={{
            display: 'flex', alignItems: 'center', gap: 1.2,
            textDecoration: 'none', color: 'text.primary',
            px: open ? 2.5 : 0, height: 56,
            justifyContent: open ? 'flex-start' : 'center',
            transition: 'all 0.3s ease',
          }}
        >
          <Box sx={{
            width: 36, height: 36, borderRadius: '10px',
            background: 'linear-gradient(135deg, #10b981, #059669)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', flexShrink: 0,
          }}>
            <MapPin fontSize="small" />
          </Box>
          {open && (
            <>
              <Typography sx={{ fontWeight: 600, fontSize: '1.1rem', letterSpacing: '-0.3px', whiteSpace: 'nowrap' }}>
                GeoHeatmap
              </Typography>
              <Chip
                label="Pro"
                size="small"
                sx={{
                  background: 'linear-gradient(135deg, #10b981, #3b82f6)',
                  color: 'white', fontWeight: 700, fontSize: '0.6rem',
                  height: 20, letterSpacing: '1px', textTransform: 'uppercase',
                }}
              />
            </>
          )}
        </Box>

        <Divider />

        {user && (
          <Box sx={{
            overflowY: 'auto', flex: 1,
            '&::-webkit-scrollbar': { width: 0, display: 'none' },
            scrollbarWidth: 'none',
          }}>
            {NAV_GROUPS.map((group, gi) => (
              <Box key={gi}>
                {open && (
                  <Typography sx={{
                    px: 2.5, pt: gi === 0 ? 1.5 : 1, pb: 0.5,
                    fontSize: '0.68rem', fontWeight: 700, color: 'text.secondary',
                    textTransform: 'uppercase', letterSpacing: '1px',
                  }}>
                    {group.label}
                  </Typography>
                )}
                {!open && gi > 0 && <Divider sx={{ mx: 1, my: 0.5 }} />}
                <List sx={{ px: open ? 1.5 : 0.8, py: 0 }}>
                  {group.items.map(({ path, label, icon: Icon }) => {
                    const active = location.pathname === path;
                    return (
                      <Tooltip key={path} title={open ? '' : label} placement="right" arrow>
                        <ListItemButton
                          component={Link}
                          to={path}
                          sx={{
                            borderRadius: '10px', mb: 0.3, py: 0.8,
                            px: open ? 2 : 0,
                            justifyContent: open ? 'flex-start' : 'center',
                            bgcolor: active ? 'primary.light' : 'transparent',
                            color: active ? 'primary.dark' : 'text.secondary',
                            '&:hover': { bgcolor: active ? 'primary.light' : 'action.hover' },
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: open ? 36 : 0, color: 'inherit', justifyContent: 'center' }}>
                            <Icon fontSize="small" />
                          </ListItemIcon>
                          {open && (
                            <ListItemText
                              primary={label}
                              primaryTypographyProps={{
                                fontSize: '0.78rem',
                                fontWeight: active ? 600 : 500,
                                whiteSpace: 'nowrap',
                              }}
                            />
                          )}
                        </ListItemButton>
                      </Tooltip>
                    );
                  })}
                </List>
              </Box>
            ))}
          </Box>
        )}
      </Box>

      {user && (
        <Box sx={{ p: open ? 2 : 1, borderTop: '1px solid', borderColor: 'divider' }}>
          <Tooltip title={open ? '' : 'Logout'} placement="right" arrow>
            <Button
              fullWidth
              variant="outlined"
              startIcon={open ? <LogOut fontSize="small" /> : undefined}
              onClick={handleLogout}
              sx={{
                color: 'text.secondary', borderColor: 'divider',
                minWidth: 0,
                '&:hover': { bgcolor: 'error.light', borderColor: '#fecaca', color: 'error.main' },
              }}
            >
              {open ? 'Logout' : <LogOut fontSize="small" />}
            </Button>
          </Tooltip>
        </Box>
      )}
    </Drawer>
  );
}

export { DRAWER_WIDTH, DRAWER_COLLAPSED };
