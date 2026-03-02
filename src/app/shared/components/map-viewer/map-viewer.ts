import {
  Component,
  input,
  effect,
  ElementRef,
  viewChild,
  OnDestroy,
  afterNextRender,
  Injector,
  inject,
} from '@angular/core';
import { GPSPosition } from '../../../core/models/location.model';
import * as L from 'leaflet';

export interface MapMarker {
  lat: number;
  lng: number;
  label?: string;
  icon?: string;
}

// Montería - Alamedas Centro Comercial (default)
const DEFAULT_CENTER: L.LatLngExpression = [8.7631, -75.8734];

const conductorIcon = L.divIcon({
  className: 'conductor-marker',
  html: `<div style="position:relative;width:44px;height:44px;">
    <div style="
      position:absolute;inset:0;
      background:rgba(37,99,235,0.2);
      border-radius:50%;
      animation:pulse-ring 2s ease-out infinite;
    "></div>
    <div style="
      position:absolute;top:6px;left:6px;
      width:32px;height:32px;
      background:linear-gradient(135deg,#2563eb,#7c3aed);
      border:3px solid white;
      border-radius:50%;
      box-shadow:0 3px 12px rgba(37,99,235,0.45);
      display:flex;align-items:center;justify-content:center;
    ">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <rect x="1" y="3" width="15" height="13" rx="2"/>
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
        <circle cx="5.5" cy="18.5" r="2.5"/>
        <circle cx="18.5" cy="18.5" r="2.5"/>
      </svg>
    </div>
  </div>`,
  iconSize: [44, 44],
  iconAnchor: [22, 22],
});

const destinoIcon = L.divIcon({
  className: 'destino-marker',
  html: `<div style="position:relative;display:flex;flex-direction:column;align-items:center;">
    <div style="position:relative;width:36px;height:36px;">
      <div class="destino-pulse" style="
        position:absolute;inset:-4px;
        background:rgba(16,185,129,0.3);
        border-radius:14px;
      "></div>
      <div style="
        position:relative;
        width:36px;height:36px;
        background:linear-gradient(135deg,#10b981,#059669);
        border:3px solid white;
        border-radius:12px;
        box-shadow:0 3px 12px rgba(16,185,129,0.4);
        display:flex;align-items:center;justify-content:center;
      ">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
      </div>
    </div>
    <div style="
      width:2px;height:8px;
      background:linear-gradient(to bottom,#10b981,transparent);
      margin-top:-1px;
    "></div>
  </div>`,
  iconSize: [36, 46],
  iconAnchor: [18, 46],
});

