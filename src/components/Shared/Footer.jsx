import { MapPin, Globe, Activity, Shield, Mail, Phone, MapPinned } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-col footer-about">
            <div className="footer-brand">
              <div className="footer-logo">
                <MapPin size={18} />
              </div>
              <span>GeoHeatmap <span className="footer-pro">Pro</span></span>
            </div>
            <p className="footer-desc">
              Advanced geo-spatial analytics platform for real-time hot zone detection, monitoring, and visualization powered by multi-source data.
            </p>
            <div className="footer-contact">
              <a href="mailto:support@geoheatmap.com"><Mail size={14} /> support@geoheatmap.com</a>
              <a href="tel:+919876543210"><Phone size={14} /> +91 98765 43210</a>
              <span><MapPinned size={14} /> Ahmedabad, Gujarat, India</span>
            </div>
          </div>

          <div className="footer-col">
            <h4>Platform</h4>
            <ul>
              <li><Link to="/overview">Overview Dashboard</Link></li>
              <li><Link to="/scraping">Data Scraping</Link></li>
              <li><Link to="/hotzones">Hot Zone Detection</Link></li>
              <li><Link to="/heatmap">Live Heatmap</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Data Sources</h4>
            <ul>
              <li><span>Waze Reports</span></li>
              <li><span>Google Maps Alerts</span></li>
              <li><span>Twitter/X Feed</span></li>
              <li><span>Weather API</span></li>
              <li><span>Police Reports</span></li>
              <li><span>CCTV Analytics</span></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Features</h4>
            <ul>
              <li><span><Globe size={13} /> Real-time Monitoring</span></li>
              <li><span><Activity size={13} /> AI-Powered Detection</span></li>
              <li><span><Shield size={13} /> Secure Infrastructure</span></li>
              <li><span><MapPin size={13} /> Multi-Source Data</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-stats">
          <div className="footer-stat-item">
            <strong>26,650+</strong>
            <span>Data Points</span>
          </div>
          <div className="footer-stat-divider" />
          <div className="footer-stat-item">
            <strong>13</strong>
            <span>Hot Zones Tracked</span>
          </div>
          <div className="footer-stat-divider" />
          <div className="footer-stat-item">
            <strong>8</strong>
            <span>Data Sources</span>
          </div>
          <div className="footer-stat-divider" />
          <div className="footer-stat-item">
            <strong>99.7%</strong>
            <span>System Uptime</span>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} GeoHeatmap Pro. All rights reserved.</p>
          <div className="footer-bottom-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Documentation</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
