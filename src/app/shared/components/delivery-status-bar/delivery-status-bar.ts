import { Component, computed, input } from '@angular/core';
import { EstadoPedido } from '../../../core/models/delivery.model';

@Component({
  selector: 'app-delivery-status-bar',
  templateUrl: './delivery-status-bar.html',
  styleUrl: './delivery-status-bar.scss',
})
export class DeliveryStatusBar {
  readonly estado = input.required<EstadoPedido>();

  protected readonly isNovedad = computed(() => this.estado() === 'novedad');

  protected readonly steps: { key: EstadoPedido; label: string }[] = [
    { key: 'en_bodega', label: 'En Bodega' },
    { key: 'en_transito', label: 'En Ruta' },
    { key: 'entregado', label: 'Entregado' },
    { key: 'novedad', label: 'Novedad' },
  ];

  protected readonly stepStates = computed(() => {
    const estado = this.estado();
    const novedad = estado === 'novedad';
    const activeIdx = estado === 'pendiente' ? -1 : this.steps.findIndex((s) => s.key === estado);

    return this.steps.map((step, i) => {
      let active: boolean;
      let current: boolean;
      let skipped: boolean;
      let lineActive: boolean;

      if (novedad) {
        active = i <= 1 || i === 3;
        current = i === 3;
        skipped = i === 2;
        lineActive = i <= 2;
      } else {
        active = i <= activeIdx;
        current = i === activeIdx;
        skipped = false;
        lineActive = i < activeIdx;
      }

      return { key: step.key, label: step.label, active, current, skipped, lineActive };
    });
  });
}
