// Run this in browser console or import it to reset all data
const keys = [
  'geo_user', 'geo_users', 'geo_sources', 'geo_hotzones', 
  'geo_proxies', 'geo_workers', 'geo_workers_version',
  'geo_jobs', 'geo_alerts', 'geo_services'
];
keys.forEach(k => localStorage.removeItem(k));
console.log('All data reset! Refresh the page.');
