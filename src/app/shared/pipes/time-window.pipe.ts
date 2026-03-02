import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'timeWindow' })
export class TimeWindowPipe implements PipeTransform {
  transform(value: { from: Date; to: Date } | null): string {
    if (!value) return 'Calculando...';

    const from = this.formatTime(value.from);
    const to = this.formatTime(value.to);
    return `${from} - ${to}`;
  }

  private formatTime(date: Date): string {
    return date.toLocaleTimeString('es-CO', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }
}
