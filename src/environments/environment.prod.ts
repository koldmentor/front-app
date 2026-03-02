export const environment = {
  production: true,
  useMocks: false,
  apiBaseUrl: 'https://api.rutadelaconfianza.com',
  gps: {
    updateIntervalMs: 30000,
    highAccuracy: true,
  },
  polling: {
    trackingIntervalMs: 30000,
    adminRefreshIntervalMs: 15000,
  },
};
