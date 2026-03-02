import { Component, input, output } from '@angular/core';
import { Parada } from '../../../../core/models/delivery.model';

@Component({
  selector: 'app-stop-card',
  templateUrl: './stop-card.html',
  styleUrl: './stop-card.scss',
})
export class StopCard {
  readonly parada = input.required<Parada>();
  readonly selected = output<string>();

  onSelect(): void {
    if (this.parada().estado === 'pendiente') {
      this.selected.emit(this.parada().id);
    }
  }
}
