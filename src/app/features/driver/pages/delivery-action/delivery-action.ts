import { Component, inject, input, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DriverRouteService } from '../../services/driver-route.service';
import { PhotoCapture } from '../../components/photo-capture/photo-capture';
import { NoveltySubmenu, NoveltyResult } from '../../components/novelty-submenu/novelty-submenu';
import { Parada } from '../../../../core/models/delivery.model';

@Component({
  selector: 'app-delivery-action',
  imports: [PhotoCapture, NoveltySubmenu],
  templateUrl: './delivery-action.html',
  styleUrl: './delivery-action.scss',
})
export class DeliveryAction implements OnInit {
  readonly stopId = input.required<string>();

  private readonly driverRouteService = inject(DriverRouteService);
  private readonly router = inject(Router);

  protected readonly parada = signal<Parada | undefined>(undefined);
  protected readonly showNoveltyMenu = signal(false);
  protected readonly capturedPhoto = signal<Blob | null>(null);
  protected readonly isSubmitting = signal(false);

  ngOnInit(): void {
    this.parada.set(this.driverRouteService.getParada(this.stopId()));
  }

  onPhotoCaptured(photo: Blob): void {
    this.capturedPhoto.set(photo);
  }

  async markDelivered(): Promise<void> {
    const photo = this.capturedPhoto();
    if (!photo) return;

    this.isSubmitting.set(true);
    await this.driverRouteService.markDelivered(this.stopId(), photo);
    this.isSubmitting.set(false);
    this.router.navigate(['/repartidor/ruta']);
  }

  showNovelty(): void {
    this.showNoveltyMenu.set(true);
  }

  async onNoveltySubmitted(result: NoveltyResult): Promise<void> {
    this.isSubmitting.set(true);
    await this.driverRouteService.markNovelty(this.stopId(), result.razon, result.notas);
    this.isSubmitting.set(false);
    this.router.navigate(['/repartidor/ruta']);
  }

  onNoveltyCancelled(): void {
    this.showNoveltyMenu.set(false);
  }

  goBack(): void {
    this.router.navigate(['/repartidor/ruta']);
  }
}
