import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DriverRouteService } from '../../services/driver-route.service';
import { GpsTrackerService } from '../../services/gps-tracker.service';
import { StopCard } from '../../components/stop-card/stop-card';
import { LoadingSpinner } from '../../../../shared/components/loading-spinner/loading-spinner';

@Component({
  selector: 'app-route-sheet',
  imports: [StopCard, LoadingSpinner],
  templateUrl: './route-sheet.html',
  styleUrl: './route-sheet.scss',
})
export class RouteSheet implements OnInit {
  protected readonly driverRouteService = inject(DriverRouteService);
  protected readonly gpsTracker = inject(GpsTrackerService);
  private readonly router = inject(Router);

  protected readonly today = new Date().toLocaleDateString('es-CO', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  ngOnInit(): void {
    this.driverRouteService.loadRoute();
  }

  startRoute(): void {
    this.driverRouteService.startRoute();
    this.gpsTracker.startTracking();
  }

  onStopSelect(stopId: string): void {
    this.router.navigate(['/repartidor/entrega', stopId]);
  }
}
