import { Component, inject, input, OnInit, OnDestroy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TrackingService } from '../../services/tracking.service';
import { ConnectivityService } from '../../../../core/services/connectivity.service';
import { DeliveryStatusBar } from '../../../../shared/components/delivery-status-bar/delivery-status-bar';
import { MapViewer } from '../../../../shared/components/map-viewer/map-viewer';
import { EtaDisplay } from '../../../../shared/components/eta-display/eta-display';
import { LoadingSpinner } from '../../../../shared/components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-tracking-dashboard',
  imports: [DeliveryStatusBar, MapViewer, EtaDisplay, LoadingSpinner, DatePipe],
  templateUrl: './tracking-dashboard.html',
  styleUrl: './tracking-dashboard.scss',
})
export class TrackingDashboard implements OnInit, OnDestroy {
  readonly idPedido = input.required<string>();

  protected readonly trackingService = inject(TrackingService);
  protected readonly connectivity = inject(ConnectivityService);

  ngOnInit(): void {
    this.trackingService.loadTracking(this.idPedido());
    this.trackingService.startPolling(this.idPedido());
  }

  ngOnDestroy(): void {
    this.trackingService.stopPolling();
  }
}
