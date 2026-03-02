import { Pipe, PipeTransform } from '@angular/core';
import { EstadoPedido } from '../../core/models/delivery.model';

@Pipe({ name: 'deliveryStatus' })
export class DeliveryStatusPipe implements PipeTransform {
  private readonly labels: Record<EstadoPedido, string> = {
    pendiente: 'Pendiente',
    en_bodega: 'En Bodega',
    en_transito: 'En Ruta',
    entregado: 'Entregado',
    novedad: 'Novedad',
  };

  transform(value: EstadoPedido): string {
    return this.labels[value] ?? value;
  }
}
