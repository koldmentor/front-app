import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-client-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './client-login.html',
  styleUrl: './client-login.scss',
})
export class ClientLogin {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly form = new FormGroup({
    idPedido: new FormControl('', [Validators.required]),
    documento: new FormControl('', [Validators.required, Validators.minLength(5)]),
  });

  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  async onSubmit(): Promise<void> {
    if (this.form.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const { idPedido, documento } = this.form.getRawValue();
    const success = await this.authService.loginAsCliente(idPedido!, documento!);

    if (success) {
      this.router.navigate(['/cliente/tracking', idPedido]);
    } else {
      this.errorMessage.set('Numero de pedido o documento invalido');
    }
    this.isLoading.set(false);
  }
}
