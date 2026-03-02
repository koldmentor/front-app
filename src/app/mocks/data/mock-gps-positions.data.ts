import { GPSPosition } from '../../core/models/location.model';

// Simulacion de ruta del conductor 1 en Monteria (zona Alamedas)
export const MOCK_GPS_RUTA: GPSPosition[] = [
  { latitud: 8.7580, longitud: -75.8780, precision: 10, timestamp: Date.now() },
  { latitud: 8.7595, longitud: -75.8770, precision: 8, timestamp: Date.now() + 30000 },
  { latitud: 8.7610, longitud: -75.8758, precision: 12, timestamp: Date.now() + 60000 },
  { latitud: 8.7620, longitud: -75.8748, precision: 9, timestamp: Date.now() + 90000 },
  { latitud: 8.7631, longitud: -75.8734, precision: 10, timestamp: Date.now() + 120000 },
  { latitud: 8.7645, longitud: -75.8720, precision: 8, timestamp: Date.now() + 150000 },
  { latitud: 8.7658, longitud: -75.8710, precision: 10, timestamp: Date.now() + 180000 },
];

// Posiciones actuales de los conductores en el piloto
export const MOCK_CONDUCTOR_POSITIONS: { conductorId: number; position: GPSPosition }[] = [
  {
    conductorId: 1,
    position: { latitud: 8.7631, longitud: -75.8734, precision: 10, timestamp: Date.now() },
  },
  {
    conductorId: 2,
    position: { latitud: 8.7520, longitud: -75.8850, precision: 15, timestamp: Date.now() },
  },
];
