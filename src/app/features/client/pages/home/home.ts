import { Component, inject, input, signal, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { PwaInstallService } from '../../../../core/services/pwa-install.service';

type ActiveTab = 'register' | 'login';

@Component({
  selector: 'app-home',
  imports: [ReactiveFormsModule],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly pwa = inject(PwaInstallService);

  readonly tab = input<string>('');

  protected readonly activeTab = signal<ActiveTab>('login');
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);
  protected readonly showInstallGuide = signal(false);

  protected readonly registerForm = new FormGroup({
    nombre: new FormControl('', [Validators.required, Validators.minLength(2)]),
    apellidos: new FormControl('', [Validators.required, Validators.minLength(2)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    telefono: new FormControl('', [Validators.required, Validators.minLength(7)]),
    direccion: new FormControl('', [Validators.required]),
    documento: new FormControl('', [Validators.required, Validators.minLength(5)]),
    password: new FormControl('', [Validators.required, Validators.minLength(4)]),
  });

  protected readonly loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(4)]),
  });

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/cliente/pedidos']);
      return;
    }

    const t = this.tab();
    if (t === 'register') {
      this.activeTab.set('register');
    }
  }

  setTab(tab: ActiveTab): void {
    this.activeTab.set(tab);
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }

  async onRegister(): Promise<void> {
    if (this.registerForm.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const v = this.registerForm.getRawValue();
    const result = await this.authService.registerCliente({
      nombre: v.nombre!,
      apellidos: v.apellidos!,
      email: v.email!,
      telefono: v.telefono!,
      direccion: v.direccion!,
      documento: v.documento!,
      password: v.password!,
    });

    if (result.success) {
      this.successMessage.set('Registro exitoso! Bienvenido(a).');
      setTimeout(() => this.router.navigate(['/cliente/pedidos']), 1500);
    } else {
      this.errorMessage.set(result.error ?? 'Error al registrar');
    }
    this.isLoading.set(false);
  }

  async onLogin(): Promise<void> {
    if (this.loginForm.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const { email, password } = this.loginForm.getRawValue();
    const success = await this.authService.loginAsClienteRegistrado(email!, password!);

    if (success) {
      this.router.navigate(['/cliente/pedidos']);
    } else {
      this.errorMessage.set('Correo o contrasena invalidos');
    }
    this.isLoading.set(false);
  }

  async installApp(): Promise<void> {
    if (this.pwa.canInstall()) {
      await this.pwa.promptInstall();
    } else {
      this.showInstallGuide.set(!this.showInstallGuide());
    }
  }
}
