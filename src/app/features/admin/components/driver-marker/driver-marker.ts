import { Component, input } from '@angular/core';
import { ConductorActivo } from '../../services/admin-dashboard.service';

@Component({
  selector: 'app-driver-marker',
  templateUrl: './driver-marker.html',
  styleUrl: './driver-marker.scss',
})
export class DriverMarker {
  readonly conductor = input.required<ConductorActivo>();
}
