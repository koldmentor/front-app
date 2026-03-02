import { Injectable, signal, inject } from '@angular/core';
import { GPSPosition } from '../../../core/models/location.model';
import { GpsService } from '../../../shared/services/gps.service';
import { environment } from '../../../../environments/environment';
import { MOCK_GPS_RUTA } from '../../../mocks/data/mock-gps-positions.data';

@Injectable({ providedIn: 'root' })
export class GpsTrackerService {
  private readonly gpsService = inject(GpsService);

  private readonly _isTracking = signal(false);
  private readonly _currentPosition = signal<GPSPosition | null>(null);
  private readonly _error = signal<string | null>(null);

  private watchId: number | null = null;
  private sendInterval: ReturnType<typeof setInterval> | null = null;
  private mockIndex = 0;

  readonly isTracking = this._isTracking.asReadonly();
  readonly currentPosition = this._currentPosition.asReadonly();
  readonly error = this._error.asReadonly();

  startTracking(): void {
    if (this._isTracking()) return;

    this._isTracking.set(true);
    this._error.set(null);

    if (environment.useMocks) {
      this.startMockTracking();
      return;
    }

    if (!this.gpsService.supported()) {
      this._error.set('GPS no soportado en este dispositivo');
      this._isTracking.set(false);
      return;
    }

    this.watchId = this.gpsService.watchPosition(
      (pos) => this._currentPosition.set(pos),
      (err) => this._error.set(`Error GPS: ${err.message}`),
    );

    this.sendInterval = setInterval(() => {
      this.sendPosition();
    }, environment.gps.updateIntervalMs);
  }

  stopTracking(): void {
    this._isTracking.set(false);

    if (this.watchId !== null) {
      this.gpsService.clearWatch(this.watchId);
      this.watchId = null;
    }

    if (this.sendInterval) {
      clearInterval(this.sendInterval);
      this.sendInterval = null;
    }
  }

  private startMockTracking(): void {
    this._currentPosition.set(MOCK_GPS_RUTA[0]);

    this.sendInterval = setInterval(() => {
      this.mockIndex = (this.mockIndex + 1) % MOCK_GPS_RUTA.length;
      this._currentPosition.set({
        ...MOCK_GPS_RUTA[this.mockIndex],
        timestamp: Date.now(),
      });
    }, 5000); // Simular movimiento cada 5s
  }

  private async sendPosition(): Promise<void> {
    const pos = this._currentPosition();
    if (!pos) return;
    // En el futuro: POST al backend
    console.log('GPS position sent:', pos);
  }
}
