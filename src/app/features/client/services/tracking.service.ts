import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { PedidoDetalle, EstadoPedido } from '../../../core/models/delivery.model';
import { GPSPosition } from '../../../core/models/location.model';
import { EtaCalculatorService } from '../../../shared/services/eta-calculator.service';
import { environment } from '../../../../environments/environment';
import { MOCK_PEDIDOS } from '../../../mocks/data/mock-deliveries.data';

export interface ParadaConductor {
  orden: number;
  guia: string;
  cliente: string;
  direccion: string;
  estado: 'entregado' | 'en_camino' | 'pendiente';
  horaEstimada: Date;
  horaEntrega?: Date;
  esPedidoActual: boolean;
}

export type TipoEvento = 'entrega_exitosa' | 'novedad' | 'inicio_ruta' | 'en_camino';

export interface EventoRuta {
  id: number;
  fecha: Date;
  tipo: TipoEvento;
  descripcion: string;
  posicionCola: number;
  totalParadas: number;
  guia: string;
  esPedidoActual: boolean;
}

@Injectable({ providedIn: 'root' })
export class TrackingService {
  private readonly http = inject(HttpClient);
  private readonly etaCalculator = inject(EtaCalculatorService);

  private readonly _pedido = signal<PedidoDetalle | null>(null);
  private readonly _conductorPosition = signal<GPSPosition | null>(null);
  private readonly _etaDesde = signal<Date | null>(null);
  private readonly _etaHasta = signal<Date | null>(null);
  private readonly _isLoading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _conductorRoute = signal<ParadaConductor[]>([]);
  private readonly _routeEvents = signal<EventoRuta[]>([]);
  private eventIdCounter = 0;

  private pollingInterval: ReturnType<typeof setInterval> | null = null;

  // Simulation state: conductor moves toward client
  private simLat = 0;
  private simLng = 0;
  private simProgress = 0; // 0 to 1
  private simStartLat = 0;
  private simStartLng = 0;

  readonly pedido = this._pedido.asReadonly();
  readonly conductorPosition = this._conductorPosition.asReadonly();
  readonly etaDesde = this._etaDesde.asReadonly();
  readonly etaHasta = this._etaHasta.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly conductorRoute = this._conductorRoute.asReadonly();
  readonly routeEvents = this._routeEvents.asReadonly();

  readonly estadoLabel = computed(() => {
    const p = this._pedido();
    if (!p) return '';
    const labels: Record<EstadoPedido, string> = {
      pendiente: 'Pendiente',
      en_bodega: 'En Bodega',
      en_transito: 'En Ruta',
      entregado: 'Entregado',
      novedad: 'Novedad',
    };
    return labels[p.estado_actual];
  });

  getClientOrders(userId: string): PedidoDetalle[] {
    return MOCK_PEDIDOS.filter((p) => p.id_usuario === Number(userId));
  }

  getConductorQueue(pedidoId: number): {
    posicionPedido: number;
    pedidoEnCurso: number;
    totalParadas: number;
    promedioMinutos: number;
    etaMinutos: number;
  } | null {
    const route = this._conductorRoute();
    if (route.length === 0) return null;

    const miPedido = route.find((p) => p.esPedidoActual);
    const enCurso = route.find((p) => p.estado === 'en_camino');
    const entregados = route.filter((p) => p.estado === 'entregado' && p.horaEntrega);

    // Calcular promedio de minutos por entrega basado en entregas completadas
    let promedioMinutos = 12; // default
    if (entregados.length >= 2) {
      const tiempos: number[] = [];
      for (let i = 1; i < entregados.length; i++) {
        const diff = entregados[i].horaEntrega!.getTime() - entregados[i - 1].horaEntrega!.getTime();
        tiempos.push(diff / 60000);
      }
      promedioMinutos = Math.round(tiempos.reduce((a, b) => a + b, 0) / tiempos.length);
    }

    const posicionPedido = miPedido ? miPedido.orden : route.length;
    const pedidoEnCurso = enCurso ? enCurso.orden : entregados.length + 1;
    const paradasRestantes = posicionPedido - pedidoEnCurso;
    const etaMinutos = Math.max(0, paradasRestantes * promedioMinutos);

    return {
      posicionPedido,
      pedidoEnCurso,
      totalParadas: route.length,
      promedioMinutos,
      etaMinutos,
    };
  }

