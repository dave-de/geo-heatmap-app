import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { MapPin, LogOut, Shield, BarChart3, Database, Flame, Wifi } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/overview', label: 'Overview', icon: BarChart3 },
  { path: '/scraping', label: 'Scraping', icon: Database },
  { path: '/hotzones', label: 'Hot Zones', icon: Flame },
  { path: '/heatmap', label: 'Heatmap', icon: Wifi },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <div className="brand-icon">
            <MapPin size={20} />
          </div>
          <span className="brand-text">GeoHeatmap</span>
          <span className="brand-badge">Pro</span>
        </Link>

        {user && (
          <div className="navbar-tabs">
            {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`nav-tab ${location.pathname === path ? 'active' : ''}`}
              >
                <Icon size={15} />
                {label}
              </Link>
            ))}
          </div>
        )}

        <div className="navbar-links">
          {user ? (
            <>
              <button className="btn-logout" onClick={handleLogout}>
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Sign In
              </Link>
              <Link to="/signup" className="nav-btn-primary">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
