import { Injectable, signal, computed } from '@angular/core';
import { GPSPosition } from '../../../core/models/location.model';
import { PedidoDetalle } from '../../../core/models/delivery.model';
import { Conductor } from '../../../core/models/user.model';
import { environment } from '../../../../environments/environment';
import { MOCK_CONDUCTORES } from '../../../mocks/data/mock-drivers.data';
import { MOCK_PEDIDOS } from '../../../mocks/data/mock-deliveries.data';
import { MOCK_CONDUCTOR_POSITIONS } from '../../../mocks/data/mock-gps-positions.data';

export interface ConductorActivo {
  conductor: Conductor;
  position: GPSPosition;
  paradasPendientes: number;
  paradasCompletadas: number;
}

export interface AlertaANS {
  id_pedido: number;
  cliente_nombre: string;
  fecha_limite: string;
  horas_retraso: number;
}

@Injectable({ providedIn: 'root' })
export class AdminDashboardService {
  private readonly _conductoresActivos = signal<ConductorActivo[]>([]);
  private readonly _pedidos = signal<PedidoDetalle[]>([]);
  private readonly _alertasANS = signal<AlertaANS[]>([]);
  private readonly _isLoading = signal(false);

  readonly conductoresActivos = this._conductoresActivos.asReadonly();
  readonly pedidos = this._pedidos.asReadonly();
  readonly alertasANS = this._alertasANS.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();

  readonly totalPedidos = computed(() => this._pedidos().length);
  readonly pedidosEnTransito = computed(
    () => this._pedidos().filter((p) => p.estado_actual === 'en_transito').length,
  );
  readonly pedidosEntregados = computed(
    () => this._pedidos().filter((p) => p.estado_actual === 'entregado').length,
  );
  readonly tieneAlertas = computed(() => this._alertasANS().length > 0);

  async loadDashboard(): Promise<void> {
    this._isLoading.set(true);
    try {
      if (environment.useMocks) {
        await this.delay(500);

        const activos: ConductorActivo[] = MOCK_CONDUCTORES.map((c) => {
          const pos = MOCK_CONDUCTOR_POSITIONS.find((p) => p.conductorId === c.id_conductor);
          return {
            conductor: c,
            position: pos?.position ?? { latitud: 6.2442, longitud: -75.5812, precision: 10, timestamp: Date.now() },
            paradasPendientes: 3,
            paradasCompletadas: 2,
          };
        });

        this._conductoresActivos.set(activos);
        this._pedidos.set(MOCK_PEDIDOS);

        // Simular alerta ANS para pedido 2 (lleva mucho tiempo en bodega)
        this._alertasANS.set([
          {
            id_pedido: 2,
            cliente_nombre: 'Carlos Gomez Rios',
            fecha_limite: '2026-02-27T10:00:00',
            horas_retraso: 2,
          },
        ]);
      }
    } finally {
      this._isLoading.set(false);
    }
  }

  async refreshPositions(): Promise<void> {
    if (environment.useMocks) {
      // Simular leve movimiento
      this._conductoresActivos.update((activos) =>
        activos.map((a) => ({
          ...a,
          position: {
            ...a.position,
            latitud: a.position.latitud + (Math.random() - 0.5) * 0.001,
            longitud: a.position.longitud + (Math.random() - 0.5) * 0.001,
            timestamp: Date.now(),
          },
        })),
      );
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
