import { createContext, useContext, useState, useEffect } from 'react';

const INITIAL_PROXIES = [
  { id: 1, ip: '192.168.12.45', port: 8080, location: 'US - New York', status: 'active', responseTime: '120ms', lastRotated: '5 min ago' },
  { id: 2, ip: '10.0.45.128', port: 3128, location: 'UK - London', status: 'active', responseTime: '85ms', lastRotated: '12 min ago' },
  { id: 3, ip: '172.16.88.201', port: 8080, location: 'India - Mumbai', status: 'rotating', responseTime: '210ms', lastRotated: '1 min ago' },
  { id: 4, ip: '203.45.67.89', port: 8888, location: 'Germany - Frankfurt', status: 'active', responseTime: '95ms', lastRotated: '20 min ago' },
  { id: 5, ip: '156.78.34.112', port: 3128, location: 'US - California', status: 'inactive', responseTime: '—', lastRotated: '2 hr ago' },
  { id: 6, ip: '91.203.45.67', port: 8080, location: 'India - Delhi', status: 'active', responseTime: '190ms', lastRotated: '8 min ago' },
  { id: 7, ip: '45.123.78.90', port: 3128, location: 'Japan - Tokyo', status: 'active', responseTime: '65ms', lastRotated: '15 min ago' },
  { id: 8, ip: '78.56.123.45', port: 8888, location: 'India - Bangalore', status: 'rotating', responseTime: '175ms', lastRotated: '30 sec ago' },
  { id: 9, ip: '112.34.56.78', port: 8080, location: 'Singapore', status: 'active', responseTime: '110ms', lastRotated: '25 min ago' },
  { id: 10, ip: '34.89.123.67', port: 3128, location: 'US - Texas', status: 'inactive', responseTime: '—', lastRotated: '5 hr ago' },
  { id: 11, ip: '67.45.89.123', port: 8080, location: 'UK - Manchester', status: 'active', responseTime: '92ms', lastRotated: '10 min ago' },
  { id: 12, ip: '189.34.67.45', port: 8888, location: 'Germany - Berlin', status: 'rotating', responseTime: '145ms', lastRotated: '2 min ago' },
];

const ProxyContext = createContext(null);

export function ProxyProvider({ children }) {
  const [proxies, setProxies] = useState(() => {
    const stored = localStorage.getItem('geo_proxies');
    return stored ? JSON.parse(stored) : INITIAL_PROXIES;
  });

  useEffect(() => {
    localStorage.setItem('geo_proxies', JSON.stringify(proxies));
  }, [proxies]);

  const addProxy = (proxy) => {
    setProxies(prev => [...prev, { ...proxy, id: Date.now() }]);
  };

  const deleteProxy = (id) => {
    setProxies(prev => prev.filter(p => p.id !== id));
  };

  const toggleProxy = (id) => {
    setProxies(prev => prev.map(p => {
      if (p.id !== id) return p;
      const newStatus = p.status === 'active' ? 'inactive' : 'active';
      return { ...p, status: newStatus, responseTime: newStatus === 'inactive' ? '—' : `${Math.floor(Math.random()*200)+50}ms` };
    }));
  };

  const deleteProxyBySource = (sourceName) => {
    setProxies(prev => prev.filter(p => p.sourceName !== sourceName));
  };

  const toggleProxyBySource = (sourceName, newStatus) => {
    setProxies(prev => prev.map(p => {
      if (p.sourceName !== sourceName) return p;
      return { ...p, status: newStatus, responseTime: newStatus === 'inactive' ? '—' : `${Math.floor(Math.random()*200)+50}ms` };
    }));
  };

  const activeCount = proxies.filter(p => p.status === 'active').length;
  const inactiveCount = proxies.filter(p => p.status === 'inactive').length;
  const rotatingCount = proxies.filter(p => p.status === 'rotating').length;

  return (
    <ProxyContext.Provider value={{ proxies, addProxy, deleteProxy, toggleProxy, deleteProxyBySource, toggleProxyBySource, activeCount, inactiveCount, rotatingCount }}>
      {children}
    </ProxyContext.Provider>
  );
}

export const useProxy = () => useContext(ProxyContext);