  async loadTracking(idPedido: string): Promise<void> {
    this._isLoading.set(true);
    this._error.set(null);

    try {
      if (environment.useMocks) {
        await this.delay(600);
        const pedido = MOCK_PEDIDOS.find((p) => p.id_pedido === Number(idPedido));
        if (!pedido) {
          this._error.set('Pedido no encontrado');
          return;
        }
        this._pedido.set(pedido);

        if (pedido.estado_actual === 'en_transito') {
          this.initSimulation(pedido);
        }
      } else {
        const pedido = await firstValueFrom(
          this.http.get<PedidoDetalle>(`${environment.apiBaseUrl}/tracking/${idPedido}`),
        );
        this._pedido.set(pedido);
      }
    } catch {
      this._error.set('Error al cargar el seguimiento');
    } finally {
      this._isLoading.set(false);
    }
  }

  startPolling(idPedido: string): void {
    this.stopPolling();
    // Update every 3 seconds for smooth movement
    const interval = environment.useMocks ? 3000 : environment.polling.trackingIntervalMs;
    this.pollingInterval = setInterval(() => {
      if (environment.useMocks) {
        this.simulateGpsUpdate();
      } else {
        this.loadTracking(idPedido);
      }
    }, interval);
  }

  stopPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  private initSimulation(pedido: PedidoDetalle): void {
    const destLat = pedido.cliente_latitud ?? 0;
    const destLng = pedido.cliente_longitud ?? 0;

    const offsetLat = (Math.random() * 0.007 + 0.008) * (Math.random() > 0.5 ? 1 : -1);
    const offsetLng = (Math.random() * 0.007 + 0.008) * (Math.random() > 0.5 ? 1 : -1);

    this.simStartLat = destLat + offsetLat;
    this.simStartLng = destLng + offsetLng;
    this.simLat = this.simStartLat;
    this.simLng = this.simStartLng;
    this.simProgress = 0;

    const pos: GPSPosition = {
      latitud: this.simLat,
      longitud: this.simLng,
      precision: 10,
      timestamp: Date.now(),
    };
    this._conductorPosition.set(pos);
    this.calcularETA(pos, pedido);
    this.initConductorRoute(pedido);
  }

  private initConductorRoute(pedido: PedidoDetalle): void {
    const NOMBRES = [
      'Laura Gomez', 'Carlos Mendez', 'Ana Ruiz', 'Pedro Diaz',
      'Sofia Herrera', 'Diego Castro', 'Valentina Rios', 'Andres Mora',
      'Camila Ortiz', 'Felipe Vargas', 'Isabella Rojas', 'Santiago Luna',
      'Mariana Torres', 'Juan David Lopez', 'Daniela Pena',
    ];
    const BARRIOS = [
      'Barrio La Castellana', 'Barrio El Recreo', 'Barrio Mocare', 'Barrio P-5',
      'Barrio La Granja', 'Barrio Rancho Grande', 'Barrio Buenavista', 'Barrio El Dorado',
      'Barrio Villa Cielo', 'Barrio Cantaclaro', 'Barrio La Pradera', 'Barrio Los Alcazares',
      'Barrio Alamedas', 'Centro', 'Barrio El Edén',
    ];

    const totalParadas = Math.floor(Math.random() * 6) + 10; // 10-15
    const posicionActual = Math.floor(Math.random() * (totalParadas - 2)) + 3; // 3 to totalParadas-1
    const now = new Date();
    const baseTime = new Date(now.getTime() - posicionActual * 12 * 60000); // ~12 min per delivery before
    const completedCount = Math.floor(Math.random() * 3) + 2; // 2-4 already delivered

    const paradas: ParadaConductor[] = [];
    const usedNames = new Set<string>();
    const usedBarrios = new Set<string>();

    for (let i = 0; i < totalParadas; i++) {
      const esPedidoActual = i === posicionActual;
      const horaEstimada = new Date(baseTime.getTime() + i * 12 * 60000);

      let nombre: string;
      if (esPedidoActual) {
        nombre = pedido.cliente_nombre;
      } else {
        do {
          nombre = NOMBRES[Math.floor(Math.random() * NOMBRES.length)];
        } while (usedNames.has(nombre));
        usedNames.add(nombre);
      }

      let barrio: string;
      if (esPedidoActual) {
        barrio = pedido.cliente_direccion;
      } else {
        do {
          barrio = BARRIOS[Math.floor(Math.random() * BARRIOS.length)];
        } while (usedBarrios.has(barrio));
        usedBarrios.add(barrio);
      }

      let estado: ParadaConductor['estado'];
      let horaEntrega: Date | undefined;
      if (i < completedCount) {
        estado = 'entregado';
        const variacion = Math.floor(Math.random() * 5) - 2; // -2 to +2 min
        horaEntrega = new Date(horaEstimada.getTime() + variacion * 60000);
      } else if (i === completedCount) {
        estado = 'en_camino';
      } else {
        estado = 'pendiente';
      }

      const rawId = esPedidoActual
        ? String(pedido.id_pedido).padStart(10, '0')
        : String(Math.floor(Math.random() * 10000000000)).padStart(10, '0');
      const guia = `${rawId.slice(0, 3)}-${rawId.slice(3, 6)}-${rawId.slice(6)}`;

      paradas.push({
        orden: i + 1,
        guia,
        cliente: nombre,
        direccion: barrio,
        estado,
        horaEstimada,
        horaEntrega,
        esPedidoActual,
      });
    }

    this._conductorRoute.set(paradas);
    this.generateInitialEvents(paradas);
  }

