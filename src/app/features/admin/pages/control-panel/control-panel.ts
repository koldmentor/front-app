import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { AdminDashboardService } from '../../services/admin-dashboard.service';
import { MapViewer, MapMarker } from '../../../../shared/components/map-viewer/map-viewer';
import { DriverMarker } from '../../components/driver-marker/driver-marker';
import { SlaMonitor } from '../../components/sla-monitor/sla-monitor';
import { LoadingSpinner } from '../../../../shared/components/loading-spinner/loading-spinner';
import { environment } from '../../../../../environments/environment';
import { computed } from '@angular/core';

@Component({
  selector: 'app-control-panel',
  imports: [MapViewer, DriverMarker, SlaMonitor, LoadingSpinner],
  templateUrl: './control-panel.html',
  styleUrl: './control-panel.scss',
})
export class ControlPanel implements OnInit, OnDestroy {
  protected readonly adminService = inject(AdminDashboardService);

  private refreshInterval: ReturnType<typeof setInterval> | null = null;

  protected readonly mapMarkers = computed<MapMarker[]>(() =>
    this.adminService.conductoresActivos().map((c) => ({
      lat: c.position.latitud,
      lng: c.position.longitud,
      label: `${c.conductor.nombre} ${c.conductor.apellido}`,
    })),
  );

  ngOnInit(): void {
    this.adminService.loadDashboard();
    this.refreshInterval = setInterval(
      () => this.adminService.refreshPositions(),
      environment.polling.adminRefreshIntervalMs,
    );
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
  }
}
