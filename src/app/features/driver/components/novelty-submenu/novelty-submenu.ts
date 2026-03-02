import { Component, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NovedadRazon } from '../../../../core/models/delivery.model';

export interface NoveltyResult {
  razon: NovedadRazon;
  notas: string;
}

@Component({
  selector: 'app-novelty-submenu',
  imports: [FormsModule],
  templateUrl: './novelty-submenu.html',
  styleUrl: './novelty-submenu.scss',
})
export class NoveltySubmenu {
  readonly submitted = output<NoveltyResult>();
  readonly cancelled = output<void>();

  protected readonly razones: { key: NovedadRazon; label: string }[] = [
    { key: 'direccion_erronea', label: 'Direccion erronea' },
    { key: 'vivienda_vacia', label: 'Vivienda vacia' },
    { key: 'rechazado', label: 'Rechazado' },
    { key: 'otro', label: 'Otro' },
  ];

  protected selectedRazon = signal<NovedadRazon | null>(null);
  protected notas = '';

  selectRazon(razon: NovedadRazon): void {
    this.selectedRazon.set(razon);
  }

  onSubmit(): void {
    const razon = this.selectedRazon();
    if (!razon) return;
    this.submitted.emit({ razon, notas: this.notas });
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
