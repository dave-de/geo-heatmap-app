import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';

const SEVERITY_COLORS = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#10b981',
};

export default function HeatmapView({ hotzones }) {
  return (
    <MapContainer
      center={[22.3, 72.0]}
      zoom={7}
      style={{ height: '520px', width: '100%', borderRadius: '0 0 16px 16px' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />
      {hotzones.map((zone) => (
        <CircleMarker
          key={zone.id}
          center={[zone.lat, zone.lng]}
          radius={zone.incidents / 2}
          fillColor={SEVERITY_COLORS[zone.severity]}
          color={SEVERITY_COLORS[zone.severity]}
          weight={2}
          opacity={0.9}
          fillOpacity={0.35}
        >
          <Popup>
            <div style={{ fontFamily: 'Inter, sans-serif', padding: '4px' }}>
              <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '6px' }}>{zone.name}</div>
              <div style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.8 }}>
                <div>Severity: <span style={{ fontWeight: 600, color: SEVERITY_COLORS[zone.severity] }}>{zone.severity}</span></div>
                <div>Incidents: <strong style={{ color: '#0f172a' }}>{zone.incidents}</strong></div>
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
