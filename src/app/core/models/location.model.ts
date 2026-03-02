export interface GPSPosition {
  latitud: number;
  longitud: number;
  precision: number;
  timestamp: number;
}

export interface ETAEstimado {
  hora_desde: Date;
  hora_hasta: Date;
  distancia_km: number;
  posicion_conductor: GPSPosition;
}
