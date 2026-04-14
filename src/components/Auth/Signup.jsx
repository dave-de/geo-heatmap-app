import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Box, Typography, TextField, Button, Paper, InputAdornment, IconButton,
  Alert, Divider, Chip, MenuItem
} from '@mui/material';
import {
  Email, Lock, ArrowForward, PinDrop, TrendingUp,
  Public, Bolt, Visibility, VisibilityOff, AccountCircle
} from '@mui/icons-material';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const result = signup(name, email, password, role);
      if (result.success) {
        showToast('Account created successfully!', 'success');
        navigate('/overview');
      } else {
        showToast(result.message, 'error');
        setError(result.message);
      }
      setLoading(false);
    }, 400);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Left Hero - 60% */}
      <Box sx={{
        flex: '0 0 60%', position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', p: 5,
      }}>
        <HeroBgCircles />
        <Box sx={{ position: 'relative', zIndex: 2, maxWidth: 560 }}>
          <Chip icon={<Bolt sx={{ fontSize: 14, color: '#6ee7b7 !important' }} />} label="Real-time Monitoring"
            sx={{ mb: 2, bgcolor: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#6ee7b7', fontWeight: 600, fontSize: '0.72rem' }} />
          <Typography sx={{ fontSize: '3rem', fontWeight: 700, lineHeight: 1.12, letterSpacing: '-1px', mb: 1.5, color: 'white' }}>
            Track & Detect<br />
            <Box component="span" sx={{ background: 'linear-gradient(135deg, #10b981, #3b82f6, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Hot Zones
            </Box>{' '}Instantly
          </Typography>
          <Typography sx={{ fontSize: '0.9rem', lineHeight: 1.7, color: '#94a3b8', mb: 2.5 }}>
            Advanced geo-spatial analytics powered by real-time data from multiple sources. Monitor, analyze, and visualize high-risk areas with precision.
          </Typography>
          <Box sx={{ display: 'flex', gap: 3, mb: 2.5 }}>
            {[
              { icon: <Public sx={{ fontSize: 16, color: '#6ee7b7' }} />, title: 'Live Heatmaps', desc: 'Real-time geographic visualization' },
              { icon: <TrendingUp sx={{ fontSize: 16, color: '#6ee7b7' }} />, title: 'Smart Detection', desc: 'AI-powered hot zone identification' },
              { icon: <PinDrop sx={{ fontSize: 16, color: '#6ee7b7' }} />, title: 'Multi-Source Data', desc: 'Waze, Google Maps & more' },
            ].map((f, i) => (
              <Box key={i}>
                <Box sx={{ width: 34, height: 34, borderRadius: '8px', bgcolor: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                  {f.icon}
                </Box>
                <Typography sx={{ fontSize: '0.82rem', fontWeight: 600, color: '#f1f5f9', mb: 0.2 }}>{f.title}</Typography>
                <Typography sx={{ fontSize: '0.72rem', color: '#64748b' }}>{f.desc}</Typography>
              </Box>
            ))}
          </Box>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mb: 2 }} />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            {[{ n: '26K+', l: 'Data Points' }, { n: '99.7%', l: 'Uptime' }, { n: '5+', l: 'Hot Zones' }].map((s, i) => (
              <Box key={i} sx={{ display: 'flex', flexDirection: 'column' }}>
                <Typography sx={{ fontSize: '1.6rem', fontWeight: 800, color: 'white' }}>{s.n}</Typography>
                <Typography sx={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500 }}>{s.l}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Right Auth - 40% */}
      <Box sx={{ flex: '0 0 40%', bgcolor: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 4 }}>
        <Paper elevation={0} sx={{ width: '100%', maxWidth: 380, border: '1px solid', borderColor: 'divider', p: 3 }}>
          <Typography sx={{ fontSize: '1.5rem', fontWeight: 600, mb: 0.5 }}>Create account</Typography>
          <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary', mb: 2.5 }}>Sign up to start your journey</Typography>

          {error && <Alert severity="error" sx={{ mb: 2, fontSize: '0.82rem' }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit}>
            <Typography variant="subtitle2" sx={{ mb: 0.8, fontWeight: 600, color: 'text.primary' }}>Full Name</Typography>
            <TextField
              value={name} onChange={(e) => setName(e.target.value)}
              placeholder="John Doe" required
              InputProps={{ startAdornment: <InputAdornment position="start"><AccountCircle sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment> }}
              sx={{ mb: 2 }}
            />

            <Typography variant="subtitle2" sx={{ mb: 0.8, fontWeight: 600, color: 'text.primary' }}>Email Address</Typography>
            <TextField
              value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com" required type="email"
              InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment> }}
              sx={{ mb: 2 }}
            />

            <Typography variant="subtitle2" sx={{ mb: 0.8, fontWeight: 600, color: 'text.primary' }}>Password</Typography>
            <TextField
              value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters" required
              type={showPassword ? 'text' : 'password'}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Lock sx={{ fontSize: 18, color: 'text.secondary' }} /></InputAdornment>,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <VisibilityOff sx={{ fontSize: 18 }} /> : <Visibility sx={{ fontSize: 18 }} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2 }}
            />

            <Typography variant="subtitle2" sx={{ mb: 0.8, fontWeight: 600, color: 'text.primary' }}>Role</Typography>
            <TextField
              select value={role} onChange={(e) => setRole(e.target.value)}
              sx={{ mb: 2.5 }}
            >
              <MenuItem value="user">User</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </TextField>

            <Button fullWidth variant="contained" type="submit" disabled={loading} endIcon={!loading && <ArrowForward />}
              sx={{ py: 1.2, fontSize: '0.88rem' }}>
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </Box>

          <Typography sx={{ textAlign: 'center', mt: 3, mb: 1, fontSize: '0.82rem', color: 'text.secondary' }}>
            Already have an account?{' '}
            <Box component={Link} to="/login" sx={{ color: 'primary.main', fontWeight: 600, textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}>
              Sign in
            </Box>
          </Typography>
        </Paper>
      </Box>
    </Box>
  );
}

function HeroBgCircles() {
  return (
    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}>
      <Box sx={{ position: 'absolute', width: 600, height: 600, top: -150, right: '20%', borderRadius: '50%', border: '1px solid rgba(16,185,129,0.08)', background: 'radial-gradient(circle, rgba(16,185,129,0.05) 0%, transparent 70%)' }} />
      <Box sx={{ position: 'absolute', width: 400, height: 400, bottom: -100, left: -100, borderRadius: '50%', border: '1px solid rgba(59,130,246,0.08)', background: 'radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%)' }} />
      <Box sx={{ position: 'absolute', width: 300, height: 300, top: '40%', left: '35%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.04) 0%, transparent 70%)' }} />
    </Box>
  );
}
