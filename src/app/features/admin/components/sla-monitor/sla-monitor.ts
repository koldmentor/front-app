import { Component, input } from '@angular/core';
import { AlertaANS } from '../../services/admin-dashboard.service';

@Component({
  selector: 'app-sla-monitor',
  templateUrl: './sla-monitor.html',
  styleUrl: './sla-monitor.scss',
})
export class SlaMonitor {
  readonly alertas = input.required<AlertaANS[]>();
}
