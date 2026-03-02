import { Injectable, signal } from '@angular/core';
import { GPSPosition } from '../../core/models/location.model';

@Injectable({ providedIn: 'root' })
export class GpsService {
  private readonly _supported = signal('geolocation' in navigator);
  readonly supported = this._supported.asReadonly();

  getCurrentPosition(): Promise<GPSPosition> {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            latitud: pos.coords.latitude,
            longitud: pos.coords.longitude,
            precision: pos.coords.accuracy,
            timestamp: pos.timestamp,
          }),
        reject,
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
      );
    });
  }

  watchPosition(
    callback: (pos: GPSPosition) => void,
    errorCallback?: (err: GeolocationPositionError) => void,
  ): number {
    return navigator.geolocation.watchPosition(
      (pos) =>
        callback({
          latitud: pos.coords.latitude,
          longitud: pos.coords.longitude,
          precision: pos.coords.accuracy,
          timestamp: pos.timestamp,
        }),
      errorCallback,
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 },
    );
  }

  clearWatch(watchId: number): void {
    navigator.geolocation.clearWatch(watchId);
  }
}
