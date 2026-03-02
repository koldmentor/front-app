import { Component, signal, ElementRef, afterNextRender, inject, Injector, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PwaInstallService } from '../../core/services/pwa-install.service';

@Component({
  selector: 'app-landing',
  imports: [RouterLink],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class Landing implements OnDestroy {
  private readonly injector = inject(Injector);
  private readonly el = inject(ElementRef);
  private observer: IntersectionObserver | null = null;

  protected readonly pwa = inject(PwaInstallService);
  protected readonly comingSoonMsg = signal<string | null>(null);
  protected readonly showInstallModal = signal(false);
  protected readonly installResult = signal<'idle' | 'manual'>('idle');

  constructor() {
    afterNextRender(
      () => this.initScrollAnimations(),
      { injector: this.injector },
    );
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  openInstallModal(): void {
    this.installResult.set('idle');
    this.showInstallModal.set(true);
  }

  closeInstallModal(): void {
    this.showInstallModal.set(false);
  }

  async confirmInstall(): Promise<void> {
    if (this.pwa.canInstall()) {
      const accepted = await this.pwa.promptInstall();
      if (accepted) {
        this.showInstallModal.set(false);
      }
    } else {
      this.installResult.set('manual');
    }
  }

  showComingSoon(feature: string): void {
    this.comingSoonMsg.set(feature);
    setTimeout(() => this.comingSoonMsg.set(null), 3000);
  }

  private initScrollAnimations(): void {
    const targets = this.el.nativeElement.querySelectorAll('.reveal');

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).classList.add('revealed');
            this.observer!.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 },
    );

    for (const target of targets) {
      this.observer.observe(target);
    }
  }
}