const defaultIcon = L.divIcon({
  className: 'default-marker',
  html: `<div style="
    width: 28px; height: 28px;
    background: linear-gradient(135deg, #f59e0b, #fbbf24);
    border: 3px solid white;
    border-radius: 50%;
    box-shadow: 0 2px 8px rgba(245,158,11,0.4);
    display: flex; align-items: center; justify-content: center;
  ">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

@Component({
  selector: 'app-map-viewer',
  templateUrl: './map-viewer.html',
  styleUrl: './map-viewer.scss',
})
export class MapViewer implements OnDestroy {
  readonly conductorPosition = input<GPSPosition | null>(null);
  readonly destinoLat = input<number>(0);
  readonly destinoLng = input<number>(0);
  readonly markers = input<MapMarker[]>([]);
  readonly zoom = input(14);
  readonly height = input('300px');

  private readonly injector = inject(Injector);
  private readonly mapContainer = viewChild<ElementRef>('mapContainer');
  private map: L.Map | null = null;
  private conductorMarker: L.Marker | null = null;
  private destinoMarker: L.Marker | null = null;
  private routeShadow: L.Polyline | null = null;
  private routePolyline: L.Polyline | null = null;
  private routeAnimated: L.Polyline | null = null;
  private otherMarkers: L.Marker[] = [];
  private initialized = false;
  private resizeObserver: ResizeObserver | null = null;
  private routeFetchController: AbortController | null = null;
  private initialBoundsDone = false;

  constructor() {
    effect(() => {
      const container = this.mapContainer();
      if (container && !this.initialized) {
        this.initialized = true;
        afterNextRender(
          () => {
            this.initMap(container.nativeElement);
          },
          { injector: this.injector },
        );
      }
    });

    effect(() => {
      const pos = this.conductorPosition();
      if (pos && this.map) {
        this.updateConductorMarker(pos);
      }
    });

    effect(() => {
      const m = this.markers();
      if (m.length > 0 && this.map) {
        this.updateMarkers(m);
      }
    });
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.routeFetchController?.abort();
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private initMap(container: HTMLElement): void {
    this.map = L.map(container, {
      center: DEFAULT_CENTER,
      zoom: this.zoom(),
      zoomControl: true,
      attributionControl: true,
    });

    // CartoDB Positron — white background, soft gray streets, minimal
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20,
    }).addTo(this.map);

    // Add destino marker if provided
    if (this.destinoLat() !== 0) {
      this.destinoMarker = L.marker([this.destinoLat(), this.destinoLng()], {
        icon: destinoIcon,
        title: 'Destino de entrega',
      })
        .addTo(this.map)
        .bindPopup('Destino de entrega');
    }

    // Add conductor marker if provided
    const pos = this.conductorPosition();
    if (pos) {
      this.conductorMarker = L.marker([pos.latitud, pos.longitud], {
        icon: conductorIcon,
        title: 'Repartidor',
      })
        .addTo(this.map)
        .bindPopup('Repartidor en ruta');

      // Fetch route between conductor and destination
      this.fetchRoute(pos.latitud, pos.longitud);
    }

    // Fit bounds to show both markers
    this.fitBoundsToMarkers();

    // Use ResizeObserver to handle container size changes
    this.resizeObserver = new ResizeObserver(() => {
      this.map?.invalidateSize();
    });
    this.resizeObserver.observe(container);

    setTimeout(() => this.map?.invalidateSize(), 100);
    setTimeout(() => this.map?.invalidateSize(), 500);
  }

  private updateConductorMarker(pos: GPSPosition): void {
    if (!this.map) return;
    const latlng: L.LatLngExpression = [pos.latitud, pos.longitud];

    if (this.conductorMarker) {
      this.conductorMarker.setLatLng(latlng);
    } else {
      this.conductorMarker = L.marker(latlng, {
        icon: conductorIcon,
        title: 'Repartidor',
      })
        .addTo(this.map)
        .bindPopup('Repartidor en ruta');
    }

    // Update route
    this.fetchRoute(pos.latitud, pos.longitud);

    // Only fit bounds on first update, then just ensure markers are visible
    if (!this.initialBoundsDone) {
      this.fitBoundsToMarkers();
      this.initialBoundsDone = true;
    }
  }

  private async fetchRoute(fromLat: number, fromLng: number): Promise<void> {
    const destLat = this.destinoLat();
    const destLng = this.destinoLng();
    if (!destLat || !destLng || !this.map) return;

    // Abort previous request if still pending
    this.routeFetchController?.abort();
    this.routeFetchController = new AbortController();

    try {
      // OSRM free routing API (lng,lat format)
      const url =
        `https://router.project-osrm.org/route/v1/driving/` +
        `${fromLng},${fromLat};${destLng},${destLat}` +
        `?overview=full&geometries=geojson`;

      const response = await fetch(url, { signal: this.routeFetchController.signal });
      const data = await response.json();

      if (data.code !== 'Ok' || !data.routes?.length) return;

      // GeoJSON coordinates are [lng, lat] — convert to [lat, lng] for Leaflet
      const coords: L.LatLngExpression[] = data.routes[0].geometry.coordinates.map(
        (c: [number, number]) => [c[1], c[0]] as L.LatLngExpression,
      );

      if (this.routePolyline) {
        this.routeShadow!.setLatLngs(coords);
        this.routePolyline.setLatLngs(coords);
        this.routeAnimated?.setLatLngs(coords);
      } else {
        // Shadow line (wider, softer) for depth
        this.routeShadow = L.polyline(coords, {
          color: '#4c1d95',
          weight: 8,
          opacity: 0.12,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(this.map);
        this.routeShadow.bringToBack();

        // Main route line — solid base
        this.routePolyline = L.polyline(coords, {
          color: '#7c3aed',
          weight: 4,
          opacity: 0.7,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(this.map);

        // Animated dash line on top — flowing effect
        this.routeAnimated = L.polyline(coords, {
          color: '#a78bfa',
          weight: 4,
          opacity: 1,
          lineCap: 'round',
          lineJoin: 'round',
          dashArray: '12, 20',
          className: 'route-flow',
        }).addTo(this.map);
      }
    } catch {
      // Network error or aborted — silently ignore
    }
  }

  private fitBoundsToMarkers(): void {
    if (!this.map) return;

    const points: L.LatLngExpression[] = [];

    if (this.conductorMarker) {
      points.push(this.conductorMarker.getLatLng());
    }
    if (this.destinoMarker) {
      points.push(this.destinoMarker.getLatLng());
    }

    if (points.length >= 2) {
      const bounds = L.latLngBounds(points);
      this.map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
    } else if (points.length === 1) {
      this.map.setView(points[0], this.zoom());
    }
  }

  private updateMarkers(markers: MapMarker[]): void {
    if (!this.map) return;

    this.otherMarkers.forEach((m) => m.remove());
    this.otherMarkers = [];

    const bounds = L.latLngBounds([]);

    for (const m of markers) {
      const marker = L.marker([m.lat, m.lng], {
        icon: defaultIcon,
        title: m.label ?? '',
      }).addTo(this.map);

      if (m.label) {
        marker.bindPopup(m.label);
      }

      this.otherMarkers.push(marker);
      bounds.extend([m.lat, m.lng]);
    }

    if (markers.length > 1) {
      this.map.fitBounds(bounds, { padding: [30, 30] });
    }
  }
}
