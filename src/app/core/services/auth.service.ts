import { Injectable, signal, computed } from '@angular/core';
import { UserRole, ClienteRegistrado } from '../models/user.model';
import { MOCK_REGISTERED_CLIENTS } from '../../mocks/data/mock-clients.data';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _isAuthenticated = signal(false);
  private readonly _role = signal<UserRole | null>(null);
  private readonly _userId = signal<string | null>(null);
  private readonly _token = signal<string | null>(null);
  private readonly _userName = signal<string | null>(null);

  readonly isAuthenticated = this._isAuthenticated.asReadonly();
  readonly role = this._role.asReadonly();
  readonly userId = this._userId.asReadonly();
  readonly token = this._token.asReadonly();
  readonly userName = this._userName.asReadonly();

  readonly isConductor = computed(() => this._role() === 'conductor');
  readonly isAdmin = computed(() => this._role() === 'admin');
  readonly isCliente = computed(() => this._role() === 'cliente');

  constructor() {
    this.restoreSession();
  }

  private readonly CLIENTS_KEY = 'registered_clients';

  async registerCliente(
    data: Omit<ClienteRegistrado, 'id' | 'fecha_registro'>,
  ): Promise<{ success: boolean; error?: string }> {
    const clients = this.getRegisteredClients();

    if (clients.some((c) => c.email.toLowerCase() === data.email.toLowerCase())) {
      return { success: false, error: 'Ya existe una cuenta con este correo electronico' };
    }
    if (clients.some((c) => c.documento === data.documento)) {
      return { success: false, error: 'Ya existe una cuenta con este documento' };
    }

    const newClient: ClienteRegistrado = {
      ...data,
      id: clients.length > 0 ? Math.max(...clients.map((c) => c.id)) + 1 : 1,
      fecha_registro: new Date().toISOString(),
    };

    clients.push(newClient);
    localStorage.setItem(this.CLIENTS_KEY, JSON.stringify(clients));

    this._isAuthenticated.set(true);
    this._role.set('cliente');
    this._userId.set(String(newClient.id));
    this._userName.set(`${newClient.nombre} ${newClient.apellidos}`);
    this._token.set('mock-token-cliente-registered');
    this.persistSession();

    return { success: true };
  }

  async loginAsClienteRegistrado(email: string, password: string): Promise<boolean> {
    const clients = this.getRegisteredClients();
    const client = clients.find(
      (c) => c.email.toLowerCase() === email.toLowerCase() && c.password === password,
    );
    if (!client) return false;

    this._isAuthenticated.set(true);
    this._role.set('cliente');
    this._userId.set(String(client.id));
    this._userName.set(`${client.nombre} ${client.apellidos}`);
    this._token.set('mock-token-cliente-registered');
    this.persistSession();
    return true;
  }

  private getRegisteredClients(): ClienteRegistrado[] {
    const stored = localStorage.getItem(this.CLIENTS_KEY);
    if (stored) {
      try {
        return JSON.parse(stored) as ClienteRegistrado[];
      } catch {
        // corrupted, re-seed
      }
    }
    localStorage.setItem(this.CLIENTS_KEY, JSON.stringify(MOCK_REGISTERED_CLIENTS));
    return [...MOCK_REGISTERED_CLIENTS];
  }

  async loginAsCliente(idPedido: string, documento: string): Promise<boolean> {
    // Mock: validar que el pedido existe
    this._isAuthenticated.set(true);
    this._role.set('cliente');
    this._userId.set(idPedido);
    this._userName.set('Cliente');
    this._token.set('mock-token-cliente');
    this.persistSession();
    return true;
  }

  async loginAsConductor(email: string, password: string): Promise<boolean> {
    this._isAuthenticated.set(true);
    this._role.set('conductor');
    this._userId.set('1');
    this._userName.set('Juan Perez');
    this._token.set('mock-token-conductor');
    this.persistSession();
    return true;
  }

  async loginAsAdmin(email: string, password: string): Promise<boolean> {
    this._isAuthenticated.set(true);
    this._role.set('admin');
    this._userId.set('1');
    this._userName.set('Carlos Gomez');
    this._token.set('mock-token-admin');
    this.persistSession();
    return true;
  }

  logout(): void {
    this._isAuthenticated.set(false);
    this._role.set(null);
    this._userId.set(null);
    this._userName.set(null);
    this._token.set(null);
    localStorage.removeItem('auth_session');
  }

  private persistSession(): void {
    const session = {
      isAuthenticated: this._isAuthenticated(),
      role: this._role(),
      userId: this._userId(),
      userName: this._userName(),
      token: this._token(),
    };
    localStorage.setItem('auth_session', JSON.stringify(session));
  }

  private restoreSession(): void {
    const stored = localStorage.getItem('auth_session');
    if (!stored) return;
    try {
      const session = JSON.parse(stored);
      this._isAuthenticated.set(session.isAuthenticated);
      this._role.set(session.role);
      this._userId.set(session.userId);
      this._userName.set(session.userName);
      this._token.set(session.token);
    } catch {
      localStorage.removeItem('auth_session');
    }
  }
}
