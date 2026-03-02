import { Injectable, signal, computed } from '@angular/core';
import { Parada, NovedadRazon } from '../../../core/models/delivery.model';
import { environment } from '../../../../environments/environment';
import { MOCK_PARADAS_CONDUCTOR_1 } from '../../../mocks/data/mock-routes.data';

@Injectable({ providedIn: 'root' })
export class DriverRouteService {
  private readonly _paradas = signal<Parada[]>([]);
  private readonly _rutaActiva = signal(false);
  private readonly _isLoading = signal(false);

  readonly paradas = this._paradas.asReadonly();
  readonly rutaActiva = this._rutaActiva.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  readonly paradasPendientes = computed(() => this._paradas().filter((p) => p.estado === 'pendiente'));

  readonly paradasCompletadas = computed(
    () => this._paradas().filter((p) => p.estado !== 'pendiente'),
  );

  readonly progreso = computed(() => {
    const all = this._paradas();
    if (all.length === 0) return 0;
    return Math.round((this.paradasCompletadas().length / all.length) * 100);
  });

  readonly siguienteParada = computed(() =>
    this._paradas().find((p) => p.estado === 'pendiente'),
  );

  async loadRoute(): Promise<void> {
    this._isLoading.set(true);
    try {
      if (environment.useMocks) {
        await this.delay(500);
        this._paradas.set([...MOCK_PARADAS_CONDUCTOR_1]);
      }
    } finally {
      this._isLoading.set(false);
    }
  }

  startRoute(): void {
    this._rutaActiva.set(true);
  }

  stopRoute(): void {
    this._rutaActiva.set(false);
  }

  getParada(stopId: string): Parada | undefined {
    return this._paradas().find((p) => p.id === stopId);
  }

  async markDelivered(stopId: string, _photoBlob: Blob): Promise<void> {
    this._paradas.update((paradas) =>
      paradas.map((p) =>
        p.id === stopId
          ? {
              ...p,
              estado: 'entregado' as const,
              resultado: {
                tipo: 'entregado' as const,
                timestamp: new Date().toISOString(),
                foto_url: 'uploaded-photo.jpg',
              },
            }
          : p,
      ),
    );
  }

  async markNovelty(stopId: string, razon: NovedadRazon, notas: string): Promise<void> {
    this._paradas.update((paradas) =>
      paradas.map((p) =>
        p.id === stopId
          ? {
              ...p,
              estado: 'novedad' as const,
              resultado: {
                tipo: 'novedad' as const,
                timestamp: new Date().toISOString(),
                novedad_razon: razon,
                novedad_notas: notas,
              },
            }
          : p,
      ),
    );
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