  private generateInitialEvents(paradas: ParadaConductor[]): void {
    this.eventIdCounter = 0;
    const events: EventoRuta[] = [];
    const total = paradas.length;

    // Evento de inicio de ruta
    const primeraParada = paradas[0];
    events.push({
      id: ++this.eventIdCounter,
      fecha: new Date(primeraParada.horaEstimada.getTime() - 10 * 60000),
      tipo: 'inicio_ruta',
      descripcion: `Repartidor inicio ruta con ${total} entregas programadas`,
      posicionCola: 1,
      totalParadas: total,
      guia: primeraParada.guia,
      esPedidoActual: primeraParada.esPedidoActual,
    });

    const NOVEDADES_MOCK = [
      'Cliente no se encontraba en el domicilio, se reprogramara entrega',
      'Direccion erronea, se contacto al cliente para verificar',
      'Acceso restringido en la zona, se espero 15 min para ingresar',
      'Paquete presentaba daño visible, se reporto al area de calidad',
      'Vehiculo presento falla mecanica, retraso de 20 min en la ruta',
      'Lluvia fuerte en la zona, retraso por condiciones climaticas',
      'Trafico pesado en via principal, desvio por ruta alterna',
    ];

    for (const parada of paradas) {
      if (parada.estado === 'entregado' && parada.horaEntrega) {
        // ~25% de las entregas completadas tienen una novedad previa
        if (Math.random() < 0.25) {
          const novedadDesc = NOVEDADES_MOCK[Math.floor(Math.random() * NOVEDADES_MOCK.length)];
          const minutosAntes = Math.floor(Math.random() * 8) + 3;
          events.push({
            id: ++this.eventIdCounter,
            fecha: new Date(parada.horaEntrega.getTime() - minutosAntes * 60000),
            tipo: 'novedad',
            descripcion: `Entrega #${parada.orden}: ${novedadDesc}`,
            posicionCola: parada.orden,
            totalParadas: total,
            guia: parada.guia,
            esPedidoActual: parada.esPedidoActual,
          });
        }

        events.push({
          id: ++this.eventIdCounter,
          fecha: parada.horaEntrega,
          tipo: 'entrega_exitosa',
          descripcion: `Entrega #${parada.orden} completada exitosamente`,
          posicionCola: parada.orden,
          totalParadas: total,
          guia: parada.guia,
          esPedidoActual: parada.esPedidoActual,
        });
      } else if (parada.estado === 'en_camino') {
        events.push({
          id: ++this.eventIdCounter,
          fecha: new Date(),
          tipo: 'en_camino',
          descripcion: `Repartidor en camino a entrega #${parada.orden}`,
          posicionCola: parada.orden,
          totalParadas: total,
          guia: parada.guia,
          esPedidoActual: parada.esPedidoActual,
        });
      }
    }

    events.sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
    this._routeEvents.set(events);
  }

  private readonly NOVEDADES_DINAMICAS = [
    'Cliente no se encontraba en el domicilio, se reprogramara entrega',
    'Direccion erronea, se contacto al cliente para verificar',
    'Acceso restringido en la zona, se espero 15 min para ingresar',
    'Paquete presentaba daño visible, se reporto al area de calidad',
    'Trafico pesado en via principal, desvio por ruta alterna',
    'Lluvia fuerte en la zona, retraso por condiciones climaticas',
    'Porteria del conjunto no permitia ingreso, se espero autorizacion',
  ];

