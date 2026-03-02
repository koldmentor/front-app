import { Injectable, signal } from '@angular/core';

export interface PendingAction {
  id: string;
  type: string;
  payload: unknown;
  timestamp: number;
}

@Injectable({ providedIn: 'root' })
export class ConnectivityService {
  private readonly _isOnline = signal(navigator.onLine);
  private readonly _pendingActions = signal<PendingAction[]>([]);

  readonly isOnline = this._isOnline.asReadonly();
  readonly pendingActions = this._pendingActions.asReadonly();

  constructor() {
    window.addEventListener('online', () => {
      this._isOnline.set(true);
      this.flushPendingActions();
    });
    window.addEventListener('offline', () => this._isOnline.set(false));
    this.loadPendingActions();
  }

  queueAction(action: Omit<PendingAction, 'id' | 'timestamp'>): void {
    const newAction: PendingAction = {
      ...action,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    this._pendingActions.update((actions) => [...actions, newAction]);
    this.persistQueue();
  }

  private async flushPendingActions(): Promise<void> {
    const actions = this._pendingActions();
    if (actions.length === 0) return;

    for (const action of actions) {
      try {
        // En el futuro, enviar al backend
        console.log('Syncing pending action:', action);
      } catch {
        console.error('Failed to sync action:', action.id);
        return;
      }
    }
    this._pendingActions.set([]);
    this.persistQueue();
  }

  private persistQueue(): void {
    localStorage.setItem('pending_actions', JSON.stringify(this._pendingActions()));
  }

  private loadPendingActions(): void {
    const stored = localStorage.getItem('pending_actions');
    if (!stored) return;
    try {
      this._pendingActions.set(JSON.parse(stored));
    } catch {
      localStorage.removeItem('pending_actions');
    }
  }
}
