import { Component, inject, computed, signal, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from '../../../../core/services/auth.service';
import { TrackingService } from '../../services/tracking.service';
import { EstadoPedido, NOVEDAD_ACCION_LABELS } from '../../../../core/models/delivery.model';
import { DatePipe } from '@angular/common';
import { DeliveryStatusBar } from '../../../../shared/components/delivery-status-bar/delivery-status-bar';
import { MapViewer } from '../../../../shared/components/map-viewer/map-viewer';
import { EtaDisplay } from '../../../../shared/components/eta-display/eta-display';
import { LoadingSpinner } from '../../../../shared/components/loading-spinner/loading-spinner';

const ESTADO_LABELS: Record<EstadoPedido, string> = {
  pendiente: 'Pendiente',
  en_bodega: 'En Bodega',
  en_transito: 'En Ruta',
  entregado: 'Entregado',
  novedad: 'Novedad',
};

@Component({
  selector: 'app-my-orders',
  imports: [DatePipe, DeliveryStatusBar, MapViewer, EtaDisplay, LoadingSpinner],
  templateUrl: './my-orders.html',
  styleUrl: './my-orders.scss',
})
export class MyOrders implements OnInit, OnDestroy {
  private readonly authService = inject(AuthService);
  protected readonly trackingService = inject(TrackingService);

  protected readonly userName = this.authService.userName;
  protected readonly selectedId = signal<number | null>(null);
  protected readonly activeFilter = signal<EstadoPedido | 'todos'>('todos');

  protected readonly orders = computed(() => {
    const userId = this.authService.userId();
    if (!userId) return [];
    return this.trackingService.getClientOrders(userId);
  });

  protected readonly availableFilters = computed(() => {
    const list = this.orders();
    const counts = new Map<EstadoPedido, number>();
    for (const p of list) {
      counts.set(p.estado_actual, (counts.get(p.estado_actual) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([key, count]) => ({
      key,
      label: ESTADO_LABELS[key],
      count,
    }));
  });

  protected readonly filteredOrders = computed(() => {
    const filter = this.activeFilter();
    const list = this.orders();
    if (filter === 'todos') return list;
    return list.filter((p) => p.estado_actual === filter);
  });

  protected readonly selectedPedido = this.trackingService.pedido;

  protected readonly conductorQueue = computed(() => {
    const pedido = this.selectedPedido();
    if (!pedido || !pedido.id_conductor) return null;
    return this.trackingService.getConductorQueue(pedido.id_pedido);
  });

  protected readonly conductorRoute = this.trackingService.conductorRoute;
  protected readonly routeEvents = this.trackingService.routeEvents;
  protected readonly novedadLabels = NOVEDAD_ACCION_LABELS;

  ngOnInit(): void {
    const list = this.orders();
    if (list.length === 0) return;

    const enTransito = list.find((p) => p.estado_actual === 'en_transito');
    this.selectOrder(enTransito ? enTransito.id_pedido : list[0].id_pedido);
  }

  ngOnDestroy(): void {
    this.trackingService.stopPolling();
  }

  protected setFilter(filter: EstadoPedido | 'todos'): void {
    this.activeFilter.set(filter);
  }

  protected selectOrder(id: number): void {
    if (id === this.selectedId()) return;
    this.trackingService.stopPolling();
    this.selectedId.set(id);
    this.trackingService.loadTracking(String(id));
    this.trackingService.startPolling(String(id));
  }

  protected estadoLabel(estado: EstadoPedido): string {
    return ESTADO_LABELS[estado];
  }

  protected itemsSummary(items: { descripcion: string }[]): string {
    if (items.length === 0) return 'Sin items';
    const first = items[0].descripcion;
    if (items.length === 1) return first;
    return `${first} +${items.length - 1} mas`;
  }

  protected maskGuia(guia: string): string {
    if (guia.length <= 4) return guia;
    return `***-***-${guia.slice(-4)}`;
  }

  private randomIdMap = new Map<number, string>();

  protected formatPedidoId(id: number): string {
    if (!this.randomIdMap.has(id)) {
      const rand = Math.floor(100_000_000 + Math.random() * 900_000_000);
      const s = String(rand);
      this.randomIdMap.set(id, `${s.slice(0, 3)}-${s.slice(3, 6)}-${s.slice(6)}`);
    }
    return this.randomIdMap.get(id)!;
  }
}
