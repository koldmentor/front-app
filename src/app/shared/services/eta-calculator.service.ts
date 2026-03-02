import { Injectable } from '@angular/core';
import { GPSPosition, ETAEstimado } from '../../core/models/location.model';

@Injectable({ providedIn: 'root' })
export class EtaCalculatorService {
  private readonly VELOCIDAD_PROMEDIO_KMH = 25; // Velocidad promedio urbana en km/h

  calcularETA(conductorPos: GPSPosition, destinoLat: number, destinoLng: number): ETAEstimado {
    const distanciaKm = this.calcularDistancia(
      conductorPos.latitud,
      conductorPos.longitud,
      destinoLat,
      destinoLng,
    );

    const tiempoMinutos = (distanciaKm / this.VELOCIDAD_PROMEDIO_KMH) * 60;
    const margen = Math.max(tiempoMinutos * 0.3, 5); // 30% de margen, minimo 5 min

    const ahora = new Date();
    const horaDesde = new Date(ahora.getTime() + tiempoMinutos * 60000);
    const horaHasta = new Date(ahora.getTime() + (tiempoMinutos + margen) * 60000);

    return {
      hora_desde: horaDesde,
      hora_hasta: horaHasta,
      distancia_km: Math.round(distanciaKm * 100) / 100,
      posicion_conductor: conductorPos,
    };
  }

  calcularDistancia(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
