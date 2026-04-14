import { createContext, useContext, useState, useEffect } from 'react';

const INITIAL_HOTZONES = [
  { id: 1, name: 'Ahmedabad SG Highway', lat: 23.0225, lng: 72.5714, severity: 'high', incidents: 47 },
  { id: 2, name: 'Surat Ring Road', lat: 21.1702, lng: 72.8311, severity: 'high', incidents: 38 },
  { id: 3, name: 'Vadodara Express', lat: 22.3072, lng: 73.1812, severity: 'medium', incidents: 22 },
  { id: 4, name: 'Rajkot Highway', lat: 22.3039, lng: 70.8022, severity: 'medium', incidents: 18 },
  { id: 5, name: 'Gandhinagar Circle', lat: 23.2156, lng: 72.6369, severity: 'low', incidents: 9 },
  { id: 6, name: 'Mumbai Western Express', lat: 19.1286, lng: 72.8656, severity: 'high', incidents: 53 },
  { id: 7, name: 'Pune-Mumbai Expressway', lat: 18.7546, lng: 73.3726, severity: 'high', incidents: 41 },
  { id: 8, name: 'Anand-Nadiad Highway', lat: 22.5645, lng: 72.9289, severity: 'medium', incidents: 26 },
  { id: 9, name: 'Bharuch NH8', lat: 21.6944, lng: 72.9963, severity: 'medium', incidents: 19 },
  { id: 10, name: 'Mehsana Circle', lat: 23.5880, lng: 72.3693, severity: 'low', incidents: 12 },
  { id: 11, name: 'Junagadh Road', lat: 21.5222, lng: 70.4579, severity: 'low', incidents: 8 },
  { id: 12, name: 'Bhavnagar Highway', lat: 21.7645, lng: 72.1519, severity: 'medium', incidents: 21 },
  { id: 13, name: 'Morbi Bridge Road', lat: 22.8173, lng: 70.8370, severity: 'high', incidents: 35 },
];

const HotZonesContext = createContext(null);

export function HotZonesProvider({ children }) {
  const [zones, setZones] = useState(() => {
    const stored = localStorage.getItem('geo_hotzones');
    return stored ? JSON.parse(stored) : INITIAL_HOTZONES;
  });

  useEffect(() => {
    localStorage.setItem('geo_hotzones', JSON.stringify(zones));
  }, [zones]);

  const addZone = (zone) => {
    setZones(prev => [...prev, { ...zone, id: Date.now() }]);
  };

  const updateZone = (id, data) => {
    setZones(prev => prev.map(z => z.id === id ? { ...z, ...data } : z));
  };

  const deleteZone = (id) => {
    setZones(prev => prev.filter(z => z.id !== id));
  };

  return (
    <HotZonesContext.Provider value={{ zones, addZone, updateZone, deleteZone }}>
      {children}
    </HotZonesContext.Provider>
  );
}

export const useHotZones = () => useContext(HotZonesContext);