  private advanceConductorRoute(): void {
    const route = this._conductorRoute();
    if (route.length === 0) return;

    const enCamino = route.findIndex((p) => p.estado === 'en_camino');
    if (enCamino === -1) return;

    // ~20% chance per tick (every 3s) to complete the current delivery
    if (Math.random() > 0.2) return;

    const paradaCompletada = route[enCamino];
    const now = new Date();
    const total = route.length;
    const newEvents = [...this._routeEvents()];

    // ~30% chance de novedad antes de completar
    if (Math.random() < 0.3) {
      const novedadDesc = this.NOVEDADES_DINAMICAS[Math.floor(Math.random() * this.NOVEDADES_DINAMICAS.length)];
      newEvents.push({
        id: ++this.eventIdCounter,
        fecha: new Date(now.getTime() - Math.floor(Math.random() * 3 + 1) * 60000),
        tipo: 'novedad',
        descripcion: `Entrega #${paradaCompletada.orden}: ${novedadDesc}`,
        posicionCola: paradaCompletada.orden,
        totalParadas: total,
        guia: paradaCompletada.guia,
        esPedidoActual: paradaCompletada.esPedidoActual,
      });
    }

    // Evento de entrega exitosa
    newEvents.push({
      id: ++this.eventIdCounter,
      fecha: now,
      tipo: 'entrega_exitosa',
      descripcion: `Entrega #${paradaCompletada.orden} completada exitosamente`,
      posicionCola: paradaCompletada.orden,
      totalParadas: total,
      guia: paradaCompletada.guia,
      esPedidoActual: paradaCompletada.esPedidoActual,
    });

    // Evento de en_camino para la siguiente parada
    const siguiente = route[enCamino + 1];
    if (siguiente) {
      newEvents.push({
        id: ++this.eventIdCounter,
        fecha: new Date(now.getTime() + 1000),
        tipo: 'en_camino',
        descripcion: `Repartidor en camino a entrega #${siguiente.orden}`,
        posicionCola: siguiente.orden,
        totalParadas: total,
        guia: siguiente.guia,
        esPedidoActual: siguiente.esPedidoActual,
      });
    }

    newEvents.sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
    this._routeEvents.set(newEvents);

    const updated = route.map((p, i) => {
      if (i === enCamino) {
        const variacion = Math.floor(Math.random() * 5) - 2;
        return {
          ...p,
          estado: 'entregado' as const,
          horaEntrega: new Date(p.horaEstimada.getTime() + variacion * 60000),
        };
      }
      if (i === enCamino + 1) {
        return { ...p, estado: 'en_camino' as const };
      }
      return p;
    });

    this._conductorRoute.set(updated);
  }

  private simulateGpsUpdate(): void {
    const pedido = this._pedido();
    if (!pedido || pedido.estado_actual !== 'en_transito') return;

    const destLat = pedido.cliente_latitud ?? 0;
    const destLng = pedido.cliente_longitud ?? 0;
    if (!destLat || !destLng) return;

    // Advance progress: random step between 2% and 6%
    this.simProgress += Math.random() * 0.04 + 0.02;

    if (this.simProgress >= 1) {
      // Arrived — loop back to start a new approach
      this.simProgress = 0;
      const offsetLat = (Math.random() * 0.007 + 0.008) * (Math.random() > 0.5 ? 1 : -1);
      const offsetLng = (Math.random() * 0.007 + 0.008) * (Math.random() > 0.5 ? 1 : -1);
      this.simStartLat = destLat + offsetLat;
      this.simStartLng = destLng + offsetLng;
    }

    // Interpolate with slight random deviation to simulate real driving
    const jitterLat = (Math.random() - 0.5) * 0.0004;
    const jitterLng = (Math.random() - 0.5) * 0.0004;

    this.simLat = this.simStartLat + (destLat - this.simStartLat) * this.simProgress + jitterLat;
    this.simLng = this.simStartLng + (destLng - this.simStartLng) * this.simProgress + jitterLng;

    const pos: GPSPosition = {
      latitud: this.simLat,
      longitud: this.simLng,
      precision: Math.floor(Math.random() * 8) + 5,
      timestamp: Date.now(),
    };

    this._conductorPosition.set(pos);
    this.calcularETA(pos, pedido);
    this.advanceConductorRoute();
  }

  private calcularETA(pos: GPSPosition, pedido: PedidoDetalle): void {
    const destLat = pedido.cliente_latitud;
    const destLng = pedido.cliente_longitud;
    if (!destLat || !destLng) return;

    const eta = this.etaCalculator.calcularETA(pos, destLat, destLng);
    this._etaDesde.set(eta.hora_desde);
    this._etaHasta.set(eta.hora_hasta);
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
