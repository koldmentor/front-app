export const environment = {
  production: false,
  useMocks: true,
  apiBaseUrl: 'http://localhost:3000/api',
  gps: {
    updateIntervalMs: 30000,
    highAccuracy: true,
  },
  polling: {
    trackingIntervalMs: 30000,
    adminRefreshIntervalMs: 15000,
  },
};
