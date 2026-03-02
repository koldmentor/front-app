import { Injectable, signal } from '@angular/core';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type DevicePlatform = 'android' | 'ios' | 'desktop' | 'unknown';

@Injectable({ providedIn: 'root' })
export class PwaInstallService {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;

  /** Whether the native install prompt is available (Chrome/Edge/Samsung) */
  readonly canInstall = signal(false);

  /** Whether the app is already running in standalone (installed) mode */
  readonly isInstalled = signal(false);

  /** Detected platform */
  readonly platform = signal<DevicePlatform>('unknown');

  constructor() {
    this.detectPlatform();
    this.detectInstalled();

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e as BeforeInstallPromptEvent;
      this.canInstall.set(true);
    });

    window.addEventListener('appinstalled', () => {
      this.isInstalled.set(true);
      this.canInstall.set(false);
      this.deferredPrompt = null;
    });
  }

  async promptInstall(): Promise<boolean> {
    if (!this.deferredPrompt) return false;

    await this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      this.deferredPrompt = null;
      this.canInstall.set(false);
      return true;
    }
    return false;
  }

  private detectPlatform(): void {
    const ua = navigator.userAgent.toLowerCase();
    if (/android/.test(ua)) {
      this.platform.set('android');
    } else if (/iphone|ipad|ipod/.test(ua)) {
      this.platform.set('ios');
    } else {
      this.platform.set('desktop');
    }
  }

  private detectInstalled(): void {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true;
    this.isInstalled.set(isStandalone);
  }
}
