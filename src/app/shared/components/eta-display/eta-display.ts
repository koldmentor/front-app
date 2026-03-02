import { Component, input, computed } from '@angular/core';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-eta-display',
  imports: [DatePipe],
  templateUrl: './eta-display.html',
  styleUrl: './eta-display.scss',
})
export class EtaDisplay {
  readonly horaDesde = input<Date | null>(null);
  readonly horaHasta = input<Date | null>(null);

  protected readonly hasEta = computed(() => this.horaDesde() !== null && this.horaHasta() !== null);
}
